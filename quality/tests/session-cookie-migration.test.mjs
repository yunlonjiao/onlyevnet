import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';
import {API} from '../../cloud/scripts/worker-fixture.mjs';

function cookiePair(setCookie){
  assert.match(setCookie,/^__Host-onlyevent_session=[^;]+/);
  for(const attribute of ['Path=/','Secure','HttpOnly','SameSite=Strict'])assert.match(setCookie,new RegExp('(?:^|; )'+attribute.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:;|$)'));
  assert.doesNotMatch(setCookie,/Domain=/i);
  return setCookie.split(';')[0];
}

test('SEC-03: cookie-only login/issues authenticate projects, uploads and archive; invalid legacy Bearer falls back to a valid cookie',async()=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='1';
  const reg=await call(env,'/api/account/register',{method:'POST',body:{username:'cookie-full',password:'secret-123'}});
  assert.equal(reg.status,201);assert.equal(reg.data.token,undefined);const cookie=cookiePair(reg.headers.get('set-cookie'));
  const login=await call(env,'/api/account/login',{method:'POST',body:{username:'cookie-full',password:'secret-123'}});
  assert.equal(login.status,200);assert.equal(login.data.token,undefined);const loginCookie=cookiePair(login.headers.get('set-cookie'));
  const created=await call(env,'/api/projects',{method:'POST',headers:{cookie:loginCookie},body:{name:'Cookie project'}});
  assert.equal(created.status,201,JSON.stringify(created.data));const project=created.data.project.id;
  const config=await call(env,'/api/config',{token:undefined,project,headers:{cookie:loginCookie}});
  assert.equal(config.status,200);assert.equal(config.data.config.eventName,'Cookie project');
  const listed=await call(env,'/api/projects',{headers:{cookie:loginCookie}});
  assert.equal(listed.status,200);assert.equal(listed.data.projects.length,1);
  // An invalid old localStorage Bearer must not mask the valid new cookie.
  const fallback=await call(env,'/api/me',{headers:{authorization:'Bearer expired-legacy-token',cookie:loginCookie}});
  assert.equal(fallback.status,200,JSON.stringify(fallback.data));assert.equal(fallback.data.user.username,'cookie-full');
  // Cookie-only session still authorizes multipart upload and project archive.
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1])],'x.gif',{type:'image/gif'}));
  const upload=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{origin:'https://onlyevent-preview.pages.dev',cookie:loginCookie,'x-onlyevent-project':project}}),env);
  assert.equal(upload.status,201);
  assert.equal((await call(env,'/api/projects/'+project+'/archive',{headers:{cookie:loginCookie}})).status,404,'no publish yet, but auth reached the archive handler');
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200,'the registration cookie is an independent valid cookie session');
});

test('SEC-03: legacy Bearer exchanges to a new cookie in two phases and retires only after cookie verification',async()=>{
  const env=createEnv(),legacy=await signUp(env,'exchange-owner');env.COOKIE_SESSION_ONLY='1';
  assert.equal((await call(env,'/api/me',{token:legacy.token})).status,200,'legacy Bearer remains accepted during migration');
  const sessionsBefore=(await env.DB.prepare('SELECT COUNT(*) AS n FROM sessions').first()).n;
  const noBearer=await call(env,'/api/session/exchange',{method:'POST',body:{}});
  assert.equal(noBearer.status,401);assert.equal(noBearer.headers.get('set-cookie'),null);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM sessions').first()).n,sessionsBefore);
  const exchanged=await call(env,'/api/session/exchange',{method:'POST',token:legacy.token,body:{}});
  assert.equal(exchanged.status,200,JSON.stringify(exchanged.data));assert.equal(exchanged.data.token,undefined);
  const cookie=cookiePair(exchanged.headers.get('set-cookie'));
  assert.equal(exchanged.data.expiresAt,legacy.expiresAt,'exchange keeps the original session expiry');
  assert.equal((await call(env,'/api/me',{token:legacy.token})).status,200,'phase one does not revoke the fallback credential yet');
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200,'phase two proves the new cookie works');
  const unauthenticatedRetire=await call(env,'/api/session/retire-legacy',{method:'POST',token:legacy.token,body:{}});
  assert.equal(unauthenticatedRetire.status,401);assert.equal((await call(env,'/api/me',{token:legacy.token})).status,200);
  const retired=await call(env,'/api/session/retire-legacy',{method:'POST',token:legacy.token,headers:{cookie},body:{}});
  assert.equal(retired.status,200);assert.equal(retired.data.revoked,true);
  assert.equal((await call(env,'/api/me',{token:legacy.token})).status,401,'old Bearer is revoked after migration');
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200,'new cookie session survives retirement');
  assert.equal((await call(env,'/api/session/exchange',{method:'POST',body:{},headers:{cookie}})).status,401,'a cookie alone cannot be exchanged');
  // Logout revokes both candidates and expires the cookie.
  const out=await call(env,'/api/logout',{method:'POST',token:legacy.token,headers:{cookie},body:{}});
  assert.equal(out.status,200);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);assert.match(out.headers.get('set-cookie'),/SameSite=Strict/);
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,401);
});

test('SEC-03: logout with two live credentials revokes both the Authorization and cookie sessions',async()=>{
  const env=createEnv(),legacy=await signUp(env,'logout-both-owner');env.COOKIE_SESSION_ONLY='1';
  const exchanged=await call(env,'/api/session/exchange',{method:'POST',token:legacy.token,body:{}});
  assert.equal(exchanged.status,200);const cookie=cookiePair(exchanged.headers.get('set-cookie'));
  assert.equal((await call(env,'/api/me',{token:legacy.token})).status,200);
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200);
  const out=await call(env,'/api/logout',{method:'POST',token:legacy.token,headers:{cookie},body:{}});
  assert.equal(out.status,200);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);
  assert.equal((await call(env,'/api/me',{token:legacy.token})).status,401);
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,401);
});
