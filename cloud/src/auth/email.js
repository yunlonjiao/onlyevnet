/* Email verification and password reset. Tokens are random, hashed at rest and single-use. */
const encoder = new TextEncoder();

export function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

export function validEmail(value) {
  const email = normalizeEmail(value);
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function base64url(bytes) {
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function newEmailToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return base64url(bytes);
}

export async function hashEmailToken(token) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(String(token)));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function emailBaseUrl(env) {
  return String(env.PUBLIC_SITE_URL || ('https://' + (env.BASE_DOMAIN || 'onlyevent.cn'))).replace(/\/$/, '');
}

export function emailActionUrl(env, token, kind) {
  return emailBaseUrl(env) + '/admin/?' + (kind === 'reset' ? 'reset' : 'verify') + '=' + encodeURIComponent(token);
}

export async function createEmailToken(env, userId, kind, ttlMinutes) {
  const token = newEmailToken();
  const tokenHash = await hashEmailToken(token);
  const created = new Date();
  const expires = new Date(created.getTime() + ttlMinutes * 60000);
  await env.DB.prepare('INSERT INTO auth_email_tokens(token_hash,user_id,kind,expires_at,created_at) VALUES(?,?,?,?,?)')
    .bind(tokenHash, userId, kind, expires.toISOString(), created.toISOString()).run();
  return token;
}

export async function consumeEmailToken(env, token, kind) {
  const tokenHash = await hashEmailToken(token);
  const now = new Date().toISOString();
  const row = await env.DB.prepare('SELECT user_id FROM auth_email_tokens WHERE token_hash=? AND kind=? AND used_at IS NULL AND expires_at>?')
    .bind(tokenHash, kind, now).first();
  if (!row) return null;
  const updated = await env.DB.prepare('UPDATE auth_email_tokens SET used_at=? WHERE token_hash=? AND used_at IS NULL').bind(now, tokenHash).run();
  if (!updated.meta?.changes) return null;
  return row.user_id;
}

export async function sendEmail(env, {to, subject, html, text}) {
  const key = String(env.RESEND_API_KEY || '').trim();
  if (!key) {
    if (String(env.EMAIL_DEV_MODE || '') === '1') return {delivered: false, dev: true};
    const error = new Error('邮件服务暂未配置，请联系管理员。');
    error.status = 503;
    throw error;
  }
  const from = String(env.EMAIL_FROM || 'OnlyEvent <no-reply@onlyevent.cn>');
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {authorization: 'Bearer ' + key, 'content-type': 'application/json'},
    body: JSON.stringify({from, to: [to], subject, html, text}),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error('[OnlyEvent email]', response.status, detail.slice(0, 300));
    const error = new Error('邮件发送失败，请稍后重试。');
    error.status = 502;
    throw error;
  }
  return {delivered: true};
}

export function welcomeEmailContent({username, code, link}) {
  const safeName = String(username || '').replace(/[&<>"']/g, (char) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
  const safeCode = String(code || '').replace(/[&<>"']/g, '');
  const safeLink = String(link || '');
  return {
    subject: '欢迎加入 OnlyEvent · 你的找回码',
    text: '你好，' + username + '。\n\n你的 OnlyEvent 主办方账号已创建。\n找回码：' + code + '\n\n忘记密码时，用主办方名称 + 找回码重设密码。\n请妥善保存，不要转发这封邮件。\n\n可选：验证邮箱 ' + safeLink,
    html: '<p>你好，' + safeName + '。</p>' +
      '<p>你的 OnlyEvent 主办方账号已创建。</p>' +
      '<p style="font-size:18px"><b>找回码：' + safeCode + '</b></p>' +
      '<p>忘记密码时，用主办方名称 + 找回码重设密码。请妥善保存，不要转发这封邮件。</p>' +
      '<p><a href="' + safeLink + '">可选：验证邮箱</a>（验证后也可用邮箱找回）</p>',
  };
}

export async function sendWelcomeEmail(env, user, {code, username}) {
  const token = await createEmailToken(env, user.id, 'verify', 24 * 60);
  const link = emailActionUrl(env, token, 'verify');
  const content = welcomeEmailContent({username, code, link});
  const result = await sendEmail(env, {to: user.email, ...content});
  return {...result, link, code};
}

export async function sendVerificationEmail(env, user) {
  const token = await createEmailToken(env, user.id, 'verify', 24 * 60);
  const link = emailActionUrl(env, token, 'verify');
  const result = await sendEmail(env, {
    to: user.email,
    subject: '验证你的 OnlyEvent 主办方邮箱',
    text: '24 小时内打开此链接完成邮箱验证：' + link,
    html: '<p>24 小时内打开下面的链接完成邮箱验证：</p><p><a href="' + link + '">验证邮箱</a></p>',
  });
  return {...result, link};
}

export async function sendPasswordResetEmail(env, user) {
  const token = await createEmailToken(env, user.id, 'reset', 30);
  const link = emailActionUrl(env, token, 'reset');
  const result = await sendEmail(env, {
    to: user.email,
    subject: '重置你的 OnlyEvent 密码',
    text: '30 分钟内打开此链接重置密码：' + link,
    html: '<p>30 分钟内打开下面的链接重置密码：</p><p><a href="' + link + '">重置密码</a></p>',
  });
  return {...result, link};
}
