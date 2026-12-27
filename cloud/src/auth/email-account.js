import {json} from '../core/http.js';
import {now, id} from '../core/ids.js';
import {bodyJson, cleanText, validUsername} from '../core/validation.js';
import {hashPassword, newSalt} from './password.js';
import {newRecoveryCode, formatRecoveryCode} from './recovery.js';
import {rateLimit, clientIp} from './rate-limit.js';
import {issueSession} from './session.js';
import {createEmailToken, hashEmailToken, normalizeEmail, prepareEmailToken, sendPasswordResetEmail, sendVerificationEmail, validEmail} from './email.js';
import {requireUser} from './session.js';

function deliveryFields(result) {
  const out = {emailSent: !!result?.delivered};
  if (result?.dev) out.devLink = result.link;
  return out;
}

function invalidEmailToken() {
  return json({ok: false, error: '验证链接无效或已过期'}, 400);
}

function warnMail(stage, error) {
  console.warn('[OnlyEvent email] ' + stage + ' failed', error?.message || error);
}

export async function registerEmail(req, env) {
  const body = await bodyJson(req);
  const username = cleanText(body.username, 32);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  await rateLimit(env, 'register-email-ip:' + clientIp(req), 5, 3600);
  await rateLimit(env, 'register-email-ip-day:' + clientIp(req), 20, 86400);
  await rateLimit(env, 'register-email:' + email, 5, 3600);
  if (!validUsername(username)) return json({ok: false, error: '主办方名称需 2–32 个字符'}, 400);
  if (!validEmail(email)) return json({ok: false, error: '请输入有效邮箱'}, 400);
  if (password.length < 6) return json({ok: false, error: '密码至少 6 位'}, 400);
  const usernameExists = await env.DB.prepare('SELECT id FROM users WHERE username=? COLLATE NOCASE').bind(username).first();
  if (usernameExists) return json({ok: false, error: '这个账号已经注册'}, 409);
  const emailExists = await env.DB.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE').bind(email).first();
  if (emailExists) return json({ok: false, error: '这个邮箱已经注册'}, 409);
  const salt = newSalt();
  const passwordHash = await hashPassword(password, salt);
  const userId = id('usr');
  const recoveryCode = newRecoveryCode();
  const recoverySalt = newSalt();
  const recoveryHash = await hashPassword(recoveryCode, recoverySalt);
  const created = now();
  const verify = await prepareEmailToken('verify', 24 * 60, email);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,email,created_at) VALUES(?,?,?,?,?,?)').bind(userId, username, passwordHash, salt, email, created),
    env.DB.prepare('INSERT INTO account_recovery(user_id,code_hash,code_salt,updated_at) VALUES(?,?,?,?)').bind(userId, recoveryHash, recoverySalt, created),
    env.DB.prepare('INSERT INTO auth_email_tokens(token_hash,user_id,kind,target_email,expires_at,created_at) VALUES(?,?,?,?,?,?)')
      .bind(verify.tokenHash, userId, verify.kind, verify.targetEmail, verify.expiresAt, verify.createdAt),
  ]);
  let delivery = {emailSent: false};
  try {
    delivery = deliveryFields(await sendVerificationEmail(env, {id: userId, username}, {kind: 'verify', targetEmail: email, token: verify.token}));
  } catch (error) {
    warnMail('registration verification send', error);
  }
  return issueSession(env, userId, username, 201, {
    email,
    emailVerified: false,
    ...delivery,
    recoveryCode: formatRecoveryCode(recoveryCode),
  });
}

