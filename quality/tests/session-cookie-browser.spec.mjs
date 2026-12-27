import http from 'node:http';
import {once} from 'node:events';
import {test,expect} from './fixtures.mjs';
import {startHarness} from './cookie-harness.mjs';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,newProject} from '../../cloud/scripts/worker-fixture.mjs';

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
  const env=createEnv();env.COOKIE_SESSION_ONLY='1';const harness=await startHarness(env);
  try{
    const protectedRequests=[];
    page.on('request',request=>{if(request.url().includes('/api/projects'))protectedRequests.push(request)});
    await registerQuick(page,harness.url,'真实浏览器主办方');
    const cookie=await sessionCookie(context,harness.url);
    expect(cookie).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict',path:'/',domain:'onlyevent.localhost'});
    expect(cookie.value.length).toBeGreaterThan(30);
    expect(await page.evaluate(()=>document.cookie)).not.toContain('__Host-onlyevent_session');
    const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),SESSION_KEY);
    expect(stored.mode).toBe('cookie');expect(stored).not.toHaveProperty('token');expect(stored.epoch).toBeTruthy();
    expect(stored.username).toBe('真实浏览器主办方');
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

test('SEC-03 real browser: an old localStorage Bearer exchanges to a cookie, retires only after verification and keeps project sync working',async({page,context})=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='0';
  const legacy=await call(env,'/api/account/register',{method:'POST',body:{username:'旧会话主办方',password:'qa-password-01'}});
  expect(legacy.status).toBe(201);env.COOKIE_SESSION_ONLY='1';
  const projectId=await newProject(env,legacy.data.token,'迁移前的云端项目');
  expect(projectId).toMatch(/^prj_/);
  const harness=await startHarness(env);
  try{
    const oldSession={token:legacy.data.token,username:'旧会话主办方',userId:legacy.data.user.id,expiresAt:legacy.data.expiresAt};
    await page.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value))},{key:SESSION_KEY,value:oldSession});
    const requests=[];page.on('request',request=>{if(request.url().startsWith(harness.url+'/api/'))requests.push(request)});
    await page.goto(harness.url+'/admin/');
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect(page.locator('#authCurrentUser')).toHaveText('旧会话主办方');
    await expect(page.locator('#projectGrid .project-card')).toContainText('迁移前的云端项目',{timeout:10000});
    await expect.poll(async()=>Boolean(await sessionCookie(context,harness.url))).toBe(true);
    const cookie=await sessionCookie(context,harness.url);
    expect(cookie).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict',path:'/',domain:'onlyevent.localhost'});
    const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(stored.mode).toBe('cookie');expect(stored).not.toHaveProperty('token');expect(stored.epoch).toBeTruthy();expect(stored.epoch).not.toBe(legacy.data.token);
    expect(await page.evaluate(()=>document.cookie)).not.toContain('__Host-onlyevent_session');
    expect((await call(env,'/api/me',{token:legacy.data.token})).status).toBe(401);
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+cookie.value}})).status).toBe(200);
    await expect.poll(()=>harness.apiRequests.filter(item=>item.path==='/api/session/exchange').length).toBeGreaterThan(0);
    const exchange=harness.apiRequests.find(item=>item.path==='/api/session/exchange');
    const retire=harness.apiRequests.find(item=>item.path==='/api/session/retire-legacy');
    expect(exchange.authorization).toBe('Bearer '+legacy.data.token);
    expect(exchange.cookie).not.toContain('__Host-onlyevent_session=');
    expect(retire.authorization).toBe('Bearer '+legacy.data.token);
    expect(retire.cookie).toContain('__Host-onlyevent_session=');
    const afterMigration=[];page.on('request',request=>{if(request.url().includes('/api/projects')&&request.method()==='GET')afterMigration.push(request)});
    await page.reload();
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect(page.locator('#projectGrid .project-card')).toContainText('迁移前的云端项目',{timeout:10000});
    for(const request of [...requests,...afterMigration].filter(request=>new URL(request.url()).pathname==='/api/projects')){
      const headers=await request.allHeaders();
      expect(headers.authorization).toBeUndefined();
      expect(headers.cookie||'').toContain('__Host-onlyevent_session=');
    }
    expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).epoch,SESSION_KEY)).toBe(stored.epoch);
  }finally{await harness.close()}
});

