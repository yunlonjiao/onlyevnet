import { ApiError } from '../core/errors.js';
import { cookie, json } from '../core/http.js';
import { randomToken, sha256 } from '../core/crypto.js';
import { rateLimit, clientIp } from './rate-limit.js';

// __Host- prevents a tenant subdomain from tossing a Domain-scoped cookie with the same name.
export const SESSION_COOKIE = '__Host-onlyevent_session';

export function sessionDays(env) {
  const n = Number(env.SESSION_DAYS || 30);
  return Number.isFinite(n) && n > 0 ? n : 30;
}

export function parseCookies(req) {
  const out = {};
  for (const part of String(req.headers.get('cookie') || '').split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    const k = part.slice(0, i).trim(), v = part.slice(i + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

export function bearerToken(req) {
  const h = req.headers.get('authorization') || '', m = h.match(/^Bearer\s+(.+)$/i);
  const token = m ? m[1].trim() : '';
  return token && !/^(?:undefined|null)$/i.test(token) ? token : '';
}

export function cookieToken(req) {
  return parseCookies(req)[SESSION_COOKIE] || '';
}

export async function tokenFromReq(req) {
  return bearerToken(req) || cookieToken(req);
}

async function userForToken(env, token) {
  if (!token) return null;
  const th = await sha256(token);
  const row = await env.DB.prepare(`SELECT users.id,users.username,users.email,users.email_verified_at,users.pending_email,sessions.expires_at FROM sessions JOIN users ON users.id=sessions.user_id WHERE sessions.token_hash=? LIMIT 1`).bind(th).first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(th).run();
    return null;
  }
  return { id: row.id, username: row.username, email: row.email || '', emailVerified: !!row.email_verified_at, pendingEmail: row.pending_email || '', tokenHash: th, expiresAt: row.expires_at };
}

export async function authUser(req, env) {
  const bearer = bearerToken(req), cookieValue = cookieToken(req);
  // A cached page may still send an expired legacy Bearer while the browser
  // already holds a fresh HttpOnly cookie. Try each distinct credential.
  const primary = await userForToken(env, bearer);
  if (primary) return primary;
  if (cookieValue && cookieValue !== bearer) return await userForToken(env, cookieValue);
  return null;
}

export async function requireUser(req, env) {
  const u = await authUser(req, env);
  if (!u) throw new ApiError(401, 'AUTH_REQUIRED', '请先登录');
  return u;
}

export async function issueSession(env, userId, username, status = 200, extra = {}) {
  const token = randomToken(36), tokenHash = await sha256(token), days = sessionDays(env);
  const exp = new Date(Date.now() + days * 86400000).toISOString();
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)').bind(tokenHash, userId, exp, new Date().toISOString()).run();
  /** @type {Record<string, any>} */
  const body={ ok: true, user: { id: userId, username }, username, expiresAt: exp, ...extra };
  if(env.COOKIE_SESSION_ONLY!=='1')body.token=token;
  return json(body,status,{'set-cookie':cookie(SESSION_COOKIE,token,{maxAge:days*86400,sameSite:'Strict'})});
}

export async function logout(req, env) {
  const candidates = [...new Set([bearerToken(req), cookieToken(req)].filter(Boolean))];
  for (const token of candidates) await env.DB.prepare('DELETE FROM sessions WHERE token_hash=?').bind(await sha256(token)).run();
  return json({ ok: true }, 200, { 'set-cookie': cookie(SESSION_COOKIE, '', { maxAge: 0, sameSite:'Strict' }) });
}

// SEC-03 migration phase 1: exchange an explicit legacy Bearer for a new
// HttpOnly host-only cookie session. The old session is not revoked yet; the
// client must first prove the browser accepted and returned the new cookie.
export async function exchangeLegacySession(req, env) {
  const oldToken = bearerToken(req);
  if (!oldToken) return json({ ok: false, error: '请使用旧的登录凭证换取安全会话' }, 401);
  await rateLimit(env, 'session-exchange-ip:' + clientIp(req), 30, 3600);
  const user = await userForToken(env, oldToken);
  if (!user) return json({ ok: false, error: '登录状态已失效，请重新登录' }, 401);
  const token = randomToken(36), tokenHash = await sha256(token);
  const remaining = Math.max(1, Math.floor((Date.parse(user.expiresAt) - Date.now()) / 1000));
  await env.DB.prepare('INSERT INTO sessions(token_hash,user_id,expires_at,created_at) VALUES(?,?,?,?)')
    .bind(tokenHash, user.id, user.expiresAt, new Date().toISOString()).run();
  return json({ ok: true, user: { id: user.id, username: user.username }, username: user.username, expiresAt: user.expiresAt }, 200, {
    'set-cookie': cookie(SESSION_COOKIE, token, { maxAge: remaining, sameSite: 'Strict' })
  });
}

// SEC-03 migration phase 2: after cookie-only verification, retire only the old
// Bearer session. The new cookie session must remain valid and is never touched.
export async function retireLegacySession(req, env) {
  const cookieUser = await userForToken(env, cookieToken(req));
  if (!cookieUser) return json({ ok: false, error: '新的安全会话尚未生效' }, 401);
  const oldToken = bearerToken(req);
  if (!oldToken) return json({ ok: true, revoked: false });
  const oldHash = await sha256(oldToken);
  if (oldHash === cookieUser.tokenHash) return json({ ok: true, revoked: false });
  const old = await env.DB.prepare('SELECT user_id FROM sessions WHERE token_hash=?').bind(oldHash).first();
  if (!old || old.user_id !== cookieUser.id) return json({ ok: true, revoked: false });
  await env.DB.prepare('DELETE FROM sessions WHERE token_hash=? AND user_id=?').bind(oldHash, cookieUser.id).run();
  return json({ ok: true, revoked: true });
}
