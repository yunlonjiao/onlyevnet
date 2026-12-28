import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';
import {API} from '../../cloud/scripts/worker-fixture.mjs';

function cookiePair(setCookie){
  assert.match(setCookie,/^__Host-onlyevent_session=[^;]+/);
  for(const attribute of ['Path=/','Secure','HttpOnly','SameSite=Strict'])assert.match(setCookie,new RegExp('(?:^|; )'+attribute.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:;|$)'));
  assert.doesNotMatch(setCookie,/Domain=/i);
  return setCookie.split(';')[0];
}

test('SEC-03: HttpOnly Cookie-only sessions authenticate projects, uploads and archives without returning a token',async()=>{
  const env=createEnv();
  const reg=await call(env,'/api/account/register',{method:'POST',body:{username:'cookie-full',password:'secret-123'}});
  assert.equal(reg.status,201);assert.equal(reg.data.token,undefined);const cookie=cookiePair(reg.headers.get('set-cookie'));
  const login=await call(env,'/api/account/login',{method:'POST',body:{username:'cookie-full',password:'secret-123'}});
  assert.equal(login.status,200);assert.equal(login.data.token,undefined);const loginCookie=cookiePair(login.headers.get('set-cookie'));
  const created=await call(env,'/api/projects',{method:'POST',headers:{cookie:loginCookie},body:{name:'Cookie project'}});
  assert.equal(created.status,201,JSON.stringify(created.data));const project=created.data.project.id;
  const config=await call(env,'/api/config',{project,headers:{cookie:loginCookie}});
  assert.equal(config.status,200);assert.equal(config.data.config.eventName,'Cookie project');
  const listed=await call(env,'/api/projects',{headers:{cookie:loginCookie}});
  assert.equal(listed.status,200);assert.equal(listed.data.projects.length,1);
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1])],'x.gif',{type:'image/gif'}));
  const upload=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{origin:'https://onlyevent-preview.pages.dev',cookie:loginCookie,'x-onlyevent-project':project}}),env);
  assert.equal(upload.status,201);
  assert.equal((await call(env,'/api/projects/'+project+'/archive',{headers:{cookie:loginCookie}})).status,404,'authorized request reaches the archive handler');
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200,'independent login sessions remain valid');
});

test('SEC-03: bearer credentials, exchange and retirement compatibility are removed',async()=>{
  const env=createEnv(),owner=await signUp(env,'cookie-only-owner'),cookie=owner.token;
  // Even a real session token cannot authenticate through an Authorization header.
  const raw=cookie.slice(cookie.indexOf('=')+1);
  const withBearer=await call(env,'/api/me',{headers:{authorization:'Bearer '+raw}});
  assert.equal(withBearer.status,401,'Authorization bearer is ignored');
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,200,'the same credential works only as the HttpOnly cookie');
  for(const [method,path] of [['POST','/api/session/exchange'],['POST','/api/session/retire-legacy']]){
    const response=await call(env,path,{method,headers:{cookie,authorization:'Bearer '+raw},body:{}});
    assert.equal(response.status,404,`${path} is removed`);
  }
});

test('SEC-03: logout revokes only the cookie session it received and expires the HttpOnly cookie',async()=>{
  const env=createEnv(),owner=await signUp(env,'logout-cookie-owner'),cookie=owner.token;
  const out=await call(env,'/api/logout',{method:'POST',headers:{cookie,authorization:'Bearer ignored'},body:{}});
  assert.equal(out.status,200);assert.match(out.headers.get('set-cookie'),/Max-Age=0/);assert.match(out.headers.get('set-cookie'),/SameSite=Strict/);
  assert.equal((await call(env,'/api/me',{headers:{cookie}})).status,401);
});
