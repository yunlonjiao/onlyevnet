import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import {call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import worker from '../../cloud/src/worker.js';
import {csvCell} from '../../admin/csv-safe.js';
import {exportCsv} from '../../admin/signup-export.js';

test('SEC-02: declared HTML/SVG upload is rejected; real raster keeps server-decided type and sandbox CSP',async()=>{
  const env=createEnv(),s=await signUp(env,'upload-owner'),pid=await newProject(env,s.token,'Upload checks');
  for(const [name,type,body] of [['evil.png','text/html','<script>document.cookie</script>'],['evil.gif','image/svg+xml','<svg onload="alert(1)"/>']]){
    const fd=new FormData();fd.append('file',new File([body],name,{type}));
    const r=await worker.fetch(new Request('https://convention-publisher.onlyevents.workers.dev/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+s.token,'x-onlyevent-project':pid}}),env);
    assert.equal(r.status,415);
  }
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1,0,1,0])],'real.gif',{type:'text/html'}));
  const r=await worker.fetch(new Request('https://convention-publisher.onlyevents.workers.dev/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+s.token,'x-onlyevent-project':pid}}),env);
  assert.equal(r.status,201);const data=await r.json(),media=await call(env,data.url,{origin:undefined});
  assert.equal(media.headers.get('content-type'),'image/gif');assert.match(media.headers.get('content-security-policy'),/sandbox/);assert.equal(media.headers.get('x-content-type-options'),'nosniff');
});

test('SEC-01: old /s link redirects to tenant and never emits untrusted HTML on main origin',async()=>{
  const env=createEnv(),s=await signUp(env,'redirect-owner'),pid=await newProject(env,s.token,'Redirect checks');
  const pub=await call(env,'/api/sites',{method:'POST',token:s.token,project:pid,body:{slug:'redirect-site',title:'Redirect',html:'<!doctype html><h1>safe</h1><script>alert(1)</script>'}});assert.equal(pub.status,201);
  const old=await call(env,'/s/redirect-site',{origin:undefined});assert.equal(old.status,301);assert.equal(old.headers.get('location'),'https://redirect-site.onlyevent.cn');assert.doesNotMatch(String(old.data),/script/);
});

test('SEC-04: no default admin; only explicitly configured stable user id is authorized',async()=>{
  const env=createEnv(),adminLike=await signUp(env,'admin'),other=await signUp(env,'normal');
  assert.equal((await call(env,'/api/feedback',{token:adminLike.token})).status,403);
  env.PLATFORM_ADMIN_IDS=other.user.id;
  assert.equal((await call(env,'/api/feedback',{token:other.token})).status,200);
  assert.equal((await call(env,'/api/feedback',{token:adminLike.token})).status,403);
});

test('SEC-03: cookie-only mode returns no bearer token; __Host HttpOnly Strict cookie authenticates',async()=>{
  const env=createEnv();env.COOKIE_SESSION_ONLY='1';
  const reg=await call(env,'/api/account/register',{method:'POST',body:{username:'cookie-owner',password:'secret-123'}});
  assert.equal(reg.status,201);assert.equal(reg.data.token,undefined);
  const set=reg.headers.get('set-cookie')||'';assert.match(set,/^__Host-onlyevent_session=/);assert.match(set,/HttpOnly/);assert.match(set,/SameSite=Strict/);assert.match(set,/Secure/);
  const cookie=set.split(';')[0];
  const me=await call(env,'/api/me',{headers:{cookie}});assert.equal(me.status,200);assert.equal(me.data.user.username,'cookie-owner');
});

test('DATA-01: removed reset endpoint cannot be used by collaborator or owner',async()=>{
  const env=createEnv(),owner=await signUp(env,'reset-owner'),collab=await signUp(env,'reset-collab'),pid=await newProject(env,owner.token,'Reset checks');
  const add=await call(env,'/api/projects/'+pid+'/members',{method:'POST',token:owner.token,body:{username:'reset-collab'}});assert.equal(add.status,200,JSON.stringify(add.data));
  assert.equal((await call(env,'/api/reset',{method:'POST',token:collab.token,project:pid,body:{}})).status,404);
  assert.equal((await call(env,'/api/reset',{method:'POST',token:owner.token,project:pid,body:{}})).status,404);
});

test('LIFE-02: every CSV text cell is formula-safe, including names/answers and minus/@/tab',()=>{
  for(const raw of ['=HYPERLINK("https://evil")','+SUM(1,2)','-2+3','@cmd','\t=1','\r=2','  =1'])assert.match(csvCell(raw),/^"'/);
  assert.equal(csvCell('普通姓名'),'"普通姓名"');
  const form={config:{fields:[{key:'name',label:'姓名'},{key:'note',label:'自定义'}]}};
  const csv=exportCsv(form,[{createdAt:'2026-01-01',status:'approved',waitlisted:false,fields:[],answers:[{fieldId:'name',label:'姓名',value:'=1+1'},{fieldId:'note',label:'自定义',value:'@SUM(A1)'}]}]);
  assert.match(csv,/"'=1\+1"/);assert.match(csv,/"'@SUM\(A1\)"/);
});