export async function verifyEmail(req, env) {
  const body = await bodyJson(req);
  const token = String(body.token || '').trim();
  if (!token) return invalidEmailToken();
  const tokenHash = await hashEmailToken(token), at = now();
  const proof = await env.DB.prepare(`SELECT kind,user_id,target_email FROM auth_email_tokens
    WHERE token_hash=? AND kind IN ('verify','change_email') AND used_at IS NULL AND expires_at>? AND target_email IS NOT NULL`)
    .bind(tokenHash, at).first();
  if (!proof) {
    const legacy = await env.DB.prepare("SELECT 1 AS x FROM auth_email_tokens WHERE token_hash=? AND kind IN ('verify','change_email') AND target_email IS NULL").bind(tokenHash).first();
    if (legacy) return json({ok: false, error: '旧版邮箱验证链接已失效，请登录后在「账号设置」中重新发送验证邮件。'}, 400);
    return invalidEmailToken();
  }
  if (proof.kind === 'verify') {
    const [updated] = await env.DB.batch([
      env.DB.prepare(`UPDATE users SET email_verified_at=?
        WHERE id=? AND email IS NOT NULL AND email=? COLLATE NOCASE AND email_verified_at IS NULL
        AND EXISTS (SELECT 1 FROM auth_email_tokens WHERE token_hash=? AND kind='verify' AND used_at IS NULL AND expires_at>? AND target_email IS NOT NULL AND user_id=users.id)
        RETURNING id,email`)
        .bind(at, proof.user_id, proof.target_email, tokenHash, at),
      env.DB.prepare(`UPDATE auth_email_tokens SET used_at=?
        WHERE user_id=? AND kind='verify' AND used_at IS NULL
        AND EXISTS (SELECT 1 FROM users WHERE id=? AND email=? COLLATE NOCASE AND email_verified_at=?)`)
        .bind(at, proof.user_id, proof.user_id, proof.target_email, at)
    ]);
    if (!updated.results?.length) return invalidEmailToken();
    return json({ok: true, verified: true, emailChanged: false, email: proof.target_email});
  }
  try {
    const [updated] = await env.DB.batch([
      env.DB.prepare(`UPDATE users SET email=pending_email,email_verified_at=?,pending_email=NULL
        WHERE id=? AND pending_email IS NOT NULL AND pending_email=? COLLATE NOCASE
        AND EXISTS (SELECT 1 FROM auth_email_tokens WHERE token_hash=? AND kind='change_email' AND used_at IS NULL AND expires_at>? AND target_email IS NOT NULL AND user_id=users.id)
        RETURNING id,email`)
        .bind(at, proof.user_id, proof.target_email, tokenHash, at),
      env.DB.prepare(`UPDATE auth_email_tokens SET used_at=?
        WHERE user_id=? AND used_at IS NULL AND kind IN ('change_email','reset')
        AND EXISTS (SELECT 1 FROM users WHERE id=? AND email=? COLLATE NOCASE AND email_verified_at=? AND pending_email IS NULL)`)
        .bind(at, proof.user_id, proof.user_id, proof.target_email, at)
    ]);
    if (!updated.results?.length) return invalidEmailToken();
    return json({ok: true, verified: true, emailChanged: true, email: proof.target_email});
  } catch (error) {
    if (/UNIQUE constraint failed/i.test(String(error?.message || ''))) {
      return json({ok: false, error: '该邮箱现已被其他账号使用，请更换邮箱后重试'}, 409);
    }
    throw error;
  }
}

export async function requestEmailReset(req, env) {
  const body = await bodyJson(req);
  const email = normalizeEmail(body.email);
  await rateLimit(env, 'reset-email-ip:' + clientIp(req), 10, 3600);
  await rateLimit(env, 'reset-email-ip-day:' + clientIp(req), 20, 86400);
  await rateLimit(env, 'reset-email:' + email, 5, 3600);
  await rateLimit(env, 'reset-email-day:' + email, 5, 86400);
  if (!validEmail(email)) return json({ok: true});
  const user = await env.DB.prepare('SELECT id,email,username FROM users WHERE email=? COLLATE NOCASE AND email_verified_at IS NOT NULL').bind(email).first();
  if (!user) return json({ok: true});
  try {
    const result = await sendPasswordResetEmail(env, user);
    return json(result.dev ? {ok: true, devLink: result.link} : {ok: true});
  } catch (error) {
    warnMail('password reset send', error);
    // Same response for missing, unverified and delivery failure: no account enumeration.
    return json({ok: true});
  }
}

