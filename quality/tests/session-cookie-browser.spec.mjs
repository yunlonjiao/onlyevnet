import http from 'node:http';
import {once} from 'node:events';
import {test,expect} from './fixtures.mjs';
import {startHarness} from './cookie-harness.mjs';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call} from '../../cloud/scripts/worker-fixture.mjs';

const SESSION_KEY='onlyevent-cloud-session-v1';

async function registerQuick(page,base,username,password='qa-password-01'){
  await page.goto(base+'/admin/');
  await page.locator('[data-auth-page="register"]').click();
  await page.locator('#authQuickName').fill(username);
  await page.locator('#authQuickPassword').fill(password);
  await page.locator('#authQuickPassword2').fill(password);
  await page.locator('#authQuickRegisterForm button[type="submit"]').click();
  await expect(page.locator('#authRecoveryCodeResult')).toBeVisible();
  await page.locator('#authEnterAdmin').click();
  await expect(page.locator('#adminShell')).toBeVisible();
}
async function sessionCookie(context,base){
  return (await context.cookies(base)).find(cookie=>cookie.name==='__Host-onlyevent_session');
}

test('SEC-03 real browser: cookie-only registration is HttpOnly/Secure/Strict, invisible to JS and survives reload',async({page,context})=>{
  const env=createEnv();const harness=await startHarness(env);
  try{
    const protectedRequests=[];
    page.on('request',request=>{if(request.url().includes('/api/projects'))protectedRequests.push(request)});
    await registerQuick(page,harness.url,'真实浏览器主办方');
    const cookie=await sessionCookie(context,harness.url);
    expect(cookie).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict',path:'/',domain:'onlyevent.localhost'});
    expect(cookie.value.length).toBeGreaterThan(30);
    expect(await page.evaluate(()=>document.cookie)).not.toContain('__Host-onlyevent_session');
    const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),SESSION_KEY);
    expect(stored.mode).toBe('cookie');expect(stored).not.toHaveProperty('token');expect(stored.epoch).toBeTruthy();expect(stored.username).toBe('真实浏览器主办方');
    await expect.poll(()=>protectedRequests.length).toBeGreaterThan(0);
    for(const request of protectedRequests){
      const headers=await request.allHeaders();
      expect(headers.authorization).toBeUndefined();
      expect(headers.cookie||'').toContain('__Host-onlyevent_session=');
    }
    await page.reload();
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect(page.locator('#authCurrentUser')).toHaveText('真实浏览器主办方');
    const me=await page.evaluate(async()=> (await fetch('/api/me')).json());
    expect(me.user.username).toBe('真实浏览器主办方');
    expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).epoch,SESSION_KEY)).toBe(stored.epoch);
    expect((await sessionCookie(context,harness.url)).value).toBe(cookie.value);
  }finally{await harness.close()}
});

test('SEC-03 real browser: obsolete localStorage credentials are ignored and removed; valid cookie login recovers and logout requires the server',async({page,context})=>{
  const env=createEnv();const harness=await startHarness(env);
  try{
    await registerQuick(page,harness.url,'统一认证主办方');
    const cookie=await sessionCookie(context,harness.url);
    const identity=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    // Old test/browser data containing a bearer token is not an identity hint.
    await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:SESSION_KEY,value:{token:'old-test-token',username:identity.username,userId:identity.userId}});
    await page.reload();
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect.poll(async()=> (await sessionCookie(context,harness.url))?.value).toBe(cookie.value);
    const repaired=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(repaired.mode).toBe('cookie');expect(repaired).not.toHaveProperty('token');expect(repaired.userId).toBe(identity.userId);

    // Removing the valid cookie leaves only obsolete storage: the gate returns and clears it.
    await context.clearCookies();
    await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:SESSION_KEY,value:{token:'old-test-token',username:identity.username,userId:identity.userId}});
    await page.reload();
    await expect(page.locator('#authShell')).toBeVisible();
    expect(await page.evaluate(key=>localStorage.getItem(key),SESSION_KEY)).toBeNull();

    // Login again through the UI and verify failed logout is never reported as success.
    await page.locator('#authLoginAccount').fill('统一认证主办方');
    await page.locator('#authLoginPassword').fill('qa-password-01');
    await page.locator('#authLoginForm button[type="submit"]').click();
    await expect(page.locator('#adminShell')).toBeVisible();
    const fresh=await sessionCookie(context,harness.url);expect(fresh).toBeTruthy();
    await page.route('**/api/logout',route=>route.abort('failed'));
    await page.locator('#authLogoutBtn').click();
    await expect(page.locator('#authGlobalNotice')).toBeVisible();
    await expect(page.locator('#authGlobalNotice')).toContainText('登录状态可能仍然有效');
    await expect(page.locator('#adminShell')).toBeVisible();
    expect(await sessionCookie(context,harness.url)).toBeTruthy();
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+fresh.value}})).status).toBe(200);
    await page.unroute('**/api/logout');
    await page.locator('#authLogoutBtn').click();
    await expect(page.locator('#authShell')).toBeVisible();
    expect(await sessionCookie(context,harness.url)).toBeUndefined();
    expect(await page.evaluate(key=>localStorage.getItem(key),SESSION_KEY)).toBeNull();
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+fresh.value}})).status).toBe(401);
  }finally{await page.unroute('**/api/logout').catch(()=>{});await harness.close()}
});

test('SEC-03 real browser: Strict cookie is not sent cross-site and cookie-only login works again after logout',async({page,context})=>{
  const env=createEnv();const harness=await startHarness(env);
  let other;
  try{
    await registerQuick(page,harness.url,'跨站与会话主办方');
    const before=await sessionCookie(context,harness.url);
    other=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end('<!doctype html><title>other site</title><h1>other site</h1>');});
    other.listen(0,'127.0.0.1');await once(other,'listening');
    const cross=await context.newPage();
    await cross.goto(`http://127.0.0.1:${other.address().port}`);
    const beforeCount=harness.apiRequests.length;
    const status=await cross.evaluate(url=>fetch(url,{credentials:'include'}).then(response=>response.status).catch(()=>0),harness.url+'/api/me');
    expect([0,401]).toContain(status);
    const crossRequest=harness.apiRequests.slice(beforeCount).find(item=>item.path==='/api/me');
    expect(crossRequest).toBeTruthy();expect(crossRequest.cookie).toBe('');
    await cross.close();
    await page.bringToFront();
    await expect(page.locator('#adminShell')).toBeVisible();
    await page.locator('#authLogoutBtn').click();
    await expect(page.locator('#authShell')).toBeVisible();
    expect(await sessionCookie(context,harness.url)).toBeUndefined();
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+before.value}})).status).toBe(401);
    await page.locator('#authLoginAccount').fill('跨站与会话主办方');
    await page.locator('#authLoginPassword').fill('qa-password-01');
    await page.locator('#authLoginForm button[type="submit"]').click();
    await expect(page.locator('#adminShell')).toBeVisible();
    const fresh=await sessionCookie(context,harness.url);
    expect(fresh).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict'});expect(fresh.value).not.toBe(before.value);
  }finally{
    if(other){other.closeAllConnections?.();await new Promise(resolve=>other.close(resolve));}
    await harness.close();
  }
});
