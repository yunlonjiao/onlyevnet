import test from 'node:test';
import assert from 'node:assert/strict';
import {validEmail, normalizeEmail, newEmailToken, hashEmailToken, emailActionUrl, verificationEmailContent} from '../../cloud/src/auth/email.js';

test('email validation normalizes and rejects malformed addresses', () => {
  assert.equal(normalizeEmail('  Name@Example.COM '), 'name@example.com');
  assert.equal(validEmail('name@example.com'), true);
  assert.equal(validEmail('not-an-email'), false);
  assert.equal(validEmail('a@b'), false);
});

test('email tokens are random and stored only as hashes', async () => {
  const first = newEmailToken();
  const second = newEmailToken();
  assert.notEqual(first, second);
  assert.ok(first.length >= 40);
  const hash = await hashEmailToken(first);
  assert.match(hash, /^[a-f0-9]{64}$/);
  assert.notEqual(hash, first);
});

test('email action urls point at the admin reset/verify flow', () => {
  const env = {PUBLIC_SITE_URL: 'https://onlyevent.cn'};
  assert.equal(emailActionUrl(env, 'abc', 'reset'), 'https://onlyevent.cn/admin/?reset=abc');
  assert.equal(emailActionUrl(env, 'abc', 'verify'), 'https://onlyevent.cn/admin/?verify=abc');
});

test('verification email has a branded button, expiry and ignore notice', () => {
  const content = verificationEmailContent({username: '星尘主办方', link: 'https://onlyevent.cn/admin/?verify=x'});
  assert.match(content.subject, /验证/);
  assert.match(content.text, /24 小时/);
  assert.match(content.text, /忽略/);
  assert.match(content.html, /验证邮箱/);
  assert.match(content.html, /verify=x/);
  assert.match(content.html, /OnlyEvent/);
  assert.doesNotMatch(content.html, /找回码/);
});
