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

const escapeHtml = (value) => String(value || '').replace(/[&<>"']/g, (char) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));

export function verificationEmailContent({username, link}) {
  const safeName = escapeHtml(username || '主办方');
  const safeLink = escapeHtml(link);
  return {
    subject: '验证你的 OnlyEvent 主办方邮箱',
    text: '你好，' + username + '：\n\n' +
      '请确认这是你的邮箱，完成 OnlyEvent 主办方账号验证。\n' +
      '验证链接（24 小时内有效）：' + link + '\n\n' +
      '如果这不是你本人操作，可以忽略此邮件，无需做任何事。\n\n' +
      'OnlyEvent 主办方平台\nhttps://onlyevent.cn',
    html: '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>验证你的 OnlyEvent 主办方邮箱</title></head>' +
      '<body style="margin:0;padding:0;background:#f4f1f5;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,\'Helvetica Neue\',Arial,\'PingFang SC\',\'Microsoft YaHei\',sans-serif;color:#17151b;">' +
      '<div style="display:none;max-height:0;overflow:hidden;opacity:0;">24 小时内完成 OnlyEvent 主办方邮箱验证。</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1f5;padding:32px 16px;"><tr><td align="center">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e7dfe5;border-radius:18px;overflow:hidden;">' +
      '<tr><td style="background:#17151b;padding:22px 28px;color:#ffffff;">' +
      '<span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#ff5f91;margin-right:8px;vertical-align:middle;"></span>' +
      '<b style="font-size:17px;letter-spacing:.02em;vertical-align:middle;">OnlyEvent</b>' +
      '<span style="font-size:11px;color:#bdb6bd;margin-left:8px;vertical-align:middle;">主办方平台</span></td></tr>' +
      '<tr><td style="padding:32px 28px 12px;">' +
      '<h1 style="margin:0 0 16px;font-size:24px;line-height:1.25;letter-spacing:-.02em;">验证你的邮箱</h1>' +
      '<p style="margin:0 0 12px;font-size:15px;line-height:1.7;color:#4f484e;">你好，' + safeName + '：</p>' +
      '<p style="margin:0 0 22px;font-size:15px;line-height:1.7;color:#4f484e;">请确认这是你的邮箱，完成 OnlyEvent 主办方账号验证。验证后可以用邮箱找回密码。</p>' +
      '<p style="margin:0 0 24px;"><a href="' + safeLink + '" style="display:inline-block;background:#ff5f91;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;padding:13px 24px;border-radius:999px;">验证邮箱</a></p>' +
      '<p style="margin:0 0 10px;font-size:12px;line-height:1.6;color:#80777d;">按钮打不开时，复制下面的链接到浏览器：</p>' +
      '<p style="margin:0 0 22px;font-size:12px;line-height:1.6;word-break:break-all;"><a href="' + safeLink + '" style="color:#b04a72;">' + safeLink + '</a></p>' +
      '<p style="margin:0 0 20px;font-size:12px;line-height:1.6;color:#80777d;">链接 24 小时内有效，且只能使用一次。</p>' +
      '<div style="border-top:1px solid #eee6eb;padding-top:16px;font-size:12px;line-height:1.7;color:#8a8187;">如果这不是你本人操作，可以忽略此邮件，无需做任何事。</div>' +
      '</td></tr>' +
      '<tr><td style="padding:18px 28px 24px;background:#faf7f9;font-size:11px;line-height:1.7;color:#9a9197;">OnlyEvent 主办方平台 · onlyevent.cn<br>此邮件由系统发送，请勿直接回复。</td></tr>' +
      '</table></td></tr></table></body></html>',
  };
}

export async function sendVerificationEmail(env, user) {
  const token = await createEmailToken(env, user.id, 'verify', 24 * 60);
  const link = emailActionUrl(env, token, 'verify');
  const content = verificationEmailContent({username: user.username, link});
  const result = await sendEmail(env, {to: user.email, ...content});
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
