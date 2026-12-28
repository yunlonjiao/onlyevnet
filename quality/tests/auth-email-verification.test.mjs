import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call} from '../../cloud/scripts/worker-fixture.mjs';
import {hashEmailToken} from '../../cloud/src/auth/email.js';

function localEnv(extra={}){
  return Object.assign(createEnv(),{BASE_DOMAIN:'onlyevent.localhost',EMAIL_DEV_MODE:'1'},extra);
}
function linkToken(link,key='verify'){
  assert.ok(link,`${key} devLink is missing`);
  const url=new URL(link);
  assert.equal(url.origin,'https://onlyevent.localhost');
  assert.equal(url.pathname,'/admin/');
  return url.searchParams.get(key)||'';
}
async function register(env,username,email){
  const r=await call(env,'/api/account/register-email',{method:'POST',body:{username,email,password:'secret-123'}});
  assert.equal(r.status,201,JSON.stringify(r.data));
  return {...r.data,token:String(r.headers.get('set-cookie')||'').split(';')[0]};
}
const post=(env,path,body,token)=>call(env,path,{method:'POST',token,body});
const resetRequest=(env,email)=>post(env,'/api/account/request-reset',{email});

test('AUTH-01: registration issues a targeted single-use verification link and only verified email can reset',async()=>{
  const env=localEnv(),data=await register(env,'verify-owner','Owner@Example.com');
  assert.equal(data.email,'owner@example.com');assert.equal(data.emailVerified,false);assert.equal(data.emailSent,false);
  assert.ok(data.recoveryCode);assert.ok(data.token);
  const verifyToken=linkToken(data.devLink);
  const row=await env.DB.prepare('SELECT kind,target_email,used_at FROM auth_email_tokens WHERE token_hash=?').bind(await hashEmailToken(verifyToken)).first();
  assert.equal(row.kind,'verify');assert.equal(row.target_email,'owner@example.com');assert.equal(row.used_at,null);
  assert.equal(await env.DB.prepare('SELECT token_hash FROM auth_email_tokens WHERE token_hash=?').bind(verifyToken).first(),null,'raw token is never stored');
  let me=await call(env,'/api/me',{token:data.token});
  assert.equal(me.data.user.email,'owner@example.com');assert.equal(me.data.user.emailVerified,false);assert.equal(me.data.user.pendingEmail,'');
  assert.equal((await env.DB.prepare('SELECT email_verified_at FROM users WHERE id=?').bind(data.user.id).first()).email_verified_at,null);

  const early=await resetRequest(env,'owner@example.com');
  assert.equal(early.status,200);assert.deepEqual(early.data,{ok:true});
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_email_tokens WHERE kind='reset'").first()).n,0);
  assert.equal((await post(env,'/api/account/reset-password',{token:verifyToken,newPassword:'other-password'})).status,400,'a verify token cannot reset a password');
  assert.equal((await post(env,'/api/account/verify-email',{token:verifyToken})).status,200);
  assert.equal((await post(env,'/api/account/verify-email',{token:verifyToken})).status,400,'link is single-use');
  me=await call(env,'/api/me',{token:data.token});assert.equal(me.data.user.emailVerified,true);

  const resetNow=await resetRequest(env,'OWNER@example.com');
  assert.equal(resetNow.status,200);const resetToken=linkToken(resetNow.data.devLink,'reset');
  const resetRow=await env.DB.prepare('SELECT kind,target_email FROM auth_email_tokens WHERE token_hash=?').bind(await hashEmailToken(resetToken)).first();
  assert.equal(resetRow.kind,'reset');assert.equal(resetRow.target_email,'owner@example.com');
  assert.equal((await post(env,'/api/account/reset-password',{token:resetToken,newPassword:'new-password'})).status,200);
  assert.equal((await call(env,'/api/me',{token:data.token})).status,401,'reset revokes existing sessions');
  assert.equal((await post(env,'/api/account/reset-password',{token:resetToken,newPassword:'again-password'})).status,400);
  const login=await post(env,'/api/account/login',{username:'verify-owner',password:'new-password'});
  assert.equal(login.status,200);
  assert.ok(String(login.data.recoveryCode||data.recoveryCode));
});