test('SEC-03 real browser: invalid legacy Bearer does not mask a valid cookie; two invalid credentials return to the login gate',async({page,context})=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='1';const harness=await startHarness(env);
  try{
    await registerQuick(page,harness.url,'双凭证主办方');
    const before=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:SESSION_KEY,value:{token:'expired-legacy-token',username:'双凭证主办方',userId:before.userId}});
    await page.reload();
    await expect(page.locator('#adminShell')).toBeVisible();
    const repaired=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(repaired.mode).toBe('cookie');expect(repaired).not.toHaveProperty('token');expect(repaired.userId).toBe(before.userId);
    expect(await sessionCookie(context,harness.url)).toBeTruthy();

    await context.clearCookies();
    await page.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:SESSION_KEY,value:{token:'expired-legacy-token',username:'双凭证主办方'}});
    await page.reload();
    await expect(page.locator('#authShell')).toBeVisible();
    expect(await page.evaluate(key=>localStorage.getItem(key),SESSION_KEY)).toBeNull();
  }finally{await harness.close()}
});

test('SEC-03 real browser: Strict cookie is not sent cross-site; logout revokes server session and cookie-only login again works',async({page,context})=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='1';const harness=await startHarness(env);
  let other;
  try{
    await registerQuick(page,harness.url,'跨站与会话主办方');
    const before=await sessionCookie(context,harness.url);
    other=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end('<!doctype html><title>other site</title><h1>other site</h1>');});
    other.listen(0,'127.0.0.1');await once(other,'listening');
    const otherUrl=`http://127.0.0.1:${other.address().port}`;
    const cross=await context.newPage();
    await cross.goto(otherUrl);
    const beforeCount=harness.apiRequests.length;
    const status=await cross.evaluate(url=>fetch(url,{credentials:'include'}).then(response=>response.status).catch(()=>0),harness.url+'/api/me');
    expect([0,401]).toContain(status);
    const crossRequest=harness.apiRequests.slice(beforeCount).find(item=>item.path==='/api/me');
    expect(crossRequest).toBeTruthy();
    expect(crossRequest.cookie).not.toContain('__Host-onlyevent_session=');
    expect(crossRequest.cookie).toBe('');
    await cross.close();

    await page.bringToFront();
    await expect(page.locator('#adminShell')).toBeVisible();
    await page.route('**/api/logout',route=>route.abort('failed'));
    await page.locator('#authLogoutBtn').click();
    await expect(page.locator('#authGlobalNotice')).toBeVisible();
    await expect(page.locator('#authGlobalNotice')).toContainText('登录状态可能仍然有效');
    await expect(page.locator('#adminShell')).toBeVisible();
    expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY)).toMatchObject({mode:'cookie'});
    expect(await sessionCookie(context,harness.url)).toBeTruthy();
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+before.value}})).status).toBe(200);
    await page.unroute('**/api/logout');
    await page.locator('#authLogoutBtn').click();
    await expect(page.locator('#authShell')).toBeVisible();
    expect(await sessionCookie(context,harness.url)).toBeUndefined();
    expect(await page.evaluate(key=>localStorage.getItem(key),SESSION_KEY)).toBeNull();
    expect((await call(env,'/api/me',{headers:{cookie:'__Host-onlyevent_session='+before.value}})).status).toBe(401);
    await page.locator('#authLoginAccount').fill('跨站与会话主办方');
    await page.locator('#authLoginPassword').fill('qa-password-01');
    await page.locator('#authLoginForm button[type="submit"]').click();
    await expect(page.locator('#adminShell')).toBeVisible();
    const fresh=await sessionCookie(context,harness.url);
    expect(fresh).toMatchObject({httpOnly:true,secure:true,sameSite:'Strict'});
    expect(fresh.value).not.toBe(before.value);
  }finally{
    if(other){other.closeAllConnections?.();await new Promise(resolve=>other.close(resolve));}
    await harness.close();
  }
});