export async function updateAccountEmail(req, env) {
  const user = await requireUser(req, env);
  await rateLimit(env, 'account-email:' + user.id, 10, 86400);
  const body = await bodyJson(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  if (!validEmail(email)) return json({ok: false, error: '请输入有效邮箱'}, 400);
  const row = await env.DB.prepare('SELECT password_hash,password_salt,email,email_verified_at,pending_email FROM users WHERE id=?').bind(user.id).first();
  if (!row || await hashPassword(password, row.password_salt) !== row.password_hash) return json({ok: false, error: '当前密码不正确'}, 400);
  const current = normalizeEmail(row.email), pending = normalizeEmail(row.pending_email);
  const base = {ok: true, email: row.email || '', emailVerified: !!row.email_verified_at, pendingEmail: row.pending_email || '', emailSent: false};
  // Re-submitting the already verified primary address is a harmless no-op; it
  // must never clear email_verified_at (the old implementation did).
  if (email === current && row.email_verified_at) return json({...base, unchanged: true});
  if (email !== current) {
    const taken = await env.DB.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE AND id<>?').bind(email, user.id).first();
    if (taken) return json({ok: false, error: '这个邮箱已被其他账号使用'}, 409);
  }
  const kind = email === current ? 'verify' : 'change_email';
  // For a new address keep the old primary email/verified state intact until the
  // link sent to the new address is confirmed.
  if (kind === 'change_email' && email !== pending) {
    await env.DB.prepare('UPDATE users SET pending_email=? WHERE id=?').bind(email, user.id).run();
  }
  let delivery = {emailSent: false};
  try {
    delivery = deliveryFields(await sendVerificationEmail(env, {id: user.id, username: user.username}, {kind, targetEmail: email}));
  } catch (error) {
    warnMail('email change verification send', error);
  }
  return json({...base, pendingEmail: kind === 'change_email' ? email : (row.pending_email || ''), ...delivery});
}

export async function resendVerificationEmail(req, env) {
  const user = await requireUser(req, env);
  const row = await env.DB.prepare('SELECT email,email_verified_at,pending_email FROM users WHERE id=?').bind(user.id).first();
  if (!row) return json({ok: false, error: '账号不存在'}, 404);
  const pending = normalizeEmail(row.pending_email), primary = normalizeEmail(row.email);
  if (!pending && primary && row.email_verified_at) {
    return json({ok: true, email: row.email, emailVerified: true, pendingEmail: '', emailSent: false, alreadyVerified: true});
  }
  const target = pending || primary, kind = pending ? 'change_email' : 'verify';
  if (!target) return json({ok: false, error: '请先在账号设置中填写邮箱'}, 400);
  await rateLimit(env, 'account-email-resend:' + user.id, 5, 3600);
  let delivery = {emailSent: false};
  try {
    delivery = deliveryFields(await sendVerificationEmail(env, {id: user.id, username: user.username}, {kind, targetEmail: target}));
  } catch (error) {
    warnMail('verification resend', error);
  }
  return json({ok: true, email: row.email || '', emailVerified: !!row.email_verified_at, pendingEmail: row.pending_email || '', ...delivery});
}

export async function resetEmailPassword(req, env) {
  const body = await bodyJson(req);
  const newPassword = String(body.newPassword || '');
  if (newPassword.length < 6) return json({ok: false, error: '新密码至少 6 位'}, 400);
  const token = String(body.token || '').trim();
  if (!token) return json({ok: false, error: '重置链接无效或已过期'}, 400);
  const tokenHash = await hashEmailToken(token), at = now();
  const salt = newSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  // Password change, single-use token claim and session revocation commit in one
  // D1 transaction. The final two statements require this request's new salt so
  // a token cannot be burned when the password row did not apply.
  const [updated] = await env.DB.batch([
    env.DB.prepare(`UPDATE users SET password_hash=?,password_salt=?
      WHERE id=(SELECT user_id FROM auth_email_tokens WHERE token_hash=? AND kind='reset' AND used_at IS NULL AND expires_at>? AND target_email IS NOT NULL)
        AND email IS NOT NULL
        AND email COLLATE NOCASE = (SELECT target_email FROM auth_email_tokens WHERE token_hash=? AND kind='reset')
        AND email_verified_at IS NOT NULL
      RETURNING id`)
      .bind(passwordHash, salt, tokenHash, at, tokenHash),
    env.DB.prepare(`UPDATE auth_email_tokens SET used_at=?
      WHERE user_id=(SELECT id FROM users WHERE password_hash=? AND password_salt=? AND email_verified_at IS NOT NULL)
        AND used_at IS NULL AND kind IN ('reset','change_email')`)
      .bind(at, passwordHash, salt),
    env.DB.prepare(`DELETE FROM sessions
      WHERE user_id=(SELECT id FROM users WHERE password_hash=? AND password_salt=? AND email_verified_at IS NOT NULL)`)
      .bind(passwordHash, salt)
  ]);
  if (!updated.results?.length) {
    const legacy = await env.DB.prepare("SELECT 1 AS x FROM auth_email_tokens WHERE token_hash=? AND kind='reset' AND target_email IS NULL").bind(tokenHash).first();
    if (legacy) return json({ok: false, error: '旧版重置链接已失效，请返回登录页重新申请密码重置。'}, 400);
    return json({ok: false, error: '重置链接无效或已过期'}, 400);
  }
  return json({ok: true});
}