test('AUTH-01: pending email keeps the verified old address until confirmation, and old reset links stop working',async()=>{
  const env=localEnv(),data=await register(env,'change-owner','old@example.com');
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(data.devLink)})).status,200);
  const oldReset=linkToken((await resetRequest(env,'old@example.com')).data.devLink,'reset');
  const before=await env.DB.prepare('SELECT email,email_verified_at,pending_email FROM users WHERE id=?').bind(data.user.id).first();
  assert.equal((await post(env,'/api/account/email',{email:'new@example.com',password:'wrong'},data.token)).status,400);
  const changed=await post(env,'/api/account/email',{email:'New@Example.com',password:'secret-123'},data.token);
  assert.equal(changed.status,200,JSON.stringify(changed.data));
  assert.equal(changed.data.email,'old@example.com');assert.equal(changed.data.emailVerified,true);assert.equal(changed.data.pendingEmail,'new@example.com');assert.equal(changed.data.emailSent,false);
  const pending=await env.DB.prepare('SELECT email,email_verified_at,pending_email FROM users WHERE id=?').bind(data.user.id).first();
  assert.equal(pending.email,'old@example.com');assert.equal(pending.email_verified_at,before.email_verified_at);assert.equal(pending.pending_email,'new@example.com');
  const changeToken=linkToken(changed.data.devLink);
  assert.equal((await env.DB.prepare('SELECT kind,target_email FROM auth_email_tokens WHERE token_hash=?').bind(await hashEmailToken(changeToken)).first()).kind,'change_email');

  const pendingReset=await resetRequest(env,'new@example.com');
  assert.equal(pendingReset.status,200);assert.deepEqual(pendingReset.data,{ok:true},'pending address cannot receive reset');
  const oldStill=await resetRequest(env,'old@example.com');
  assert.ok(oldStill.data.devLink,'old verified address remains usable before confirmation');
  const same=await post(env,'/api/account/email',{email:'old@example.com',password:'secret-123'},data.token);
  assert.equal(same.status,200);assert.equal(same.data.emailVerified,true);assert.equal(same.data.unchanged,true);
  assert.equal((await env.DB.prepare('SELECT email_verified_at FROM users WHERE id=?').bind(data.user.id).first()).email_verified_at,before.email_verified_at,'same-email submit must not clear verification');

  const confirmed=await post(env,'/api/account/verify-email',{token:changeToken});
  assert.equal(confirmed.status,200,JSON.stringify(confirmed.data));assert.equal(confirmed.data.emailChanged,true);assert.equal(confirmed.data.email,'new@example.com');
  const me=await call(env,'/api/me',{token:data.token});
  assert.equal(me.data.user.email,'new@example.com');assert.equal(me.data.user.emailVerified,true);assert.equal(me.data.user.pendingEmail,'');
  assert.equal((await resetRequest(env,'old@example.com')).data.devLink,undefined);
  const newReset=await resetRequest(env,'new@example.com');assert.ok(newReset.data.devLink);
  assert.equal((await post(env,'/api/account/reset-password',{token:oldReset,newPassword:'old-link-password'})).status,400,'reset token is bound to the old primary address');
  assert.equal((await post(env,'/api/account/reset-password',{token:linkToken(newReset.data.devLink,'reset'),newPassword:'new-link-password'})).status,200);
  assert.equal((await call(env,'/api/me',{token:data.token})).status,401);
});