test('SEC-03 real browser: a failed legacy-session retirement keeps the working old credential and retries before switching to cookie mode',async({page,context})=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='0';
  const legacy=await call(env,'/api/account/register',{method:'POST',body:{username:'撤销失败主办方',password:'qa-password-01'}});
  env.COOKIE_SESSION_ONLY='1';const harness=await startHarness(env);
  try{
    const oldSession={token:legacy.data.token,username:'撤销失败主办方',userId:legacy.data.user.id,expiresAt:legacy.data.expiresAt};
    await page.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value))},{key:SESSION_KEY,value:oldSession});
    const retireAttempts=[];page.on('request',request=>{if(new URL(request.url()).pathname==='/api/session/retire-legacy')retireAttempts.push(request)});
    await page.route('**/api/session/retire-legacy',route=>route.abort('failed'));
    await page.goto(harness.url+'/admin/');
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect(page.locator('#authCurrentUser')).toHaveText('撤销失败主办方');
    await expect.poll(()=>retireAttempts.length).toBeGreaterThan(0);
    const pending=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(pending.mode).not.toBe('cookie');expect(pending.token).toBe(legacy.data.token);
    expect(await sessionCookie(context,harness.url)).toBeTruthy();
    expect((await call(env,'/api/me',{token:legacy.data.token})).status).toBe(200,'old session is still live, so local credential must not be dropped');
    const exchangeCount=harness.apiRequests.filter(item=>item.path==='/api/session/exchange').length;
    expect(exchangeCount).toBe(1);
    // Ordinary authenticated operations keep working through the retained legacy credential.
    expect((await page.evaluate(async()=> (await fetch('/api/me')).json())).user.username).toBe('撤销失败主办方');
    expect(harness.apiRequests.filter(item=>item.path==='/api/session/exchange').length).toBe(1,'cookie is already present; only retirement is retried');

    await page.unroute('**/api/session/retire-legacy');
    await page.reload();
    await expect(page.locator('#authCurrentUser')).toHaveText('撤销失败主办方');
    await expect.poll(async()=>{
      const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),SESSION_KEY);
      return stored?.mode;
    }).toBe('cookie');
    const migrated=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(migrated).not.toHaveProperty('token');
    await expect.poll(()=>harness.apiRequests.filter(item=>item.path==='/api/session/retire-legacy').length).toBeGreaterThan(0);
    expect((await call(env,'/api/me',{token:legacy.data.token})).status).toBe(401,'old session is revoked once retirement succeeds');
  }finally{await page.unroute('**/api/session/retire-legacy').catch(()=>{});await page.unroute('**/api/logout').catch(()=>{});await harness.close()}
});

test('SEC-03 real browser: a failed cookie exchange keeps the working legacy credential and recovers on reload',async({page,context})=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='0';
  const legacy=await call(env,'/api/account/register',{method:'POST',body:{username:'断网迁移主办方',password:'qa-password-01'}});
  env.COOKIE_SESSION_ONLY='1';const harness=await startHarness(env);
  try{
    const oldSession={token:legacy.data.token,username:'断网迁移主办方',userId:legacy.data.user.id,expiresAt:legacy.data.expiresAt};
    await page.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value))},{key:SESSION_KEY,value:oldSession});
    await page.route('**/api/session/exchange',route=>route.abort('failed'));
    await page.goto(harness.url+'/admin/');
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect(page.locator('#authCurrentUser')).toHaveText('断网迁移主办方');
    const kept=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(kept.token).toBe(legacy.data.token);
    expect(await sessionCookie(context,harness.url)).toBeUndefined();
    await expect.poll(()=>harness.apiRequests.some(item=>item.path==='/api/me'&&item.authorization==='Bearer '+legacy.data.token)).toBe(true);

    await page.unroute('**/api/session/exchange');
    await page.reload();
    await expect(page.locator('#adminShell')).toBeVisible();
    await expect.poll(async()=>Boolean(await sessionCookie(context,harness.url))).toBe(true);
    await expect.poll(async()=>{
      const stored=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),SESSION_KEY);
      return stored?.mode;
    }).toBe('cookie');
    const migrated=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),SESSION_KEY);
    expect(migrated.mode).toBe('cookie');expect(migrated).not.toHaveProperty('token');
    expect((await call(env,'/api/me',{token:legacy.data.token})).status).toBe(401);
  }finally{await page.unroute('**/api/session/exchange').catch(()=>{});await harness.close()}
});
