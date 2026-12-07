import {json} from '../core/http.js';
import {now, id} from '../core/ids.js';
import {bodyJson, cleanText, validUsername} from '../core/validation.js';
import {hashPassword, newSalt} from './password.js';
import {newRecoveryCode, formatRecoveryCode} from './recovery.js';
import {rateLimit, clientIp} from './rate-limit.js';
import {issueSession} from './session.js';
import {consumeEmailToken, normalizeEmail, sendPasswordResetEmail, validEmail} from './email.js';
import {requireUser} from './session.js';

function publicEmailResult(result) {
  if (result.dev) return {emailSent: false, devLink: result.link};
  if (result.error || !result.delivered) return {emailSent: false};
  return {emailSent: true};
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
  await env.DB.batch([
    env.DB.prepare('INSERT INTO users(id,username,password_hash,password_salt,email,created_at) VALUES(?,?,?,?,?,?)').bind(userId, username, passwordHash, salt, email, created),
    env.DB.prepare('INSERT INTO account_recovery(user_id,code_hash,code_salt,updated_at) VALUES(?,?,?,?)').bind(userId, recoveryHash, recoverySalt, created),
  ]);
  return issueSession(env, userId, username, 201, {
    email,
    recoveryCode: formatRecoveryCode(recoveryCode),
  });
}

export async function verifyEmail(req, env) {
  const body = await bodyJson(req);
  const userId = await consumeEmailToken(env, String(body.token || ''), 'verify');
  if (!userId) return json({ok: false, error: '验证链接无效或已过期'}, 400);
  await env.DB.prepare('UPDATE users SET email_verified_at=? WHERE id=?').bind(now(), userId).run();
  return json({ok: true});
}

export async function requestEmailReset(req, env) {
  const body = await bodyJson(req);
  const email = normalizeEmail(body.email);
  await rateLimit(env, 'reset-email-ip:' + clientIp(req), 10, 3600);
  await rateLimit(env, 'reset-email-ip-day:' + clientIp(req), 20, 86400);
  await rateLimit(env, 'reset-email:' + email, 5, 3600);
  await rateLimit(env, 'reset-email-day:' + email, 5, 86400);
  if (!validEmail(email)) return json({ok: true});
  const user = await env.DB.prepare('SELECT id,email,username FROM users WHERE email=? COLLATE NOCASE').bind(email).first();
  if (!user) return json({ok: true});
  try {
    const result = await sendPasswordResetEmail(env, user);
    return json({ok: true, ...publicEmailResult(result)});
  } catch (error) {
    console.warn('[OnlyEvent email] reset failed', error?.message || error);
    return json({ok: false, error: '邮件发送失败，请稍后重试'}, 502);
  }
}

export async function updateAccountEmail(req, env) {
  const user = await requireUser(req, env);
  await rateLimit(env, 'account-email:' + user.id, 10, 86400);
  const body = await bodyJson(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  if (!validEmail(email)) return json({ok: false, error: '请输入有效邮箱'}, 400);
  const row = await env.DB.prepare('SELECT password_hash,password_salt FROM users WHERE id=?').bind(user.id).first();
  if (!row || await hashPassword(password, row.password_salt) !== row.password_hash) return json({ok: false, error: '当前密码不正确'}, 400);
  const taken = await env.DB.prepare('SELECT id FROM users WHERE email=? COLLATE NOCASE AND id<>?').bind(email, user.id).first();
  if (taken) return json({ok: false, error: '这个邮箱已被其他账号使用'}, 409);
  await env.DB.prepare('UPDATE users SET email=?,email_verified_at=NULL WHERE id=?').bind(email, user.id).run();
  return json({ok: true, email});
}

export async function resetEmailPassword(req, env) {
  const body = await bodyJson(req);
  const newPassword = String(body.newPassword || '');
  if (newPassword.length < 6) return json({ok: false, error: '新密码至少 6 位'}, 400);
  const userId = await consumeEmailToken(env, String(body.token || ''), 'reset');
  if (!userId) return json({ok: false, error: '重置链接无效或已过期'}, 400);
  const salt = newSalt();
  const passwordHash = await hashPassword(newPassword, salt);
  await env.DB.batch([
    env.DB.prepare('UPDATE users SET password_hash=?,password_salt=? WHERE id=?').bind(passwordHash, salt, userId),
    env.DB.prepare('DELETE FROM sessions WHERE user_id=?').bind(userId),
  ]);
  return json({ok: true});
}