test('AUTH-01: delivery failures never roll back registration; logged-in resend creates a usable new link',async()=>{
  const env=createEnv();env.BASE_DOMAIN='onlyevent.cn';env.RESEND_API_KEY='test-key';
  const originalFetch=globalThis.fetch,mails=[];
  try{
    globalThis.fetch=async()=>{throw new Error('mail provider down')};
    const data=await register(env,'resend-owner','resend@example.com');
    assert.equal(data.ok,true);assert.equal(data.emailSent,false);assert.equal(data.devLink,undefined);assert.ok(data.token);assert.ok(data.recoveryCode);
    assert.ok(await env.DB.prepare('SELECT 1 AS x FROM users WHERE id=?').bind(data.user.id).first());
    assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM auth_email_tokens WHERE kind='verify' AND target_email='resend@example.com'").first()).n,1);
    assert.equal((await call(env,'/api/me',{token:data.token})).status,200);
    assert.deepEqual((await resetRequest(env,'resend@example.com')).data,{ok:true},'provider failure is hidden behind the uniform reset response');

    globalThis.fetch=async (url,init)=>{mails.push({url:String(url),body:JSON.parse(init.body)});return new Response('{"id":"mail_test"}',{status:200,headers:{'content-type':'application/json'}})};
    const resent=await post(env,'/api/account/verify-email/resend',{},data.token);
    assert.equal(resent.status,200,JSON.stringify(resent.data));assert.equal(resent.data.emailSent,true);assert.equal(resent.data.emailVerified,false);
    assert.equal(mails.length,1);assert.deepEqual(mails[0].body.to,['resend@example.com']);assert.equal(mails[0].body.subject,'验证你的 OnlyEvent 邮箱');
    const match=mails[0].body.text.match(/https:\/\/onlyevent\.cn\/admin\/\?verify=([A-Za-z0-9_-]+)/);
    assert.ok(match);assert.equal((await post(env,'/api/account/verify-email',{token:match[1]})).status,200);
    const already=await post(env,'/api/account/verify-email/resend',{},data.token);
    assert.equal(already.status,200);assert.equal(already.data.emailSent,false);assert.equal(already.data.alreadyVerified,true);assert.equal(mails.length,1);
  }finally{globalThis.fetch=originalFetch}
});

test('AUTH-01: confirmation detects an address conflict without consuming the pending token or changing the old address',async()=>{
  const env=localEnv(),a=await register(env,'conflict-a','a@example.com'),b=await register(env,'conflict-b','b@example.com');
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(a.devLink)})).status,200);
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(b.devLink)})).status,200);
  const aChange=await post(env,'/api/account/email',{email:'shared@example.com',password:'secret-123'},a.token);
  const bChange=await post(env,'/api/account/email',{email:'shared@example.com',password:'secret-123'},b.token);
  const aToken=linkToken(aChange.data.devLink),bToken=linkToken(bChange.data.devLink);
  assert.equal((await post(env,'/api/account/verify-email',{token:bToken})).status,200);
  const conflict=await post(env,'/api/account/verify-email',{token:aToken});
  assert.equal(conflict.status,409,JSON.stringify(conflict.data));
  const row=await env.DB.prepare('SELECT email,email_verified_at,pending_email FROM users WHERE id=?').bind(a.user.id).first();
  assert.equal(row.email,'a@example.com');assert.ok(row.email_verified_at);assert.equal(row.pending_email,'shared@example.com');
  const token=await env.DB.prepare("SELECT used_at FROM auth_email_tokens WHERE kind='change_email' AND target_email='shared@example.com' AND user_id=?").bind(a.user.id).first();
  assert.equal(token.used_at,null,'failed confirmation is rolled back and retryable after the address is freed');
  const me=await call(env,'/api/me',{token:a.token});assert.equal(me.data.user.email,'a@example.com');assert.equal(me.data.user.emailVerified,true);assert.equal(me.data.user.pendingEmail,'shared@example.com');
});

test('AUTH-01: pre-upgrade tokens without a target email are rejected with a clear re-request message',async()=>{
  const env=localEnv(),data=await register(env,'legacy-link-owner','legacy@example.com');
  const expires=new Date(Date.now()+3600000).toISOString(),created=new Date().toISOString();
  const oldVerify='legacy-verify-link-token',oldReset='legacy-reset-link-token';
  await env.DB.prepare("INSERT INTO auth_email_tokens(token_hash,user_id,kind,target_email,expires_at,created_at) VALUES(?,?,?,?,?,?)")
    .bind(await hashEmailToken(oldVerify),data.user.id,'verify',null,expires,created).run();
  const legacyVerify=await post(env,'/api/account/verify-email',{token:oldVerify});
  assert.equal(legacyVerify.status,400);assert.match(legacyVerify.data.error,/旧版邮箱验证链接已失效/);
  assert.equal((await env.DB.prepare('SELECT email_verified_at FROM users WHERE id=?').bind(data.user.id).first()).email_verified_at,null);
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(data.devLink)})).status,200);
  await env.DB.prepare("INSERT INTO auth_email_tokens(token_hash,user_id,kind,target_email,expires_at,created_at) VALUES(?,?,?,?,?,?)")
    .bind(await hashEmailToken(oldReset),data.user.id,'reset',null,expires,created).run();
  const legacyReset=await post(env,'/api/account/reset-password',{token:oldReset,newPassword:'should-not-apply'});
  assert.equal(legacyReset.status,400);assert.match(legacyReset.data.error,/旧版重置链接已失效/);
  assert.equal((await post(env,'/api/account/login',{username:'legacy-link-owner',password:'secret-123'})).status,200);
});

test('AUTH-01: email password reset revokes sibling reset links and all pending email-change links atomically',async()=>{
  const env=localEnv(),data=await register(env,'reset-revoke-owner','revoke@example.com');
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(data.devLink)})).status,200);
  const reset1=linkToken((await resetRequest(env,'revoke@example.com')).data.devLink,'reset');
  const reset2=linkToken((await resetRequest(env,'revoke@example.com')).data.devLink,'reset');
  const changed=await post(env,'/api/account/email',{email:'next-revoke@example.com',password:'secret-123'},data.token);
  const changeToken=linkToken(changed.data.devLink);
  assert.equal((await post(env,'/api/account/reset-password',{token:reset1,newPassword:'reset-once-1'})).status,200);
  assert.equal((await post(env,'/api/account/reset-password',{token:reset2,newPassword:'reset-once-2'})).status,400);
  assert.equal((await post(env,'/api/account/verify-email',{token:changeToken})).status,400);
  assert.equal((await post(env,'/api/account/login',{username:'reset-revoke-owner',password:'reset-once-1'})).status,200);
  assert.equal((await post(env,'/api/account/login',{username:'reset-revoke-owner',password:'reset-once-2'})).status,401);
});

test('AUTH-01: change-password and recovery-code recovery both revoke outstanding reset and email-change links',async()=>{
  const env=localEnv();
  // Authenticated change-password keeps this session but revokes pending links.
  const owner=await register(env,'password-revoke-owner','password-revoke@example.com');
  await post(env,'/api/account/verify-email',{token:linkToken(owner.devLink)});
  const reset=linkToken((await resetRequest(env,'password-revoke@example.com')).data.devLink,'reset');
  const change=await post(env,'/api/account/email',{email:'password-next@example.com',password:'secret-123'},owner.token);
  const changed=await post(env,'/api/account/password',{oldPassword:'secret-123',newPassword:'changed-password'},owner.token);
  assert.equal(changed.status,200,JSON.stringify(changed.data));
  assert.equal((await post(env,'/api/account/reset-password',{token:reset,newPassword:'should-not-work'})).status,400);
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(change.data.devLink)})).status,400);
  assert.equal((await call(env,'/api/me',{token:owner.token})).status,200);

  // Recovery-code password recovery also revokes every outstanding link and session.
  const recovered=await register(env,'recovery-revoke-owner','recovery-revoke@example.com');
  await post(env,'/api/account/verify-email',{token:linkToken(recovered.devLink)});
  const resetRecovered=linkToken((await resetRequest(env,'recovery-revoke@example.com')).data.devLink,'reset');
  const changeRecovered=await post(env,'/api/account/email',{email:'recovery-next@example.com',password:'secret-123'},recovered.token);
  const byCode=await post(env,'/api/account/recover',{username:'recovery-revoke-owner',recoveryCode:recovered.recoveryCode,newPassword:'recovered-password'});
  assert.equal(byCode.status,200,JSON.stringify(byCode.data));
  assert.equal((await post(env,'/api/account/reset-password',{token:resetRecovered,newPassword:'should-not-work'})).status,400);
  assert.equal((await post(env,'/api/account/verify-email',{token:linkToken(changeRecovered.data.devLink)})).status,400);
  assert.equal((await call(env,'/api/me',{token:recovered.token})).status,401);
  assert.equal((await post(env,'/api/account/login',{username:'recovery-revoke-owner',password:'recovered-password'})).status,200);
});
