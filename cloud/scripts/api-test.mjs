/* Behavioural test of the publisher Worker: real SQL (node:sqlite standing in for D1),
   an in-memory R2 bucket, and the exact request shapes /studio/publisher.js sends. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {indexPendingMedia} from '../src/media/documents.js';
import {cleanupInactiveSites} from '../src/cleanup.js';
import worker from '../src/worker.js';
import {createEnv} from './fake-env.mjs';

import {API,PAGES,call,signUp,newProject} from './worker-fixture.mjs';

async function putConfigViaApi(env,{token,project,config}) {
  const current=await call(env,'/api/config',{token,project});
  assert.equal(current.status,200,JSON.stringify(current.data));
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{
    config:{...current.data.config,...config},baseVersion:current.data.version
  }});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  return saved.data;
}

test('CORS preflight allows the Pages CMS and rejects unknown origins',async()=>{
  const env=createEnv();
  for(const origin of [PAGES,'https://fix-branch.onlyevent-preview.pages.dev','https://onlyevent.cn','http://127.0.0.1:4173']){
    const r=await call(env,'/api/sites',{method:'OPTIONS',origin});
    assert.equal(r.status,204);
    assert.equal(r.headers.get('access-control-allow-origin'),origin);
    assert.match(r.headers.get('access-control-allow-headers'),/x-onlyevent-project/);
  }
  const evil=await call(env,'/api/sites',{method:'OPTIONS',origin:'https://evil.example'});
  assert.equal(evil.headers.get('access-control-allow-origin'),null);
})
test('CSRF origin check rejects cross-site writes',async()=>{
 const env=createEnv();
 const r=await call(env,'/api/projects',{method:'POST',body:{name:'csrf'},origin:'https://evil.example'});
 assert.equal(r.status,403);
 assert.equal(r.data.code,'FORBIDDEN');
 const ok=await call(env,'/api/projects',{method:'POST',body:{name:'ok'},origin:PAGES});
 assert.notEqual(ok.status,403);
 const same=await call(env,'/api/projects',{method:'POST',body:{name:'same'},origin:API});
 assert.notEqual(same.status,403);
 const referer=await worker.fetch(new Request('https://convention-publisher.onlyevents.workers.dev/api/projects',{method:'POST',headers:{referer:'https://evil.example/page',origin:''},body:JSON.stringify({name:'ref'})}),env);
 assert.equal(referer.status,403);
});

test('unauthenticated publish returns JSON 401 with CORS instead of error 1101',async()=>{
  const r=await call(createEnv(),'/api/sites',{method:'POST',body:{}});
  assert.equal(r.status,401);
  assert.equal(r.data.error,'请先登录');
  assert.equal(r.headers.get('access-control-allow-origin'),PAGES);
});

test('organizer can register, publish, update and take down a visitor site',async()=>{
  const env=createEnv();
  const {token,recoveryCode,user}=await signUp(env);
  assert.ok(token&&recoveryCode);
  assert.equal(user.username,'星尘ONLY执行委员会');
  const projectId=await newProject(env,token);

  const created=await call(env,'/api/sites',{method:'POST',token,project:projectId,body:{html:'<!doctype html><h1>v1</h1>',title:'STARDUST ONLY',slug:'stardust-only',templateId:'03-creator-market'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const site=created.data.site;
  assert.equal(site.slug,'stardust-only');
  assert.equal(site.url,'https://stardust-only.onlyevent.cn');

  let visit=await call(env,'/',{host:'stardust-only.onlyevent.cn'});
  assert.equal(visit.status,200);assert.match(visit.data,/v1/);

  const dup=await call(env,'/api/sites',{method:'POST',token,project:projectId,body:{html:'<p>x</p>',slug:'other-slug'}});
  assert.equal(dup.status,409);

  const updated=await call(env,'/api/sites/'+site.id,{method:'PUT',token,project:projectId,body:{html:'<!doctype html><h1>v2</h1>',title:'STARDUST ONLY',slug:'stardust-only'}});
  assert.equal(updated.status,200);
  visit=await call(env,'/s/stardust-only');
  assert.equal(visit.status,301);
  visit=await call(env,'/',{host:'stardust-only.onlyevent.cn'});
  assert.match(visit.data,/v2/);

  const removed=await call(env,'/api/sites/'+site.id,{method:'DELETE',token,project:projectId});
  assert.equal(removed.status,200);
  visit=await call(env,'/',{host:'stardust-only.onlyevent.cn'});
  assert.equal(visit.status,404);
  assert.equal([...env.SITES.objects.keys()].filter(k=>k.startsWith('sites/')).length,0);
});

test('ask widget is injected into a published site when questions are enabled',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'ask-organizer');
  const projectId=await newProject(env,token,'ASK TEST');
  const created=await call(env,'/api/sites',{method:'POST',token,project:projectId,body:{html:'<!doctype html><html><body><h1>ask</h1></body></html>',title:'ASK TEST',slug:'ask-site'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const on=await call(env,'/api/projects/'+projectId+'/questions',{method:'POST',token,body:{enabled:true}});
  assert.equal(on.status,200,JSON.stringify(on.data));
  const visit=await call(env,'/',{host:'ask-site.onlyevent.cn'});
  assert.equal(visit.status,200);
  assert.match(String(visit.data),/oe-ask-btn/);
});

test('an explicit inaccessible project id never falls back to another project',async()=>{
  const env=createEnv();
  const a=await signUp(env,'fallback-owner');
  const b=await signUp(env,'fallback-other');
  const projectA=await newProject(env,a.token,'A');
  await newProject(env,b.token,'B');
  const r=await call(env,'/api/config',{token:b.token,project:projectA});
  assert.equal(r.status,404,JSON.stringify(r.data));
});

test('deleted projects are inaccessible until restored',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'trash-owner');
  const other=await signUp(env,'trash-other');
  const stranger=await signUp(env,'trash-stranger');
  const projectId=await newProject(env,owner.token,'TRASH');
  assert.equal((await call(env,'/api/projects/'+projectId+'/members',{method:'POST',token:owner.token,body:{username:'trash-other'}})).status,200);
  assert.equal((await call(env,'/api/projects/'+projectId+'/restore',{method:'POST',token:owner.token})).status,404);
  const removed=await call(env,'/api/projects/'+projectId,{method:'DELETE',token:owner.token,project:projectId});
  assert.equal(removed.status,200);
  assert.match(removed.headers.get('set-cookie')||'', /onlyevent_project=;/);
  assert.equal((await call(env,'/api/projects/'+projectId+'/restore',{method:'POST',token:other.token})).status,404);

  const read=await call(env,'/api/config',{token:owner.token,project:projectId});
  assert.equal(read.status,404,JSON.stringify(read.data));
  const write=await call(env,'/api/config',{method:'PUT',token:owner.token,project:projectId,body:{config:{eventName:'不应写入'}}});
  assert.equal(write.status,404,JSON.stringify(write.data));
  for(const path of ['stats','questions','collect','signups','members']){
    const r=await call(env,'/api/projects/'+projectId+'/'+path,{token:owner.token});
    assert.equal(r.status,404,path+' must reject a trashed project');
  }
  const fallback=await call(env,'/api/config',{token:owner.token});
  assert.equal(fallback.status,404,JSON.stringify(fallback.data));
  const memberRead=await call(env,'/api/config',{token:other.token,project:projectId});
  assert.equal(memberRead.status,404,JSON.stringify(memberRead.data));
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'a.gif',{type:'image/gif'}));
  const upload=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+owner.token,'x-onlyevent-project':projectId}}),env);
  assert.equal(upload.status,404,await upload.text());
  const trash=await call(env,'/api/projects/trash',{token:owner.token});
  assert.ok(trash.data.projects.some(p=>p.id===projectId),'trash route must list deleted project');
  const collaboratorTrash=await call(env,'/api/projects/trash',{token:other.token});
  assert.ok(!collaboratorTrash.data.projects.some(p=>p.id===projectId),'collaborator must not see the owner trash');
  const strangerTrash=await call(env,'/api/projects/trash',{token:stranger.token});
  assert.ok(!strangerTrash.data.projects.some(p=>p.id===projectId),'stranger account must not see the trashed project');
  const active=await call(env,'/api/projects',{token:owner.token});
  assert.ok(!active.data.projects.some(p=>p.id===projectId),'active list must exclude deleted project');
  assert.equal((await call(env,'/api/projects/'+projectId+'/duplicate',{method:'POST',token:owner.token})).status,404);

  assert.equal((await call(env,'/api/projects/'+projectId+'/restore',{method:'POST',token:owner.token})).status,200);
  assert.equal((await call(env,'/api/projects/'+projectId+'/restore',{method:'POST',token:owner.token})).status,404);
  const restored=await call(env,'/api/config',{token:owner.token,project:projectId});
  assert.equal(restored.status,200,JSON.stringify(restored.data));
  const memberRestored=await call(env,'/api/config',{token:other.token,project:projectId});
  assert.equal(memberRestored.data.project.shared,true);
  const alias=await call(env,'/api/public/config',{token:other.token,project:projectId});
  assert.deepEqual(alias.data,memberRestored.data);
  assert.equal((await call(env,'/api/config',{token:owner.token,project:projectId})).data.project.shared,false);
  assert.equal(memberRestored.status,200,JSON.stringify(memberRestored.data));
  const collaboratorActive=await call(env,'/api/projects',{token:other.token});
  assert.ok(collaboratorActive.data.projects.some(p=>p.id===projectId),'collaborator must still see the restored shared project');
  assert.equal((await call(env,'/api/projects/'+projectId+'/duplicate',{method:'POST',token:owner.token})).status,201);
});

test('local project id reuse does not revive a trashed project',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'reuse-owner');
  const body={name:'REUSE',template:'blank',localProjectId:'local-reuse'};
  const first=await call(env,'/api/projects',{method:'POST',token:owner.token,body});
  assert.equal(first.status,201,JSON.stringify(first.data));
  const firstId=first.data.project.id;
  assert.equal((await call(env,'/api/projects/'+firstId,{method:'DELETE',token:owner.token})).status,200);
  const second=await call(env,'/api/projects',{method:'POST',token:owner.token,body});
  assert.equal(second.status,201,JSON.stringify(second.data));
  assert.notEqual(second.data.project.id,firstId);
  assert.equal((await call(env,'/api/config',{token:owner.token,project:firstId})).status,404);
  assert.equal((await call(env,'/api/config',{token:owner.token,project:second.data.project.id})).status,200);
});

test('project sync keeps config, reuses an active local id and survives trash restore',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'sync-owner');
  const body={name:'SYNC PROJECT',template:'01-ip-only',localProjectId:'local-sync'};
  const first=await call(env,'/api/projects',{method:'POST',token:owner.token,body});
  assert.equal(first.status,201,JSON.stringify(first.data));
  const id=first.data.project.id;
  const again=await call(env,'/api/projects',{method:'POST',token:owner.token,body});
  assert.equal(again.status,200);
  assert.equal(again.data.reused,true);
  assert.equal(again.data.project.id,id);

  const current=await call(env,'/api/config',{token:owner.token,project:id});
  assert.equal(current.status,200);
  const saved=await call(env,'/api/config',{method:'PUT',token:owner.token,project:id,body:{config:{eventName:'SYNC PROJECT',templateId:'01-ip-only'},baseVersion:current.data.version}});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  assert.equal((await call(env,'/api/config',{token:owner.token,project:id})).data.config.eventName,'SYNC PROJECT');

  assert.equal((await call(env,'/api/projects/'+id,{method:'DELETE',token:owner.token})).status,200);
  const trash=await call(env,'/api/projects?trash=1',{token:owner.token});
  assert.equal(trash.data.projects.some(project=>project.id===id),true);
  assert.equal((await call(env,'/api/projects/'+id+'/restore',{method:'POST',token:owner.token})).status,200);
  const restored=await call(env,'/api/config',{token:owner.token,project:id});
  assert.equal(restored.status,200);
  assert.equal(restored.data.config.eventName,'SYNC PROJECT');
});

test('purge removes the project and site and delays media reclamation',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'purge-owner');
  const projectId=await newProject(env,owner.token,'PURGE');
  const created=await call(env,'/api/sites',{method:'POST',token:owner.token,project:projectId,body:{html:'<!doctype html><h1>purge</h1>',title:'PURGE',slug:'purge-site'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'p.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+owner.token,'x-onlyevent-project':projectId}}),env);
  const upText=await up.text();
  assert.equal(up.status,201,upText);
  const mediaUrl=JSON.parse(upText).url;
  assert.equal((await call(env,'/api/projects/'+projectId,{method:'DELETE',token:owner.token})).status,200);
  assert.equal((await call(env,'/api/projects/'+projectId+'/purge',{method:'DELETE',token:owner.token})).status,200);

  assert.equal((await call(env,'/api/config',{token:owner.token,project:projectId})).status,404);
  assert.equal((await call(env,'/',{host:'purge-site.onlyevent.cn'})).status,404);
  assert.equal((await worker.fetch(new Request(API+mediaUrl),env)).status,200);
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  assert.equal((await worker.fetch(new Request(API+mediaUrl),env)).status,404);
  const trash=await call(env,'/api/projects/trash',{token:owner.token});
  assert.ok(!trash.data.projects.some(p=>p.id===projectId),'purged project still in trash');
});

test('a collaborator sees the owner project publish state',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'collab-owner');
  const member=await signUp(env,'collab-member');
  const projectId=await newProject(env,owner.token,'COLLAB');
  const added=await call(env,'/api/projects/'+projectId+'/members',{method:'POST',token:owner.token,body:{username:'collab-member'}});
  assert.equal(added.status,200,JSON.stringify(added.data));
  const site=await call(env,'/api/sites',{method:'POST',token:owner.token,project:projectId,body:{html:'<p>collab</p>',slug:'collab-site'}});
  assert.equal(site.status,201,JSON.stringify(site.data));
  const config=await call(env,'/api/config',{token:member.token,project:projectId});
  assert.equal(config.status,200,JSON.stringify(config.data));
  assert.ok(config.data.project.publishedAt, 'collaborator publish state should not be empty');
  const fallback=await call(env,'/api/config',{token:member.token});
  assert.equal(fallback.status,200,JSON.stringify(fallback.data));
  assert.equal((await call(env,'/api/projects/'+projectId+'/open',{method:'POST',token:member.token})).status,200);
  const stranger=await signUp(env,'collab-stranger');
  assert.equal((await call(env,'/api/projects/'+projectId+'/open',{method:'POST',token:stranger.token})).status,404);
});

test('project members can leave but only the owner can remove others',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'member-owner');
  const a=await signUp(env,'member-a');
  const b=await signUp(env,'member-b');
  const projectId=await newProject(env,owner.token,'MEMBERS');
  assert.equal((await call(env,'/api/projects/'+projectId+'/members',{method:'POST',token:owner.token,body:{username:'member-a'}})).status,200);
  assert.equal((await call(env,'/api/projects/'+projectId+'/members',{method:'POST',token:owner.token,body:{username:'member-b'}})).status,200);
  const list=await call(env,'/api/projects/'+projectId+'/members',{token:owner.token});
  const memberA=list.data.members.find(m=>m.username==='member-a');
  const memberB=list.data.members.find(m=>m.username==='member-b');
  assert.ok(memberA&&memberB);
  assert.equal((await call(env,'/api/projects/'+projectId+'/members/'+memberB.id,{method:'DELETE',token:a.token})).status,403);
  assert.equal((await call(env,'/api/projects/'+projectId+'/members/'+memberA.id,{method:'DELETE',token:a.token})).status,200);
  assert.equal((await call(env,'/api/projects/'+projectId+'/members/'+memberB.id,{method:'DELETE',token:owner.token})).status,200);
  const left=await call(env,'/api/projects/'+projectId+'/members',{token:b.token});
  assert.equal(left.status,404);
});

test('a site can only be changed through its own project and account',async()=>{
  const env=createEnv();
  const a=await signUp(env,'organizer-a');
  const b=await signUp(env,'organizer-b');
  const projectA=await newProject(env,a.token),projectA2=await newProject(env,a.token,'Second');
  const {data}=await call(env,'/api/sites',{method:'POST',token:a.token,project:projectA,body:{html:'<p>a</p>',slug:'site-a'}});
  const id=data.site.id;
  const wrongProject=await call(env,'/api/sites/'+id,{method:'PUT',token:a.token,project:projectA2,body:{html:'<p>x</p>'}});
  assert.equal(wrongProject.status,404);
  assert.equal(wrongProject.data.code,'SITE_NOT_FOUND');
  assert.equal((await call(env,'/api/sites/'+id,{method:'DELETE',token:b.token,project:projectA})).status,404);
  assert.equal((await call(env,'/api/sites/'+id,{method:'PUT',body:{html:'<p>x</p>'},project:projectA})).status,401);
});

test('recovery code resets the password and old sessions stop working',async()=>{
  const env=createEnv();
  const {token,recoveryCode}=await signUp(env,'stardust');
  const wrong=await call(env,'/api/account/recover',{method:'POST',body:{username:'stardust',recoveryCode:'nope',newPassword:'another-1'}});
  assert.equal(wrong.status,400);
  const ok=await call(env,'/api/account/recover',{method:'POST',body:{username:'stardust',recoveryCode,newPassword:'another-1'}});
  assert.equal(ok.status,200);
  assert.equal((await call(env,'/api/me',{token})).status,401);
  assert.equal((await call(env,'/api/account/login',{method:'POST',body:{username:'STARDUST',password:'another-1'}})).status,200);
});

test('oversized HTML is rejected before it reaches R2',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'big-sites');
  const projectId=await newProject(env,token);
  const r=await call(env,'/api/sites',{method:'POST',token,project:projectId,body:{html:'x'.repeat(25*1024*1024+1),slug:'too-big'}});
  assert.equal(r.status,413);
  assert.equal(env.SITES.objects.size,0);
});

test('login, registration and recovery are rate limited',async()=>{
  const env=createEnv();
  await signUp(env,'brute-target','right-password');
  for(let i=0;i<10;i++)assert.equal((await call(env,'/api/account/login',{method:'POST',body:{username:'brute-target',password:'wrong-'+i}})).status,401);
  const locked=await call(env,'/api/account/login',{method:'POST',body:{username:'brute-target',password:'right-password'}});
  assert.equal(locked.status,429);
  assert.match(locked.data.error,/尝试次数过多/);
  assert.equal(locked.headers.get('access-control-allow-origin'),PAGES);
  for(let i=0;i<4;i++)assert.equal((await call(env,'/api/account/register',{method:'POST',body:{username:'spam-'+i,password:'secret-123'}})).status,201);
  assert.equal((await call(env,'/api/account/register',{method:'POST',body:{username:'spam-x',password:'secret-123'}})).status,429);
  for(let i=0;i<5;i++)await call(env,'/api/account/recover',{method:'POST',body:{username:'brute-target',recoveryCode:'guess-'+i,newPassword:'another-1'}});
  assert.equal((await call(env,'/api/account/recover',{method:'POST',body:{username:'brute-target',recoveryCode:'guess-x',newPassword:'another-1'}})).status,429);
});

test('project config is size-checked and the list reports each project template',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'sync-user');
  const projectId=await newProject(env,token);
  const before=await call(env,'/api/config',{token,project:projectId});
  const saved=await call(env,'/api/config',{method:'PUT',token,project:projectId,body:{baseVersion:before.data.version,config:{eventName:'云端同步',templateId:'04-creator-catalogue'}}});
  assert.equal(saved.status,200);
  assert.ok(saved.data.version&&saved.data.version!==before.data.version,'save must return a new version');
  const again=await call(env,'/api/config',{method:'PUT',token,project:projectId,body:{baseVersion:saved.data.version,config:{eventName:'云端同步',templateId:'04-creator-catalogue'}}});
  assert.equal(again.status,200);
  assert.ok(again.data.version&&again.data.version!==saved.data.version,'every successful save must change the version');
  const list=await call(env,'/api/projects',{token});
  assert.equal(list.data.projects.find(p=>p.id===projectId).templateId,'04-creator-catalogue');
  const back=await call(env,'/api/config',{token,project:projectId});
  assert.equal(back.data.config.eventName,'云端同步');
  const huge=await call(env,'/api/config',{method:'PUT',token,project:projectId,body:{baseVersion:back.data.version,config:{heroImage:'x'.repeat(1900001)}}});
  assert.equal(huge.status,413);
});

test('a stale config write is rejected instead of overwriting a newer version',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'config-conflict-user');
  const projectId=await newProject(env,token);
  const first=await call(env,'/api/config',{token,project:projectId});
  const staleVersion=first.data.version;
  const saved=await call(env,'/api/config',{method:'PUT',token,project:projectId,body:{baseVersion:staleVersion,config:{eventName:'第一个人保存'}}});
  assert.equal(saved.status,200);
  const stale=await call(env,'/api/config',{method:'PUT',token,project:projectId,body:{baseVersion:staleVersion,config:{eventName:'第二个人用旧版本覆盖'}}});
  assert.equal(stale.status,409);
  assert.equal(stale.data.code,'CONFIG_CONFLICT');
  assert.ok(stale.data.version&&stale.data.version!==staleVersion);
  const back=await call(env,'/api/config',{token,project:projectId});
  assert.equal(back.data.config.eventName,'第一个人保存');
});

test('visitor sites get robots.txt, no favicon noise and safe headers; the apex keeps its tools out of search',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'headers-user');
  const projectId=await newProject(env,token);
  await call(env,'/api/sites',{method:'POST',token,project:projectId,body:{html:'<!doctype html><p>hi</p>',slug:'header-site'}});
  const robots=await call(env,'/robots.txt',{host:'header-site.onlyevent.cn'});
  assert.equal(robots.status,200);assert.match(robots.data,/Allow: \//);
  assert.equal((await call(env,'/favicon.ico',{host:'header-site.onlyevent.cn'})).status,204);
  const page=await call(env,'/',{host:'header-site.onlyevent.cn'});
  assert.equal(page.headers.get('x-content-type-options'),'nosniff');
  assert.equal(page.headers.get('referrer-policy'),'strict-origin-when-cross-origin');
  const admin=await call(env,'/admin/',{host:'onlyevent.cn'});
  assert.equal(admin.headers.get('x-frame-options'),'SAMEORIGIN');
  assert.match(admin.headers.get('content-security-policy')||'',/default-src 'self'/);
  assert.match(admin.headers.get('cache-control'),/no-cache/);
  const legacy=await call(env,'/v8/?project=demo',{host:'onlyevent.cn'});
  for(const [path,location] of [
    ['/studio/?project=demo','/?project=demo'],
    ['/v8/index.html?template=02-scrapbook&project=a','/?template=02-scrapbook&project=a'],
    ['/v8/preview.html?project=a','/preview?project=a'],
    ['/v8/render.html?project=a','/studio/render.html?project=a']
  ]){
    const response=await call(env,path,{host:'onlyevent.cn'});
    assert.equal(response.status,302);
    assert.equal(response.headers.get('location'),location);
  }
  assert.equal(legacy.status,302);
  assert.equal(legacy.headers.get('location'),'/?project=demo');
  const editor=await call(env,legacy.headers.get('location'),{host:'onlyevent.cn'});
  assert.equal(editor.status,200);
  assert.equal(editor.headers.get('x-frame-options'),'SAMEORIGIN');
  assert.match(editor.headers.get('content-security-policy')||'',/default-src 'self'/);
});

test('recovery codes are short and forgiving, and old long codes still work',async()=>{
  const env=createEnv();
  const {recoveryCode}=await signUp(env,'short-code');
  assert.match(recoveryCode,/^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
  const typed=recoveryCode.toLowerCase().replace(/-/g,' ');
  const ok=await call(env,'/api/account/recover',{method:'POST',body:{username:'short-code',recoveryCode:typed,newPassword:'another-1'}});
  assert.equal(ok.status,200);

  // A code issued by the previous version: 24 characters, hashed exactly as typed.
  const {token}=await signUp(env,'legacy-code');
  const legacy='Qk3x_9Lm-AbCdEfGhIjKlMnOp';
  const salt=Buffer.from('legacy-salt-0001').toString('base64');
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(legacy),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Buffer.from(salt,'base64'),iterations:100000},key,256);
  const hash=Buffer.from(new Uint8Array(bits)).toString('base64');
  const user=await call(env,'/api/me',{token});
  await env.DB.prepare('UPDATE account_recovery SET code_hash=?,code_salt=? WHERE user_id=?').bind(hash,salt,user.data.user.id).run();
  assert.equal((await call(env,'/api/account/recover',{method:'POST',body:{username:'legacy-code',recoveryCode:legacy,newPassword:'another-1'}})).status,200);
  assert.equal((await call(env,'/api/account/recover',{method:'POST',body:{username:'legacy-code',recoveryCode:legacy.toLowerCase(),newPassword:'another-2'}})).status,400);
});

test('changing the password checks the old one and signs out other devices',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'pw-change');
  const other=await call(env,'/api/account/login',{method:'POST',body:{username:'pw-change',password:'secret-123'}});
  const otherToken=other.data.token;
  const bad=await call(env,'/api/account/password',{method:'POST',token,body:{oldPassword:'wrong-pass',newPassword:'brand-new-1'}});
  assert.equal(bad.status,400);
  const short=await call(env,'/api/account/password',{method:'POST',token,body:{oldPassword:'secret-123',newPassword:'123'}});
  assert.equal(short.status,400);
  const ok=await call(env,'/api/account/password',{method:'POST',token,body:{oldPassword:'secret-123',newPassword:'brand-new-1'}});
  assert.equal(ok.status,200);
  assert.equal((await call(env,'/api/me',{token})).status,200);
  assert.equal((await call(env,'/api/me',{token:otherToken})).status,401);
  assert.equal((await call(env,'/api/account/login',{method:'POST',body:{username:'pw-change',password:'secret-123'}})).status,401);
  assert.equal((await call(env,'/api/account/login',{method:'POST',body:{username:'pw-change',password:'brand-new-1'}})).status,200);
});

test('circle collection: public form, image upload, review queue and isolation',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'collector'),pid=await newProject(env,token,'收集测试展');
  const other=await signUp(env,'someone-else');
  assert.equal((await call(env,'/api/projects/'+pid+'/collect',{token:other.token})).status,404);
  const on=await call(env,'/api/projects/'+pid+'/collect',{method:'POST',token,body:{action:'enable'}});
  assert.equal(on.status,200);const t=on.data.form.token;assert.match(t,/^[a-f0-9]{20}$/);
  assert.equal((await call(env,'/api/collect/'+t)).data.eventName,'收集测试展');
  assert.equal((await call(env,'/api/collect/'+'0'.repeat(20))).status,404);
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'a.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/collect/'+t+'/image',{method:'POST',body:fd}),env);
  assert.equal(up.status,201);const logo=(await up.json()).url;assert.match(logo,/^\/media\/uploads\/collect\/.+\.gif$/);
  const bad=new FormData();bad.append('file',new File(['x'],'a.exe',{type:'application/octet-stream'}));
  assert.equal((await worker.fetch(new Request(API+'/api/collect/'+t+'/image',{method:'POST',body:bad}),env)).status,415);
  assert.equal((await call(env,'/api/collect/'+t,{method:'POST',body:{name:'无联系方式'}})).status,400);
  const sent=await call(env,'/api/collect/'+t,{method:'POST',body:{name:'浮光工房',type:'插画',intro:'介绍',contact:'QQ 123456',logo,products:[{name:'画集',price:'¥45',image:'https://evil.example/x.png'},{name:''}]}});
  assert.equal(sent.status,201);
  const list=await call(env,'/api/projects/'+pid+'/collect',{token});
  assert.equal(list.data.entries.length,1);
  const e=list.data.entries[0];
  assert.equal(e.data.logo,logo);assert.equal(e.data.products.length,1);assert.equal(e.data.products[0].image,'');
  const draft=async()=> (await call(env,'/api/config',{token,project:pid})).data;
  const initial=await draft();
  const config={...initial.config,booths:[{id:'collect-'+e.id,no:'A1'}]};
  const approve=baseVersion=>call(env,'/api/projects/'+pid+'/collect/entries/'+e.id,
    {method:'POST',token,body:{status:'approved',config,baseVersion}});
  assert.equal((await approve('stale')).status,409);
  const status=async()=> (await call(env,'/api/projects/'+pid+'/collect',{token})).data.entries[0].status;
  assert.equal(await status(),'pending');
  const originalBatch=env.DB.batch;
  env.DB.batch=list=>originalBatch([...list,env.DB.prepare('SELECT * FROM simulated_missing_table')]);
  try { assert.equal((await approve(initial.version)).status,500); }
  finally { env.DB.batch=originalBatch; }
  assert.equal(await status(),'pending');
  assert.equal((await draft()).version,initial.version);
  const approved=await approve(initial.version);
  assert.equal(approved.status,200);
  assert.deepEqual((await draft()).config.booths,config.booths);
  assert.equal((await approve(initial.version)).status,409);
  assert.equal((await call(env,'/api/projects/'+pid+'/collect/entries/'+e.id,{method:'POST',token,body:{status:'approved'}})).status,200);
  assert.equal((await call(env,'/api/projects/'+pid+'/collect',{token})).data.entries[0].status,'approved');
  await call(env,'/api/projects/'+pid+'/collect',{method:'POST',token,body:{action:'close'}});
  assert.equal((await call(env,'/api/collect/'+t,{method:'POST',body:{name:'迟到',contact:'x'}})).status,403);
  const reset=await call(env,'/api/projects/'+pid+'/collect',{method:'POST',token,body:{action:'reset'}});
  assert.notEqual(reset.data.form.token,t);assert.equal((await call(env,'/api/collect/'+t)).status,404);
  assert.equal((await call(env,'/api/projects/'+pid+'/collect/entries/'+e.id,{method:'DELETE',token})).status,200);
});

test('visits are counted per day, bots are ignored, and only the owner sees the numbers',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'stats-owner'),pid=await newProject(env,token,'统计测试');
  const none=await call(env,'/api/projects/'+pid+'/stats',{token});
  assert.equal(none.data.published,false);
  const created=await call(env,'/api/sites',{method:'POST',token,project:pid,body:{html:'<!doctype html><h1>hi</h1>',title:'统计测试',slug:'stats-site',templateId:'01-ip-only'}});
  assert.equal(created.status,201);
  const visit=(ua,extra={},path='/')=>worker.fetch(new Request('https://stats-site.onlyevent.cn'+path,{headers:{...(ua?{'user-agent':ua}:{}),...extra}}),env);
  const human='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1';
  let html='';
  for(let i=0;i<3;i++){const res=await visit(human);assert.equal(res.status,200);if(i===0){assert.match(res.headers.get('cache-control'),/s-maxage=15/,'visitor HTML can be cached at the edge');html=await res.text()}}
  assert.match(html,/\/api\/track/,'published site must include the anonymous click tracker');
  assert.match(html,/stats-site/,'tracker must carry the site slug');
  assert.equal((await visit('Googlebot/2.1')).status,200);
  assert.equal((await visit('')).status,200);
  assert.equal((await visit(human,{purpose:'prefetch'})).status,200,'prefetch must not count as a visit');
  assert.equal((await visit(human,{},'/?from=weibo')).status,200);
  const desktop='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36';
  assert.equal((await visit(desktop)).status,200);
  const head=await worker.fetch(new Request('https://stats-site.onlyevent.cn/',{method:'HEAD',headers:{'user-agent':human}}),env);
  assert.equal(head.status,200);
  const click=(body,ua=human)=>worker.fetch(new Request('https://stats-site.onlyevent.cn/api/track',{method:'POST',headers:{'content-type':'application/json','origin':'https://stats-site.onlyevent.cn','user-agent':ua},body:JSON.stringify(body)}),env);
  for(let i=0;i<3;i++)assert.equal((await click({slug:'stats-site',target:'view'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'view',channel:'weibo'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'view'},desktop)).status,200);
  assert.equal((await click({slug:'stats-site',target:'booth',key:'c1',label:'浮光工房'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'booth',key:'c1',label:'浮光工房'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'product',key:'c1:p1',label:'星空画集'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'ticket',key:'ticket',label:'购买门票'})).status,200);
  assert.equal((await click({slug:'stats-site',target:'nope',key:'x',label:'x'})).status,400);
  const s=await call(env,'/api/projects/'+pid+'/stats',{token});
  assert.equal(s.data.published,true);assert.equal(s.data.days.length,30);
  assert.equal(s.data.today,5);assert.equal(s.data.last7,5);assert.equal(s.data.total,5);
  assert.equal(s.data.channels.find(c=>c.channel==='weibo')?.views,1);
  assert.equal(s.data.devices.find(d=>d.device==='mobile')?.views,4);
  assert.equal(s.data.devices.find(d=>d.device==='desktop')?.views,1);
  assert.equal(s.data.devices.find(d=>d.device==='tablet')?.views,0);
  assert.equal(s.data.clicks.booth.find(c=>c.key==='c1')?.views,2);
  assert.equal(s.data.clicks.product.find(c=>c.key==='c1:p1')?.views,1);
  assert.equal(s.data.clicks.ticket[0]?.views,1);
  const siteId=created.data.site.id;
  const day=s.data.days.at(-1).day;
  const insertClick=env.DB.prepare('INSERT INTO site_click_stats(site_id,day,target,key,label,views) VALUES(?,?,?,?,?,?)');
  await env.DB.batch([
    ...Array.from({length:61},(_,i)=>{
      const key='hot-'+String(i).padStart(2,'0');
      return insertClick.bind(siteId,day,'booth',key,key,30);
    }),
    insertClick.bind(siteId,s.data.days[0].day,'product','c1:p1','旧画集名',4),
    insertClick.bind(siteId,day,'product','c2:p2','星空画集',3),
    insertClick.bind(siteId,'2000-01-01','product','c1:p1','统计期外',1000)
  ]);
  const ranked=await call(env,'/api/projects/'+pid+'/stats',{token});
  assert.deepEqual(ranked.data.clicks.ticket,s.data.clicks.ticket);
  assert.deepEqual(ranked.data.clicks.booth.map(row=>row.key),Array.from({length:10},(_,i)=>'hot-0'+i));
  assert.deepEqual(ranked.data.clicks.product,[
    {key:'c1:p1',label:'星空画集',views:5},
    {key:'c2:p2',label:'星空画集',views:3}
  ]);
  const projectPath='/api/projects/'+pid;
  const removed=await call(env,projectPath,{method:'DELETE',token});
  assert.equal(removed.status,200);
  assert.ok(Date.parse(removed.data.deletedAt));
  assert.ok(Date.parse(removed.data.serverTime));
  assert.equal(Date.parse(removed.data.expiresAt)-Date.parse(removed.data.deletedAt),30*86400000);
  const bin=await call(env,'/api/projects?trash=1',{token});
  const entry=bin.data.projects.find(p=>p.id===pid);
  assert.equal(entry.expiresAt,removed.data.expiresAt);
  assert.ok(Date.parse(entry.serverTime)>=Date.parse(removed.data.serverTime));
  const retried=await call(env,projectPath,{method:'DELETE',token});
  assert.equal(retried.data.deletedAt,removed.data.deletedAt);
  assert.equal(retried.data.expiresAt,removed.data.expiresAt);
  assert.equal((await call(env,projectPath+'/restore',{method:'POST',token})).status,200);
  const restored=await call(env,projectPath+'/stats',{token});
  assert.equal(restored.status,200);
  assert.equal(restored.data.published,false);
  assert.equal(restored.data.total,5);
  assert.deepEqual((await call(env,'/api/sites',{token,project:pid})).data.sites,[]);
  const other=await signUp(env,'stats-other');
  assert.equal((await call(env,'/api/projects/'+pid+'/stats',{token:other.token})).status,404);
});

test('visitor sites serve a service worker that keeps the page for offline visits',async()=>{
  const env=createEnv();
  const res=await worker.fetch(new Request('https://any-site.onlyevent.cn/sw.js'),env);
  assert.equal(res.status,200);
  assert.match(res.headers.get('content-type'),/javascript/);
  assert.equal(res.headers.get('service-worker-allowed'),'/');
  const source=await res.text();
  // Run the script against a tiny fake Service Worker environment.
  const store=new Map(),handlers={};let online=true,imageVersion='image-v1';
  const cacheApi={
    async open(){return {async put(k,v){store.set(typeof k==='string'?k:k.url,v)},async match(k){return store.get(typeof k==='string'?k:k.url)},async keys(){return [...store.keys()].map(url=>({url}))},async delete(k){return store.delete(k.url||k)}}},
    async match(k){return store.get(k)},async keys(){return ['oe-visitor-v2']},async delete(){return true},
  };
  const fakeSelf={addEventListener:(type,fn)=>{handlers[type]=fn},skipWaiting(){},clients:{claim(){}}};
  const fetchStub=async req=>{if(!online)throw new Error('offline');const r=new Response(req.destination==='image'?imageVersion:'<h1>site</h1>',{status:200});Object.defineProperty(r,'url',{value:req.url});return r};
  new Function('self','caches','fetch','Response','URL',source)(fakeSelf,cacheApi,fetchStub,Response,URL);
  const run=async(request)=>{let out,pending=[];handlers.fetch({request,respondWith:p=>{out=p},waitUntil:p=>pending.push(p)});const r=out?await out:undefined;await Promise.all(pending);return r};
  const nav={method:'GET',mode:'navigate',url:'https://any-site.onlyevent.cn/?from=qr',destination:'document'};
  assert.equal(await (await run(nav)).text(),'<h1>site</h1>');
  assert.ok(store.has('/'));
  online=false;
  const offline=await run(nav);
  assert.equal(offline.status,200);assert.equal(await offline.text(),'<h1>site</h1>');
  online=true;
  const img={method:'GET',mode:'cors',url:'https://any-site.onlyevent.cn/media/a.webp',destination:'image'};
  assert.equal(await (await run(img)).text(),'image-v1');
  imageVersion='image-v2';
  assert.equal(await (await run(img)).text(),'image-v2');
  online=false;
  assert.equal(await (await run(img)).text(),'image-v2');
  store.clear();
  assert.equal((await run(nav)).status,503);
  assert.equal(await run({method:'POST',mode:'cors',url:'https://any-site.onlyevent.cn/x',destination:''}),undefined);
});

test('media is a public capability URL with safe headers',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'media-owner');
  const pid=await newProject(env,token,'MEDIA');
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'a.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':pid}}),env);
  assert.equal(up.status,201);
  const {url}=await up.json();
  assert.match(url,/^\/media\/uploads\//);
  const media=await worker.fetch(new Request(API+url),env);
  assert.equal(media.status,200);
  assert.equal(media.headers.get('x-content-type-options'),'nosniff');
  assert.match(media.headers.get('cache-control')||'',/immutable/);
  assert.equal((await worker.fetch(new Request(API+'/media/uploads/nobody/nope.gif'),env)).status,404);
});

test('expired sessions are rejected and removed',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'expired-session');
  const past=new Date(Date.now()-60000).toISOString();
  await env.DB.prepare('UPDATE sessions SET expires_at=?').bind(past).run();
  const me=await call(env,'/api/me',{token});
  assert.equal(me.status,401);
  const left=await env.DB.prepare('SELECT COUNT(*) AS n FROM sessions').first();
  assert.equal(Number(left.n),0);
});

test('deleting an account removes its projects, sites and files, and needs the password',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'leaving'),pid=await newProject(env,token,'将被删除');
  const site=await call(env,'/api/sites',{method:'POST',token,project:pid,body:{html:'<!doctype html><h1>bye</h1>',title:'x',slug:'leaving-site',templateId:'01-ip-only'}});
  assert.equal(site.status,201);
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'a.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':pid}}),env);
  assert.equal(up.status,201);const media=(await up.json()).url;
  assert.equal((await worker.fetch(new Request(API+media),env)).status,200);
  assert.equal((await call(env,'/api/account/delete',{method:'POST',token,body:{password:'wrong-one'}})).status,400);
  assert.equal((await worker.fetch(new Request('https://leaving-site.onlyevent.cn/'),env)).status,200);
  assert.equal((await call(env,'/api/account/delete',{method:'POST',token,body:{password:'secret-123'}})).status,200);
  assert.equal((await call(env,'/api/me',{token})).status,401);
  assert.equal((await worker.fetch(new Request('https://leaving-site.onlyevent.cn/'),env)).status,404);
  assert.equal((await worker.fetch(new Request(API+media),env)).status,404);
  assert.equal((await call(env,'/api/account/login',{method:'POST',body:{username:'leaving',password:'secret-123'}})).status,401);
});

test('feedback needs a signed-in organizer, rejects empty text and is removed with the account',async()=>{
  const env=createEnv();
  const anon=await call(env,'/api/feedback',{method:'POST',body:{message:'你好'}});
  assert.equal(anon.status,401);
  const {token}=await signUp(env,'fb-user');
  assert.equal((await call(env,'/api/feedback',{method:'POST',token,body:{message:' '}})).status,400);
  assert.equal((await call(env,'/api/feedback',{method:'POST',token,body:{message:'票务页希望能加一个说明'}})).status,201);
  const row=await env.DB.prepare('SELECT username,message FROM feedback').first();
  assert.deepEqual({...row},{username:'fb-user',message:'票务页希望能加一个说明'});
});

test('staged reveal serves the first version until each stage time passes, never earlier',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'stage-owner'),pid=await newProject(env,token,'分批公开');
  const created=await call(env,'/api/sites',{method:'POST',token,project:pid,body:{html:'<!doctype html><body>首宣</body>',title:'分批公开',slug:'stage-site',templateId:'01-ip-only'}});
  assert.equal(created.status,201);
  const siteId=created.data.site.id;
  const get=()=>worker.fetch(new Request('https://stage-site.onlyevent.cn/',{headers:{'user-agent':'Mozilla/5.0 Mobile'}}),env).then(r=>r.text());
  const past=new Date(Date.now()-3600000).toISOString(),future=new Date(Date.now()+86400000*30).toISOString();
  const put=stages=>call(env,'/api/sites/'+siteId+'/stages',{method:'PUT',token,project:pid,body:{stages}});
  assert.equal((await put([{at:past,html:'<body>二宣</body>'},{at:future,html:'<body>三宣：摊位名单</body>'}])).status,200);
  assert.match(await get(),/二宣/);
  assert.doesNotMatch(await get(),/摊位名单/);
  const keys=[...env.SITES.objects.keys()].filter(k=>k.includes('stage-'));
  assert.equal(keys.length,2);
  assert.equal((await put([{at:'not a date',html:'x'}])).status,400);
  assert.equal((await put([])).status,200);
  assert.match(await get(),/首宣/);
  assert.equal([...env.SITES.objects.keys()].filter(k=>k.includes('stage-')).length,0);
  const other=await signUp(env,'stage-other');
  assert.equal((await call(env,'/api/sites/'+siteId+'/stages',{method:'PUT',token:other.token,body:{stages:[]}})).status,403);
});

test('sign-up forms: organizer builds a form, visitors submit without an account, required fields are enforced',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'signup-owner'),pid=await newProject(env,token,'报名测试');
  const made=await call(env,'/api/projects/'+pid+'/signups',{method:'POST',token,body:{kind:'cos',config:{title:'COS 自由行报名',intro:'欢迎来玩',fields:[{label:'ID',required:true},{label:'角色'},{label:'备注',long:true}]}}});
  assert.equal(made.status,201);
  const form=made.data.form;
  assert.equal(form.config.fields.length,3);
  assert.equal((await call(env,'/api/projects/'+pid+'/signups',{method:'POST',token,body:{kind:'cos',config:{title:'x',fields:[]}}})).status,400);
  const info=await call(env,'/api/signup/'+form.token,{});
  assert.equal(info.data.title,'COS 自由行报名');assert.equal(info.data.fields[0].required,true);
  assert.equal((await call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f2:'某角色'},revision:info.data.revision}})).status,400);
  assert.equal((await call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f1:'小明',f2:'某角色'},revision:info.data.revision}})).status,201);
  const entries=await call(env,'/api/projects/'+pid+'/signups/'+form.id+'/entries',{token});
  assert.equal(entries.data.entries.length,1);
  assert.deepEqual(entries.data.entries[0].answers.map(a=>a.value),['小明','某角色','']);
  const list=await call(env,'/api/projects/'+pid+'/signups',{token});
  assert.equal(list.data.forms[0].pending,1);
  const eid=entries.data.entries[0].id;
  assert.equal((await call(env,'/api/projects/'+pid+'/signups/'+form.id+'/entries/'+eid,{method:'POST',token,body:{status:'approved'}})).status,200);
  assert.equal((await call(env,'/api/projects/'+pid+'/signups/'+form.id,{method:'POST',token,body:{open:false}})).status,200);
  assert.equal((await call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f1:'小红'}}})).status,403);
  const other=await signUp(env,'signup-other');
  assert.equal((await call(env,'/api/projects/'+pid+'/signups',{token:other.token})).status,404);
  assert.equal((await call(env,'/api/projects/'+pid+'/signups/'+form.id,{method:'DELETE',token})).status,200);
  assert.equal((await call(env,'/api/signup/'+form.token,{})).status,404);
});

test('publish commits a version and its timeline together, restores both and trims old files',async()=>{
  const env=createEnv(), {token}=await signUp(env,'timeline-owner');
  const project=await newProject(env,token,'时间表');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const read=()=>call(env,'/',{host:'timeline-demo.onlyevent.cn'}).then(r=>r.data);
  const config=await request('/api/config','GET');
  const version=config.data.version;
  const at='2020-01-01T00:00:00Z';
  const create=await request('/api/sites','POST',{slug:'timeline-demo',html:'base A',version,stages:[{at,html:'stage A'}]});
  assert.equal(create.status,201);
  const site='/api/sites/'+create.data.site.id;
  assert.match(await read(),/stage A/);
  const changed=await request('/api/config','PUT',{config:{eventName:'新草稿'},baseVersion:version});
  assert.equal(changed.status,200);
  assert.equal((await request(site,'PUT',{version,html:'stale',stages:[]})).status,409);
  assert.equal((await request(site,'PUT',{html:'bad',stages:[{at:'invalid',html:'bad'}]})).status,400);
  assert.match(await read(),/stage A/);
  assert.equal((await request(site,'PUT',{html:'base B',stages:[]})).status,200);
  assert.match(await read(),/base B/);
  const history=()=>request(site+'/versions','GET').then(r=>r.data.versions);
  const [first]=await history();
  const result=await request(site+'/rollback/'+first.id,'POST',{});
  assert.equal(result.status,200);
  assert.match(await read(),/stage A/);
  const draft=(await request('/api/config','GET')).data;
  assert.equal(draft.config.eventName,'新草稿');
  assert.equal(draft.version,changed.data.version);
  assert.equal(draft.project.hasUnpublishedChanges,true);
  assert.equal((await request('/api/projects','GET')).data.projects[0].publishState,'changes');
  const [second]=await history();
  assert.equal((await request(site+'/rollback/'+second.id,'POST',{})).status,200);
  assert.match(await read(),/base B/);
  for(let n=0;n<6;n++)assert.equal((await request(site,'PUT',{html:'edition '+n,stages:[]})).status,200);
  assert.equal((await history()).length,5);
  assert.equal(env.SITES.objects.size,6);
  assert.match(await read(),/edition 5/);
  assert.equal((await request(site,'DELETE')).status,200);
  assert.equal(env.SITES.objects.size,0);
});

test('a failed publication batch leaves the previously served page and history intact',async()=>{
  const env=createEnv(), {token}=await signUp(env,'publish-batch');
  const project=await newProject(env,token,'批次');
  const created=await call(env,'/api/sites',{token,project,method:'POST',body:{slug:'batch-demo',html:'before'}});
  const site='/api/sites/'+created.data.site.id;
  const batch=env.DB.batch;
  env.DB.batch=list=>batch([...list,env.DB.prepare('SELECT * FROM simulated_missing_table')]);
  const failed=await call(env,site,{token,project,method:'PUT',body:{html:'after',stages:[]}});
  env.DB.batch=batch;
  assert.equal(failed.status,500);
  assert.match((await call(env,'/',{host:'batch-demo.onlyevent.cn'})).data,/before/);
  assert.deepEqual((await call(env,site+'/versions',{token,project})).data.versions,[]);
});

test('a post-commit history trim failure does not turn a committed publish into an error',async()=>{
  const env=createEnv(), {token}=await signUp(env,'publish-post-commit');
  const project=await newProject(env,token,'提交后维护');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const created=await request('/api/sites','POST',{slug:'post-commit-demo',html:'edition 0'});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  for(let n=1;n<=5;n++)assert.equal((await request(site,'PUT',{html:'edition '+n,stages:[]})).status,200);
  const prepare=env.DB.prepare.bind(env.DB);
  env.DB.prepare=sql=>{
    if(String(sql).includes('LIMIT -1 OFFSET 5'))throw new Error('simulated post-commit history trim failure');
    return prepare(sql);
  };
  let result;
  try { result=await request(site,'PUT',{html:'edition 6 committed',stages:[]}); }
  finally { env.DB.prepare=prepare; }
  assert.equal(result.status,200);
  assert.equal(result.data.ok,true);
  assert.match(await call(env,'/',{host:'post-commit-demo.onlyevent.cn'}).then(r=>r.data),/edition 6 committed/);
});

test('a post-commit cache purge failure does not report a committed publish as failed',async()=>{
  const env=createEnv(), {token}=await signUp(env,'publish-post-commit-cache');
  const project=await newProject(env,token,'提交后缓存');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const created=await request('/api/sites','POST',{slug:'post-commit-cache-demo',html:'before cache failure'});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'caches');
  Object.defineProperty(globalThis,'caches',{configurable:true,writable:true,value:{get default(){throw new Error('simulated post-commit cache purge failure')}}});
  let result;
  try { result=await request(site,'PUT',{html:'after cache failure',stages:[]}); }
  finally {
    if(descriptor)Object.defineProperty(globalThis,'caches',descriptor);else delete globalThis.caches;
  }
  assert.equal(result.status,200);
  assert.equal(result.data.ok,true);
  assert.match(await call(env,'/',{host:'post-commit-cache-demo.onlyevent.cn'}).then(r=>r.data),/after cache failure/);
});

test('a cache.delete rejection is observable and still keeps the committed publish successful',async()=>{
  const env=createEnv(), {token}=await signUp(env,'publish-cache-delete-reject');
  const project=await newProject(env,token,'提交后缓存删除异常');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const created=await request('/api/sites','POST',{slug:'cache-delete-reject-demo',html:'before delete failure'});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'caches');
  const warnings=[];const originalWarn=console.warn;
  console.warn=(...args)=>warnings.push(args.map(String).join(' '));
  Object.defineProperty(globalThis,'caches',{configurable:true,writable:true,value:{default:{delete:async()=>{throw new Error('simulated cache.delete rejection')}}}});
  let result;
  try { result=await request(site,'PUT',{html:'after delete failure',stages:[]}); }
  finally {
    console.warn=originalWarn;
    if(descriptor)Object.defineProperty(globalThis,'caches',descriptor);else delete globalThis.caches;
  }
  assert.equal(result.status,200);
  assert.equal(result.data.ok,true);
  assert.ok(warnings.some(line=>line.includes('cache purge failed after commit')&&line.includes('simulated cache.delete rejection')),'publish warning must preserve the cache.delete rejection');
  assert.match(await call(env,'/',{host:'cache-delete-reject-demo.onlyevent.cn'}).then(r=>r.data),/after delete failure/);
});

test('concurrent imports share one project per local id and organizer',async()=>{
  const env=createEnv(), {token}=await signUp(env,'local-import');
  const create=()=>call(env,'/api/projects',{method:'POST',token,body:{name:'Import',localProjectId:'same'}});
  const results=await Promise.all([create(),create()]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,201]);
  assert.equal(results[0].data.project.id,results[1].data.project.id);
  assert.equal((await call(env,'/api/projects',{token})).data.projects.length,1);
  assert.notEqual(await newProject(env,token),await newProject(env,token));
});

test('cleanup skips a site visited after candidate selection',async()=>{
  const env=createEnv(), {token}=await signUp(env,'cleanup-race');
  const project=await newProject(env,token);
  const site=await call(env,'/api/sites',{token,project,method:'POST',body:{slug:'cleanup-demo',html:'keep me'}});
  assert.equal(site.status,201);
  const prepare=env.DB.prepare.bind(env.DB);
  const age=()=>prepare("UPDATE sites SET last_viewed_at='2001-01-01'").run();
  await age();
  env.DB.prepare=sql=>{
    const statement=prepare(sql);
    if(!sql.startsWith("UPDATE sites SET status='inactive'"))return statement;
    return {bind(...args){return {async first(){
      await prepare('UPDATE sites SET last_viewed_at=?').bind(new Date().toISOString()).run();
      return statement.bind(...args).first();
    }}}};
  };
  assert.equal(await cleanupInactiveSites(env),0);
  env.DB.prepare=prepare;
  assert.match((await call(env,'/',{host:'cleanup-demo.onlyevent.cn'})).data,/keep me/);
  await age();
  assert.equal(await cleanupInactiveSites(env),1);
  assert.equal(env.SITES.objects.size,0);
});

test('draft saves retain the current publication URL across rename and unpublish',async()=>{
  const env=createEnv(), {token}=await signUp(env,'address-draft');
  const project=await newProject(env,token);
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const draft=(await request('/api/config')).data;
  const created=await request('/api/sites','POST',{slug:'before-address',html:'published'});
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await request(site,'PUT',{slug:'after-address'})).status,200);
  const edited=await request('/api/config','PUT',{
    config:{...draft.config,eventDate:'2030-05-01',visitorSiteUrl:created.data.site.url},
    baseVersion:draft.version
  });
  assert.equal(edited.status,200);
  assert.match(edited.data.config.visitorSiteUrl,/after-address/);
  assert.equal((await request(site,'DELETE')).status,200);
  const after=await request('/api/config','PUT',{config:edited.data.config,baseVersion:edited.data.version});
  assert.equal(after.status,200);
  const current=(await request('/api/config')).data.config;
  assert.equal(current.eventDate,'2030-05-01');
  assert.equal(current.visitorSiteUrl,'');
});

test('two submissions compete for one remaining signup slot',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'capacity-owner'),pid=await newProject(env,token,'Capacity');
  const made=await call(env,'/api/projects/'+pid+'/signups',{method:'POST',token,
    body:{kind:'cos',config:{title:'Capacity',fields:[{label:'ID',required:true}]}}});
  const form=made.data.form;
  const revision=(await call(env,'/api/signup/'+form.token)).data.revision;
  await env.DB.prepare(`INSERT INTO signup_entries(id,form_id,data_json,created_at)
    WITH RECURSIVE rows(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM rows WHERE n<499)
    SELECT 'existing-'||n,?,'{}','2026-01-01' FROM rows`).bind(form.id).run();
  const submit=()=>call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f1:'last'},revision}});
  const results=await Promise.all([submit(),submit()]);
  assert.deepEqual(results.map(r=>r.status).sort(),[201,429]);
  const path='/api/projects/'+pid+'/signups';
  const summary=async()=> (await call(env,path,{token})).data.forms[0];
  assert.equal((await summary()).capacity,500);
  assert.equal((await summary()).total,500);
  const manage=(suffix,method,body)=>call(env,path+'/'+form.id+suffix,{token,method,body});
  const entry='/entries/existing-1';
  assert.equal((await manage(entry,'POST',{status:'rejected'})).status,200);
  assert.equal((await summary()).pending,499);
  assert.equal((await submit()).status,429);
  await manage('','POST',{open:false});
  assert.equal((await submit()).status,403);
  await manage('','POST',{open:true});
  assert.equal((await submit()).status,429);
  assert.equal((await manage(entry,'DELETE')).status,200);
  assert.equal((await summary()).total,499);
  assert.equal((await submit()).status,201);
  assert.equal((await summary()).total,500);
});

test('visitor widgets stream across every byte boundary, including UTF-8 and incomplete tags',async()=>{
  const {insertWidgets}=await import('../src/sites/page.js');
  for(const html of ['活动🎈</body>后</body>', '正文</bod', '', '<<</body>', '<p>正文</p>']){
    const bytes=new TextEncoder().encode(html);
    const expected=html.includes('</body>')?html.replace('</body>','组件</body>'):html+'组件';
    for(let split=0;split<=bytes.length;split++){
      const source=new ReadableStream({start(c){
        c.enqueue(bytes.slice(0,split));c.enqueue(bytes.slice(split));c.close();
      }});
      assert.equal(await new Response(insertWidgets(source,'组件')).text(),expected);
    }
  }
});

test('visitor page sends the first bytes before EOF and forwards cancellation to storage',async()=>{
  let cancelled;
  const {insertWidgets}=await import('../src/sites/page.js');
  const source=new ReadableStream({
    start(c){c.enqueue(new TextEncoder().encode('首页</bo'));},
    cancel(reason){cancelled=reason;}
  });
  const reader=insertWidgets(source,'组件').getReader();
  assert.equal(new TextDecoder().decode((await reader.read()).value),'首页');
  await reader.cancel('left');
  assert.equal(cancelled,'left');
});

test('submission writes apply each existing limit independently by project',async()=>{
  const {insertCollection,insertQuestion,insertSignupForm}=await import('../src/forms/submissions.js');
  const env=createEnv(), {token}=await signUp(env,'project-capacity');
  const a=await newProject(env,token,'One'), b=await newProject(env,token,'Two');
  for(const insert of [
    pid=>insertCollection(env.DB,pid,{},1),
    pid=>insertQuestion(env.DB,pid,'question',1),
    pid=>insertSignupForm(env.DB,pid,'cos',{},1)
  ]){
    assert.ok((await insert(a)).id);
    assert.equal(await insert(a),null);
    assert.ok((await insert(b)).id);
  }
});

for (const purge of [false,true]) {
  test((purge?'purge':'unpublish')+' releases files only after the database commit',async()=>{
    const env=createEnv(), {token}=await signUp(env,'files-owner');
    const project=await newProject(env,token,'Assets');
    const request=(path,method,body)=>call(env,path,{token,project,method,body});
    const at='2020-01-01T00:00:00Z';
    const created=await request('/api/sites','POST',{slug:'files-demo',html:'A',stages:[{at,html:'old'}]});
    const site='/api/sites/'+created.data.site.id;
    assert.equal((await request(site,'PUT',{html:'B',stages:[{at,html:'live-stage'}]})).status,200);
    const media='uploads/'+project+'/logo.png';
    await env.SITES.put(media,'image');
    await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)')
      .bind(project,media,at).run();
    const path='/api/projects/'+project;
    if(purge) assert.equal((await request(path,'DELETE')).status,200);
    const remove=()=>request(purge?path+'/purge':site,'DELETE');
    const before=[...env.SITES.objects.keys()].sort();
    assert.equal(before.length,5);
    const batch=env.DB.batch;
    env.DB.batch=list=>batch([...list,env.DB.prepare('SELECT * FROM simulated_missing_table')]);
    try {assert.equal((await remove()).status,500);}
    finally {env.DB.batch=batch;}
    assert.deepEqual([...env.SITES.objects.keys()].sort(),before);
    const visitor=await call(env,'/',{host:'files-demo.onlyevent.cn'});
    if(purge)assert.equal(visitor.status,404);
    else assert.match(visitor.data,/live-stage/);
    assert.equal((await remove()).status,200);
    assert.deepEqual([...env.SITES.objects.keys()],[media]);
  });
}

test('an intervening publish archives the matching base page and stage from the same transaction', async()=>{
  const env=createEnv(), {token}=await signUp(env,'archive-owner');
  const project=await newProject(env,token,'History');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const page=name=>({html:'base '+name,stages:[{at:'2020-01-01T00:00:00Z',html:'stage '+name}]});
  const created=await request('/api/sites','POST',{slug:'archive-demo',...page('A')});
  const site='/api/sites/'+created.data.site.id;
  const batch=env.DB.batch;
  env.DB.batch=async list=>{
    env.DB.batch=batch;
    assert.equal((await request(site,'PUT',page('B'))).status,200);
    return batch(list);
  };
  assert.equal((await request(site,'PUT',page('C'))).status,200);
  const {results}=await env.DB.prepare(`SELECT v.id,v.object_key AS page,s.object_key AS stage
    FROM site_versions v JOIN site_version_stages s ON s.version_id=v.id ORDER BY v.rowid`).all();
  assert.equal(results.length,2);
  const history=await request(site+'/versions','GET');
  assert.equal(history.data.versions[0].id,results[1].id);
  for(const [i,name] of ['A','B'].entries()){
    assert.equal(await (await env.SITES.get(results[i].page)).text(),'base '+name);
    assert.equal(await (await env.SITES.get(results[i].stage)).text(),'stage '+name);
  }
});

test('a title-only edit cannot restore an earlier page during a concurrent publication',async()=>{
  const env=createEnv(), {token}=await signUp(env,'metadata-owner');
  const project=await newProject(env,token,'Metadata');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const created=await request('/api/sites','POST',{slug:'metadata-demo',html:'old'});
  const site='/api/sites/'+created.data.site.id;
  const batch=env.DB.batch;
  env.DB.batch=async list=>{
    env.DB.batch=batch;
    assert.equal((await request(site,'PUT',{html:'new published content'})).status,200);
    return batch(list);
  };
  const edit=await request(site,'PUT',{title:'Updated'});
  assert.equal(edit.status,200);
  assert.equal(edit.data.site.size_bytes,'new published content'.length);
  assert.match((await call(env,'/',{host:'metadata-demo.onlyevent.cn'})).data,/new published content/);
});

test('purging an unpublished project preserves media used by a second project',async()=>{
  const env=createEnv(), {token}=await signUp(env,'media-owner');
  const a=await newProject(env,token,'A'), b=await newProject(env,token,'B');
  const key='uploads/'+a+'/shared.png';
  await env.SITES.put(key,'shared');
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(a,key,'2026-01-01').run();
  await env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?').bind(JSON.stringify({logo:'/media/'+key}),b).run();
  for (const project of [a,b]) {
    const path='/api/projects/'+project;
    assert.equal((await call(env,path,{method:'DELETE',token})).status,200);
    assert.equal((await call(env,path+'/purge',{method:'DELETE',token})).status,200);
    assert.equal(env.SITES.objects.has(key),true);
    const row=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first();
    assert.equal(!!row.unreferenced_at,project===b);
  }
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key));
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(key),false);
});

test('publish and rename preserve committed addresses, titles, aliases and snapshot URLs',async()=>{
  const env=createEnv(), {token}=await signUp(env,'rename-owner');
  const project=await newProject(env,token,'Addresses');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const created=await request('/api/sites','POST',{slug:'address-a',title:'A',html:'first'});
  const site='/api/sites/'+created.data.site.id;
  const update=body=>request(site,'PUT',body);
  const interleave=body=>{
    const batch=env.DB.batch;
    env.DB.batch=async list=>{
      env.DB.batch=batch;
      assert.equal((await update(body)).status,200);
      return batch(list);
    };
  };
  interleave({slug:'address-b',title:'B'});
  const published=await update({html:'second',slug:'address-a',title:'A'});
  assert.equal(published.data.site.slug,'address-b');
  assert.equal(published.data.site.title,'B');
  assert.equal(published.data.site.url,'https://address-b.onlyevent.cn');
  const draft=await request('/api/config','GET');
  assert.equal(draft.data.config.visitorSiteUrl,published.data.site.url);
  const snapshot=await env.DB.prepare('SELECT published_config_json FROM project_state WHERE project_id=?').bind(project).first();
  assert.equal(JSON.parse(snapshot.published_config_json).visitorSiteUrl,published.data.site.url);
  interleave({slug:'address-c'});
  assert.equal((await update({slug:'address-d'})).data.site.slug,'address-d');
  for(const previous of ['address-a','address-b','address-c']){
    const redirect=await worker.fetch(new Request('https://'+previous+'.onlyevent.cn/'),env);
    assert.equal(redirect.status,301);
    assert.equal(redirect.headers.get('location').replace(/\/$/,''),'https://address-d.onlyevent.cn');
  }
  assert.match((await call(env,'/',{host:'address-d.onlyevent.cn'})).data,/second/);
});

test('repeating a committed draft after a lost response returns its version without a second write',async()=>{
  const env=createEnv(), {token}=await signUp(env,'lost-response');
  const project=await newProject(env,token,'Retry');
  const read=async()=> (await call(env,'/api/config',{token,project})).data;
  const baseVersion=(await read()).version;
  const submit=(name,version=baseVersion)=>call(env,'/api/config',{token,project,method:'PUT',
    body:{baseVersion:version,config:{eventName:name,templateId:'01-ip-only',visitorSiteUrl:'old'}}});
  const initial=await submit('Imported');
  const repeated=await submit('Imported');
  assert.equal(repeated.status,200);
  assert.deepEqual(repeated.data,initial.data);
  assert.equal((await read()).version,initial.data.version);
  assert.equal((await submit('Newer',initial.data.version)).status,200);
  assert.equal((await submit('Imported')).status,409);
  assert.equal((await read()).config.eventName,'Newer');
});

test('admission slots are independent of submission capacity',async()=>{
  const env=createEnv(),{token}=await signUp(env,'admission-owner');
  const path='/api/projects/'+await newProject(env,token,'Admissions')+'/signups';
  const post=(url,body)=>call(env,url,{token,method:'POST',body});
  const config={fields:[{label:'Name'}],admissionLimit:1};
  const form=(await post(path,{config})).data.form;
  const manage=path+'/'+form.id,publicUrl='/api/signup/'+form.token;
  const submit=async()=>{
    const info=await call(env,publicUrl);
    return call(env,publicUrl,{method:'POST',body:{values:{f1:'A'},revision:info.data.revision}});
  };
  const entries=async()=> (await call(env,manage+'/entries',{token})).data.entries;
  const change=(id,status)=>post(manage+'/entries/'+id,{status});
  assert.equal((await post(manage,{config:{admissionLimit:0}})).status,400);
  await submit();
  await submit();
  const results=await Promise.all((await entries()).map(e=>change(e.id,'approved')));
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  const winner=(await entries()).find(e=>e.status==='approved');
  assert.equal((await change(winner.id,'approved')).status,200);
  assert.equal((await call(env,publicUrl)).data.admissionFull,true);
  assert.equal((await submit()).status,409);
  await post(manage,{config:{allowWaitlist:true}});
  assert.equal((await submit()).data.waitlisted,true);
  assert.equal((await entries()).filter(e=>e.status==='pending').length,2);
  await change(winner.id,'cancelled');
  assert.equal((await submit()).data.waitlisted,false);
  const summary=(await call(env,path,{token})).data.forms[0];
  assert.deepEqual([summary.total,summary.pending,summary.approved],[4,3,0]);
  await post(manage,{config:{admissionLimit:null}});
  for(const e of await entries())await change(e.id,'approved');
  assert.equal((await post(manage,{config:{admissionLimit:2}})).status,409);
});

test('restoring a live project keeps its site offline until explicit publication',async()=>{
  const env=createEnv(),{token}=await signUp(env,'restore-site-owner');
  const project=await newProject(env,token,'Restore');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const publish=()=>request('/api/sites','POST',{slug:'restore-live',title:'Restore',html:'<h1>online</h1>'});
  const visit=()=>call(env,'/',{host:'restore-live.onlyevent.cn'});
  await publish();
  assert.equal((await visit()).status,200);
  const draft=(await request('/api/config')).data;
  const save=await request('/api/config','PUT',{baseVersion:draft.version,config:{...draft.config,eventName:'draft-only',templateId:'02-scrapbook'}});
  assert.equal(save.status,200);
  const live=await visit();
  assert.match(live.data,/online/);
  assert.doesNotMatch(live.data,/draft-only/);
  assert.equal((await request('/api/config')).data.project.hasUnpublishedChanges,true);
  await request('/api/projects/'+project,'DELETE');
  assert.equal((await visit()).status,404);
  await request('/api/projects/'+project+'/restore','POST');
  assert.equal((await visit()).status,404);
  assert.deepEqual((await request('/api/sites')).data.sites,[]);
  assert.equal((await request('/api/config')).data.project.publishedAt,null);
  await publish();
  assert.equal((await visit()).status,200);
});

test('draft image reuse restarts the release period and trash expires after 30 days',async()=>{
  const env=createEnv(),{token}=await signUp(env,'reference-owner');
  const project=await newProject(env,token,'Images');
  const key='uploads/'+project+'/a.png';
  await env.SITES.put(key,'image');
  await env.DB.prepare('INSERT INTO project_media VALUES(?,?,?)').bind(project,key,'2026-01-01').run();
  const update=logo=>putConfigViaApi(env,{token,project,config:{logo}});
  await update('/media/'+key);
  await update('');
  await cleanupInactiveSites(env);
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await update('/media/'+key);
  await update('');
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key));
  assert.ok((await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first()).unreferenced_at);
  const path='/api/projects/'+project;
  await call(env,path,{token,method:'DELETE'});
  await env.DB.prepare("UPDATE project_state SET deleted_at='2000-01-01' WHERE project_id=?").bind(project).run();
  assert.equal((await call(env,path+'/restore',{token,method:'POST'})).status,404);
});

test('trash then restore keeps a referenced draft image before any later purge',async()=>{
  const env=createEnv(),{token}=await signUp(env,'restore-media-owner'),project=await newProject(env,token,'Restore media');
  const key='uploads/'+project+'/restore.png';
  await env.SITES.put(key,'image');
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2026-01-01').run();
  await putConfigViaApi(env,{token,project,config:{logo:'/media/'+key}});
  const path='/api/projects/'+project;
  const request=(url,method='GET')=>call(env,url,{method,token,project});
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key));
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(key).first());
  assert.equal((await request(path,'DELETE')).status,200);
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key),'trashed project media stays during retention');
  assert.equal((await request(path+'/restore','POST')).status,200);
  await cleanupInactiveSites(env);
  const release=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.equal(release?.unreferenced_at??null,null,'restored live reference clears release');
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(key).first());
  assert.ok(env.SITES.objects.has(key));
});

test('publishing cannot revive a project moved to the recycle bin mid-flight',async()=>{
  const env=createEnv(),{token}=await signUp(env,'publish-trash-race');
  const project=await newProject(env,token,'Publish race');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const stage={at:'2020-01-01T00:00:00Z',html:'old stage'};
  const created=await request('/api/sites','POST',{slug:'race-demo',html:'first',stages:[stage]});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  const before=[...env.SITES.objects.keys()].sort();
  const batch=env.DB.batch;
  let once=true;
  env.DB.batch=async list=>{
    if(once){once=false;env.DB.batch=batch;
      assert.equal((await request('/api/projects/'+project,'DELETE')).status,200);
    }
    return batch(list);
  };
  let updated;
  try{updated=await request(site,'PUT',{html:'second',stages:[{at:stage.at,html:'new stage'}]});}
  finally{env.DB.batch=batch;}
  assert.equal(updated.status,409);
  assert.equal(updated.data.code,'PROJECT_STATE_CHANGED');
  assert.equal((await call(env,'/',{host:'race-demo.onlyevent.cn'})).status,404);
  const state=await env.DB.prepare('SELECT ps.deleted_at,ps.published_at,ps.published_config_json,s.status '+
    'FROM project_state ps JOIN project_sites pj ON pj.project_id=ps.project_id '+
    'JOIN sites s ON s.id=pj.site_id WHERE ps.project_id=?').bind(project).first();
  assert.ok(state.deleted_at);
  assert.equal(state.published_at,null);
  assert.equal(state.published_config_json,null);
  assert.equal(state.status,'paused');
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM site_versions WHERE site_id=?').bind(created.data.site.id).first()).n,0);
  assert.deepEqual([...env.SITES.objects.keys()].sort(),before,'rejected publish uploads are released');

  assert.equal((await request('/api/projects/'+project+'/restore','POST')).status,200);
  assert.equal((await call(env,'/',{host:'race-demo.onlyevent.cn'})).status,404);
  assert.equal((await request(site,'PUT',{html:'after restore'})).status,200);
  assert.match((await call(env,'/',{host:'race-demo.onlyevent.cn'})).data,/after restore/);
});

test('a failed publish releases the page and stages uploaded for that attempt',async()=>{
  const env=createEnv(),{token}=await signUp(env,'publish-upload-release');
  const project=await newProject(env,token,'Release uploads');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const created=await request('/api/sites','POST',{slug:'release-upload',html:'first',
    stages:[{at:'2020-01-01T00:00:00Z',html:'stage one'}]});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  const before=[...env.SITES.objects.keys()].sort();
  assert.equal(before.length,2);
  const batch=env.DB.batch;
  env.DB.batch=list=>batch([...list,env.DB.prepare('SELECT * FROM simulated_missing_table')]);
  let failed;
  try{await request(site,'PUT',{html:'second',stages:[{at:'2020-01-01T00:00:00Z',html:'stage two'}]});}
  finally{env.DB.batch=batch;}
  assert.equal((await request(site+'/versions','GET')).data.versions.length,0);
  assert.deepEqual([...env.SITES.objects.keys()].sort(),before);
  assert.match((await call(env,'/',{host:'release-upload.onlyevent.cn'})).data,/stage one/);
});

test('a media object referenced again while its storage delete runs is restored',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-delete-race');
  const project=await newProject(env,token,'Media race');
  const key='uploads/'+project+'/cover.png';
  await env.SITES.put(key,'cover');
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2026-01-01').run();
  const setLogo=url=>putConfigViaApi(env,{token,project,config:{logo:url}});
  await setLogo('/media/'+key);
  await setLogo('');
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  let once=true;
  const remove=env.SITES.delete;
  env.SITES.delete=async name=>{
    if(once&&name===key){once=false;await setLogo('/media/'+key);}
    return remove(name);
  };
  try{await cleanupInactiveSites(env);}
  finally{env.SITES.delete=remove;}
  assert.ok(env.SITES.objects.has(key),'the object is restored after the draft takes its reference back');
  assert.equal(await (await env.SITES.get(key)).text(),'cover');
  let row=await env.DB.prepare('SELECT unreferenced_at,deleting_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.equal(row.unreferenced_at,null);
  assert.equal(row.deleting_at,null);
  assert.equal([...env.SITES.objects.keys()].filter(name=>name.startsWith('recycle/')).length,0);
  await setLogo('');
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(key),false);
  row=await env.DB.prepare('SELECT object_key FROM media_release WHERE object_key=?').bind(key).first();
  assert.equal(row,null);
});

test('deleting a site releases draft media that was kept only for its archive',async()=>{
  const env=createEnv(),{token}=await signUp(env,'site-delete-media');
  const project=await newProject(env,token,'Site media');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const created=await request('/api/sites','POST',{slug:'site-media-demo',html:'online'});
  const site='/api/sites/'+created.data.site.id;
  const key='uploads/'+project+'/draft-only.png';
  await env.SITES.put(key,'image');
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2026-01-01').run();
  const setLogo=url=>putConfigViaApi(env,{token,project,config:{eventName:'Site media',logo:url}});
  await setLogo('/media/'+key);
  await setLogo('');
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM media_release WHERE object_key=?').bind(key).first()).n,0,'bound site keeps the registration');
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,key).first());
  assert.equal((await request(site,'DELETE')).status,200);
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,key).first(),null);
  const release=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.ok(release&&release.unreferenced_at);
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(key),false);
});

test('moving a project to the recycle bin closes its public questions',async()=>{
  const env=createEnv(),{token}=await signUp(env,'ask-trash-owner');
  const project=await newProject(env,token,'Ask trash');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const slug='ask-trash-demo';
  assert.equal((await request('/api/sites','POST',{slug,html:'ask page'})).status,201);
  assert.equal((await request('/api/projects/'+project+'/questions','POST',{enabled:true})).status,200);
  assert.equal((await call(env,'/api/ask/'+slug)).data.enabled,true);
  assert.equal((await request('/api/projects/'+project,'DELETE')).status,200);
  assert.equal((await call(env,'/api/ask/'+slug)).data.enabled,false);
  assert.equal((await call(env,'/api/ask/'+slug,{method:'POST',body:{text:'still accepting?'}})).status,404);
  assert.equal((await request('/api/projects/'+project+'/restore','POST')).status,200);
  assert.equal((await call(env,'/api/ask/'+slug)).data.enabled,true,'restoring the project keeps its question setting');
});

test('sign-up field ids survive edits and a stale page cannot submit into new questions',async()=>{
  const env=createEnv(),{token}=await signUp(env,'signup-version-owner');
  const pid=await newProject(env,token,'Versioned signup');
  const base='/api/projects/'+pid+'/signups';
  const created=await call(env,base,{method:'POST',token,body:{kind:'custom',
    config:{title:'报名',fields:[{label:'姓名',required:true},{label:'角色'},{label:'联系方式'}]}}});
  assert.equal(created.status,201);
  const form=created.data.form;
  assert.deepEqual(form.config.fields.map(f=>f.key),['f1','f2','f3']);
  assert.equal(form.revision,0);
  const publicUrl='/api/signup/'+form.token;
  assert.equal((await call(env,publicUrl)).data.revision,0);
  assert.equal((await call(env,publicUrl,{method:'POST',body:{revision:0,values:{f1:'小明',f2:'兔子',f3:'wx'}}})).status,201);

  const edited=await call(env,base+'/'+form.id,{method:'POST',token,body:{config:{...form.config,fields:[
    {key:'f2',label:'角色'},{key:'f3',label:'联系方式'},{label:'作品链接'}
  ]}}});
  assert.equal(edited.status,200);
  const next=edited.data.form;
  assert.deepEqual(next.config.fields.slice(0,2).map(f=>f.key),['f2','f3']);
  const newKey=next.config.fields[2].key;
  assert.ok(!['f1','f2','f3'].includes(newKey),'a new question gets a new permanent id');
  assert.equal(next.revision,1);

  const stale=await call(env,publicUrl,{method:'POST',body:{revision:0,values:{f2:'兔子',f3:'wx',[newKey]:'link'}}});
  assert.equal(stale.status,409);
  assert.equal(stale.data.code,'FORM_CHANGED');
  assert.equal((await call(env,base+'/'+form.id+'/entries',{token})).data.entries.length,1);
  assert.equal((await call(env,publicUrl,{method:'POST',body:{revision:1,values:{f2:'兔子',f3:'wx',[newKey]:'link'}}})).status,201);

  const entries=(await call(env,base+'/'+form.id+'/entries',{token})).data.entries;
  assert.equal(entries.length,2);
  const first=entries.find(e=>e.fields.some(f=>f.id==='f1'));
  assert.equal(first.fields.find(f=>f.id==='f1').label,'姓名');
  assert.equal(first.answers.find(a=>a.fieldId==='f1').value,'小明');
  const latest=entries.find(e=>e.fields.some(f=>f.id===newKey));
  assert.equal(latest.answers.find(a=>a.fieldId===newKey).value,'link');

  const {exportCsv}=await import('../../admin/signup-export.js');
  const lines=exportCsv(next,entries).replace(/^\uFEFF/,'').split('\r\n');
  assert.match(lines[0],/"提交时间","姓名","角色","联系方式","作品链接","状态"/);
  assert.match(lines.find(line=>line.includes('小明')),/"小明","兔子","wx"/);
  const latestLine=lines.find(line=>line.includes('link'));
  assert.match(latestLine,/"","兔子","wx","link","待审核"$/);
});

test('waitlisted signups are distinguishable on the stored entry',async()=>{
  const env=createEnv(),{token}=await signUp(env,'signup-waitlist-owner');
  const pid=await newProject(env,token,'Waitlist source');
  const base='/api/projects/'+pid+'/signups';
  const created=await call(env,base,{method:'POST',token,body:{kind:'custom',
    config:{title:'候补',fields:[{label:'姓名'}],admissionLimit:1,allowWaitlist:true}}});
  const form=created.data.form,publicUrl='/api/signup/'+form.token;
  const submit=name=>call(env,publicUrl,{method:'POST',body:{revision:0,values:{f1:name}}});
  assert.equal((await submit('Alice')).status,201);
  let entries=(await call(env,base+'/'+form.id+'/entries',{token})).data.entries;
  const alice=entries.find(e=>e.answers.some(a=>a.value==='Alice'));
  assert.equal((await call(env,base+'/'+form.id+'/entries/'+alice.id,{method:'POST',token,body:{status:'approved'}})).status,200);
  const second=await submit('Bob');
  assert.equal(second.status,201);
  assert.equal(second.data.waitlisted,true);
  entries=(await call(env,base+'/'+form.id+'/entries',{token})).data.entries;
  assert.equal(entries.find(e=>e.answers.some(a=>a.value==='Alice')).waitlisted,false);
  assert.equal(entries.find(e=>e.answers.some(a=>a.value==='Bob')).waitlisted,true);
});

test('a rollback racing with the recycle bin cannot bring the site back online',async()=>{
  const env=createEnv(),{token}=await signUp(env,'rollback-trash-race');
  const project=await newProject(env,token,'Rollback race');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const created=await request('/api/sites','POST',{slug:'rollback-race',html:'version one'});
  assert.equal(created.status,201);
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await request(site,'PUT',{html:'version two'})).status,200);
  const versions=(await request(site+'/versions')).data.versions;
  assert.equal(versions.length,1);
  const beforeKeys=[...env.SITES.objects.keys()].sort();
  const batch=env.DB.batch;
  let once=true;
  env.DB.batch=async list=>{
    if(once){once=false;env.DB.batch=batch;
      assert.equal((await request('/api/projects/'+project,'DELETE')).status,200);
    }
    return batch(list);
  };
  let result;
  try{result=await request(site+'/rollback/'+versions[0].id,'POST',{});}
  finally{env.DB.batch=batch;}
  assert.equal(result.status,409);
  assert.equal(result.data.code,'PROJECT_STATE_CHANGED');
  assert.equal((await call(env,'/',{host:'rollback-race.onlyevent.cn'})).status,404);
  const state=await env.DB.prepare('SELECT ps.deleted_at,ps.published_at,s.status '+
    'FROM project_state ps JOIN project_sites pj ON pj.project_id=ps.project_id '+
    'JOIN sites s ON s.id=pj.site_id WHERE ps.project_id=?').bind(project).first();
  assert.ok(state.deleted_at);
  assert.equal(state.published_at,null);
  assert.equal(state.status,'paused');
  assert.deepEqual([...env.SITES.objects.keys()].sort(),beforeKeys,'the rejected rollback upload is released');
  assert.equal((await request('/api/projects/'+project+'/restore','POST')).status,200);
  assert.equal((await call(env,'/',{host:'rollback-race.onlyevent.cn'})).status,404);
  assert.equal((await request(site,'PUT',{html:'after restore'})).status,200);
  assert.match((await call(env,'/',{host:'rollback-race.onlyevent.cn'})).data,/after restore/);
});

test('a failed rollback releases the page it uploaded and keeps the live page',async()=>{
  const env=createEnv(),{token}=await signUp(env,'rollback-failure-owner');
  const project=await newProject(env,token,'Rollback failure');
  const request=(path,method='GET',body)=>call(env,path,{method,token,project,body});
  const created=await request('/api/sites','POST',{slug:'rollback-failure',html:'version one'});
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await request(site,'PUT',{html:'version two'})).status,200);
  const versions=(await request(site+'/versions')).data.versions;
  const before=[...env.SITES.objects.keys()].sort();
  const batch=env.DB.batch;
  env.DB.batch=list=>batch([...list,env.DB.prepare('SELECT * FROM simulated_missing_table')]);
  let result;
  try{result=await request(site+'/rollback/'+versions[0].id,'POST',{});}
  finally{env.DB.batch=batch;}
  assert.equal(result.status,500);
  assert.deepEqual([...env.SITES.objects.keys()].sort(),before);
  assert.match((await call(env,'/',{host:'rollback-failure.onlyevent.cn'})).data,/version two/);
});

test('abandoned collect uploads are released after the grace period but submitted ones are kept',async()=>{
  const env=createEnv(),{token}=await signUp(env,'collect-orphan-owner');
  const project=await newProject(env,token,'Collect orphans');
  const abandoned='uploads/collect/'+project+'/abandoned.png';
  const submitted='uploads/collect/'+project+'/submitted.png';
  await env.SITES.put(abandoned,'abandoned image');
  await env.SITES.put(submitted,'submitted image');
  for(const key of [abandoned,submitted])
    await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(project,key,'2000-01-01').run();
  await env.DB.prepare('INSERT INTO collect_entries(id,project_id,data_json,status,created_at) VALUES(?,?,?,?,?)')
    .bind('ce-submitted',project,JSON.stringify({logo:'/media/'+submitted}),'pending','2000-01-02').run();
  await cleanupInactiveSites(env);
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(abandoned).first(),null);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(submitted).first());
  assert.ok(await env.SITES.objects.has(submitted));
  const release=await env.DB.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').bind(abandoned).first();
  assert.ok(release&&release.unreferenced_at);
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(submitted).first(),null);
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(abandoned),false);
  assert.ok(env.SITES.objects.has(submitted));
});

test('account deletion retains media referenced by another organizer until the last draft releases it',async()=>{
  const env=createEnv();
  const a=await signUp(env,'source-owner'),b=await signUp(env,'other-owner');
  const source=await newProject(env,a.token,'A'),other=await newProject(env,b.token,'B');
  const key='uploads/'+source+'/shared.png';
  await env.SITES.put(key,'shared');
  await env.DB.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(source,key,'2026-01-01').run();
  await putConfigViaApi(env,{token:b.token,project:other,config:{logo:'/media/'+key}});
  const result=await call(env,'/api/account/delete',{method:'POST',token:a.token,body:{password:'secret-123'}});
  assert.equal(result.status,200);
  assert.ok(env.SITES.objects.has(key));
  const row=await env.DB.prepare('SELECT unreferenced_at,deleting_at FROM media_release WHERE object_key=?').bind(key).first();
  assert.equal(row.unreferenced_at,null);
  assert.equal(row.deleting_at,null);

  await putConfigViaApi(env,{token:b.token,project:other,config:{logo:''}});
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has(key));
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01' WHERE object_key=?").bind(key).run();
  await cleanupInactiveSites(env);
  assert.equal(env.SITES.objects.has(key),false);
});

test('archived page media survives collection and rollback until site removal',async()=>{
  const env=createEnv(),{token}=await signUp(env,'page-media-owner');
  const project=await newProject(env,token,'History');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const keys=['uploads/demo/base.png','uploads/demo/stage.png'];
  for(const key of keys) await env.SITES.put(key,'picture');
  const image=i=>'<img src="/media/'+keys[i]+'">';
  const created=await request('/api/sites','POST',{slug:'history-media',html:image(0)+image(0),
    stages:[{at:'2020-01-01T00:00:00Z',html:image(1)}]});
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await request(site,'PUT',{html:'replacement',stages:[]})).status,200);
  for(const key of keys) await env.DB.prepare("INSERT OR REPLACE INTO media_release(object_key,unreferenced_at) VALUES(?,'2000-01-01')").bind(key).run();
  await cleanupInactiveSites(env);
  for(const key of keys) assert.ok(env.SITES.objects.has(key),key);
  const version=(await request(site+'/versions','GET')).data.versions[0];
  assert.equal((await request(site+'/rollback/'+version.id,'POST',{})).status,200);
  const rows=await env.DB.prepare('SELECT object_key FROM page_media WHERE page_key IN (SELECT object_key FROM sites UNION SELECT object_key FROM site_stages)').all();
  assert.deepEqual(rows.results.map(r=>r.object_key).sort(),keys);
  assert.equal((await request(site,'DELETE')).status,200);
  await env.DB.prepare("UPDATE media_release SET unreferenced_at='2000-01-01'").run();
  await cleanupInactiveSites(env);
  for(const key of keys) assert.equal(env.SITES.objects.has(key),false);
});

test('history trimming releases only images from evicted pages',async()=>{
  const env=createEnv(),{token}=await signUp(env,'trim-media-owner');
  const project=await newProject(env,token,'Trim');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const html=i=>'<img src="/media/uploads/demo/'+i+'.png">';
  const created=await request('/api/sites','POST',{slug:'trim-media',html:html(0)});
  const site='/api/sites/'+created.data.site.id;
  for(let i=1;i<=6;i++) assert.equal((await request(site,'PUT',{html:html(i)})).status,200);
  const {results}=await env.DB.prepare('SELECT object_key FROM page_media ORDER BY object_key').all();
  assert.deepEqual(results.map(r=>r.object_key),[1,2,3,4,5,6].map(i=>'uploads/demo/'+i+'.png'));
});

test('legacy page scan resumes after missing R2 content and skips completed empty pages',async()=>{
  const env=createEnv(),{token}=await signUp(env,'legacy-media-owner');
  const project=await newProject(env,token,'Legacy');
  const request=(path,method,body)=>call(env,path,{token,project,method,body});
  const key='uploads/demo/legacy.png',html='<img src="/media/'+key+'">';
  const created=await request('/api/sites','POST',{slug:'legacy-media',html,
    stages:[{at:'2020-01-01T00:00:00Z',html}]});
  const site='/api/sites/'+created.data.site.id;
  assert.equal((await request(site,'PUT',{html:'empty',stages:[]})).status,200);
  await env.DB.prepare('DELETE FROM indexed_pages').run();
  await env.DB.prepare('DELETE FROM page_media').run();
  const {object_key}=await env.DB.prepare('SELECT object_key FROM site_version_stages').first();
  await env.SITES.delete(object_key);
  for(const k of [key,'uploads/demo/unused.png']){
    await env.SITES.put(k,'picture');
    await env.DB.prepare("INSERT INTO media_release(object_key,unreferenced_at) VALUES(?,'2000-01-01')").bind(k).run();
  }
  await cleanupInactiveSites(env);
  assert.ok(env.SITES.objects.has('uploads/demo/unused.png'));
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM indexed_pages').first()).n,2);
  await env.SITES.put(object_key,html);
  const get=env.SITES.get,reads=[];
  env.SITES.get=async k=>{if(k.startsWith('sites/')) reads.push(k);return get(k)};
  await cleanupInactiveSites(env);
  await cleanupInactiveSites(env);
  assert.deepEqual(reads,[object_key]);
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM page_media').first()).n,2);
  assert.ok(env.SITES.objects.has(key));
  assert.equal(env.SITES.objects.has('uploads/demo/unused.png'),false);
});

test('document index rejects a stale scan and protects concurrent edits before reindexing',async()=>{
  const env=createEnv(),{token}=await signUp(env,'index-owner');
  const project=await newProject(env,token,'Index');
  await indexPendingMedia(env);
  const edit=value=>env.DB.prepare('UPDATE projects SET config_json=? WHERE id=?')
    .bind(JSON.stringify({html:value}),project).run();
  const key='uploads/demo/new.png';
  await edit('uploads/demo/old.png');
  const batch=env.DB.batch;
  env.DB.batch=async statements=>{
    env.DB.batch=batch;
    await edit('url(/media/'+key+') '+key);
    return batch(statements);
  };
  await indexPendingMedia(env,1);
  assert.ok(await env.DB.prepare("SELECT 1 FROM pending_media WHERE kind='draft'").first());
  await env.DB.prepare("INSERT INTO media_release(object_key,unreferenced_at) VALUES(?,'2000-01-01')").bind(key).run();
  const {scheduleMediaRelease}=await import('../src/media/cleanup.js');
  await scheduleMediaRelease(env,new Date());
  assert.equal((await env.DB.prepare('SELECT unreferenced_at FROM media_release').first()).unreferenced_at,null);
  await indexPendingMedia(env);
  const rows=await env.DB.prepare('SELECT object_key FROM document_media').all();
  assert.deepEqual(rows.results.map(r=>r.object_key),[key]);
});

test('published snapshot and collect entry references are indexed and retired independently',async()=>{
  const env=createEnv(),{token}=await signUp(env,'index-sources');
  const project=await newProject(env,token,'Sources');
  const json=JSON.stringify({cover:'uploads/demo/shared.png'});
  const publish=value=>env.DB.prepare('UPDATE project_state SET published_config_json=? WHERE project_id=?').bind(value,project).run();
  await publish(json);
  await env.DB.prepare("INSERT INTO collect_entries(id,project_id,data_json,created_at) VALUES('entry',?,?,'2026-01-01')").bind(project,json).run();
  const count=async()=> (await env.DB.prepare("SELECT count(*) n FROM document_media WHERE object_key='uploads/demo/shared.png'").first()).n;
  await indexPendingMedia(env);
  assert.equal(await count(),2);
  await env.DB.prepare("DELETE FROM collect_entries WHERE id='entry'").run();
  assert.equal(await count(),1);
  await publish(null);
  await indexPendingMedia(env);
  assert.equal(await count(),0);
});

test('account deletion defers reclamation while a surviving site is not indexed',async()=>{
  const env=createEnv(),a=await signUp(env,'legacy-source'),b=await signUp(env,'legacy-reader');
  const source=await newProject(env,a.token,'Source'),project=await newProject(env,b.token,'Reader');
  const key='uploads/demo/legacy-shared.png';
  await env.SITES.put(key,'picture');
  await env.DB.prepare("INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,'2026-01-01')").bind(source,key).run();
  const site=await call(env,'/api/sites',{method:'POST',token:b.token,project,body:{slug:'legacy-reader',html:'<img src="/media/'+key+'">'}});
  assert.equal(site.status,201);
  await env.DB.prepare('DELETE FROM indexed_pages').run();
  await env.DB.prepare('DELETE FROM page_media').run();
  assert.equal((await call(env,'/api/account/delete',{method:'POST',token:a.token,body:{password:'secret-123'}})).status,200);
  assert.ok(env.SITES.objects.has(key));
  await cleanupInactiveSites(env);
  assert.ok(await env.DB.prepare('SELECT 1 FROM page_media WHERE object_key=?').bind(key).first());
});

test('a full missing page batch cannot starve later pages or document indexing',async()=>{
  const env=createEnv(),{token}=await signUp(env,'queue-page-owner');
  const project=await newProject(env,token,'Queue');
  const created=await call(env,'/api/sites',{token,project,method:'POST',body:{slug:'queue-owner',html:'home'}});
  for(let i=0;i<=20;i++){
    await env.DB.prepare("INSERT INTO site_versions(id,site_id,object_key,created_at) VALUES(?,?,?,'2026-01-01')")
      .bind('version-'+i,created.data.site.id,'legacy-'+String(i).padStart(2,'0')).run();
  }
  await env.SITES.put('legacy-20','<img src="/media/uploads/test/last.png">');
  await cleanupInactiveSites(env);
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM missing_pages').first()).n,20);
  assert.equal(await env.DB.prepare('SELECT 1 FROM pending_media').first(),null);
  await env.SITES.put('legacy-00','recovered');
  await cleanupInactiveSites(env);
  assert.ok(await env.DB.prepare("SELECT 1 FROM page_media WHERE page_key='legacy-20'").first());
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM missing_pages').first()).n,19);
});

test('document indexing commits 96 entries in 12 batches and resumes the remainder',async()=>{
  const env=createEnv(),{token}=await signUp(env,'bulk-media-owner');
  const project=await newProject(env,token,'Bulk');
  await indexPendingMedia(env);
  for(let i=0;i<101;i++){
    await env.DB.prepare("INSERT INTO collect_entries(id,project_id,data_json,created_at) VALUES(?,?,?,'2026-01-01')")
      .bind('bulk-'+i,project,JSON.stringify({image:'uploads/bulk/'+i+'.png'})).run();
  }
  const batch=env.DB.batch;
  let calls=0;
  env.DB.batch=list=>{calls++;return batch(list)};
  await indexPendingMedia(env);
  assert.equal(calls,12);
  assert.equal((await env.DB.prepare('SELECT count(*) n FROM pending_media').first()).n,5);
  await indexPendingMedia(env);
  assert.equal(calls,13);
  assert.equal((await env.DB.prepare('SELECT count(DISTINCT object_key) n FROM document_media').first()).n,101);
});

test('replacing a signup question never gives the new answer a deleted field ID',async()=>{
  const env=createEnv(),{token}=await signUp(env,'signup-replace');
  const path='/api/projects/'+await newProject(env,token,'Fields')+'/signups';
  const post=(url,body)=>call(env,url,{token,method:'POST',body});
  const form=(await post(path,{config:{fields:[{label:'姓名'},{label:'角色'}]}})).data.form;
  const edit=path+'/'+form.id;
  const updated=(await post(edit,{revision:0,config:{fields:[{key:'f1',label:'姓名'},{label:'作品链接'}]}})).data.form;
  assert.equal(updated.config.fields[0].key,'f1');
  assert.notEqual(updated.config.fields[1].key,'f2');
  const legacy=(await post(edit,{config:{fields:[{label:'作品链接'},{label:'姓名'}]}})).data.form;
  assert.deepEqual(legacy.config.fields.map(f=>f.key),[updated.config.fields[1].key,'f1']);
  const replaced=(await post(edit,{config:{fields:[{key:null,label:'姓名'}]}})).data.form;
  assert.notEqual(replaced.config.fields[0].key,'f1');
});

test('stale organizer edits cannot change the open switch or overwrite a newer form',async()=>{
  const env=createEnv(),{token}=await signUp(env,'signup-conflict');
  const path='/api/projects/'+await newProject(env,token,'Shared')+'/signups';
  const post=(url,body)=>call(env,url,{token,method:'POST',body});
  const form=(await post(path,{config:{title:'original',fields:[{label:'姓名'}]}})).data.form;
  const edit=path+'/'+form.id;
  const saved=await post(edit,{revision:0,open:false,config:{title:'latest'}});
  assert.equal(saved.data.form.revision,1);
  const stale=await post(edit,{revision:0,open:true,config:{title:'older'}});
  assert.equal(stale.status,409);
  assert.equal(stale.data.code,'FORM_CHANGED');
  const current=(await call(env,path,{token})).data.forms[0];
  assert.equal(current.open,false);
  assert.equal(current.config.title,'latest');
});

test('DATA07: uploaded media survives a failed draft save and remains registered without an automatic orphan release',async()=>{
  const env=createEnv(),{token}=await signUp(env,'upload-save-failure-owner');
  const project=await newProject(env,token,'Upload then failed save');
  const fd=new FormData();
  fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'data07.gif',{type:'image/gif'}));
  const upload=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env);
  assert.equal(upload.status,201);
  const uploaded=await upload.json();
  assert.match(uploaded.url,/^\/media\/uploads\//);
  const key=uploaded.url.slice('/media/'.length);
  const config=(await call(env,'/api/config',{token,project})).data;
  const stale=await call(env,'/api/config',{method:'PUT',token,project,body:{config:{eventName:'must not overwrite',booths:[]},baseVersion:'2000-01-01T00:00:00.000Z'}});
  assert.equal(stale.status,409);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(key).first(),'upload registration remains after failed save');
  assert.equal((await call(env,uploaded.url)).status,200,'uploaded object remains readable after failed save');
  assert.ok(!JSON.stringify(config.config).includes(uploaded.url),'failed save did not reference the uploaded image');
  await env.DB.prepare("UPDATE project_media SET created_at='2000-01-01' WHERE object_key=?").bind(key).run();
  await cleanupInactiveSites(env);
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE object_key=?').bind(key).first(),'ordinary upload remains registered until project lifecycle releases it');
  assert.ok(env.SITES.objects.has(key),'failed save must not silently delete the uploaded image');
  assert.equal(await env.DB.prepare('SELECT 1 AS x FROM media_release WHERE object_key=?').bind(key).first(),null,'no automatic orphan-release policy for ordinary uploads');
});

test('49A: one event connects collaborator edit, collection, signup review, publish, visit and rollback',async()=>{
  const env=createEnv();
  const owner=await signUp(env,'lifecycle-owner'), collab=await signUp(env,'lifecycle-collab');
  const project=await newProject(env,owner.token,'生命周期联调活动');
  assert.equal((await call(env,'/api/projects/'+project+'/members',{method:'POST',token:owner.token,body:{username:'lifecycle-collab'}})).status,200);
  const collaboratorConfig=await call(env,'/api/config',{token:collab.token,project});
  assert.equal(collaboratorConfig.status,200);
  assert.equal(collaboratorConfig.data.project.shared,true);
  const saved=await call(env,'/api/config',{method:'PUT',token:collab.token,project,body:{baseVersion:collaboratorConfig.data.version,config:{...collaboratorConfig.data.config,eventName:'联合主办活动',templateId:'01-ip-only'}}});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  // Collection intake reviewed by owner.
  const enabled=await call(env,'/api/projects/'+project+'/collect',{method:'POST',token:owner.token,body:{action:'enable'}});
  const collectToken=enabled.data.form.token;
  assert.equal((await call(env,'/api/collect/'+collectToken,{method:'POST',body:{name:'参展社团',type:'创作',intro:'联合征集',contact:'QQ 10001'}})).status,201);
  const collectEntries=await call(env,'/api/projects/'+project+'/collect',{token:owner.token});
  const collectEntry=collectEntries.data.entries[0];
  assert.equal(collectEntry.status,'pending');
  assert.equal((await call(env,'/api/projects/'+project+'/collect/entries/'+collectEntry.id,{method:'POST',token:owner.token,body:{status:'approved'}})).status,200);
  assert.equal((await call(env,'/api/projects/'+project+'/collect',{token:owner.token})).data.entries[0].status,'approved');
  // Signup form snapshot and owner review.
  const formResponse=await call(env,'/api/projects/'+project+'/signups',{method:'POST',token:owner.token,body:{kind:'volunteer',config:{title:'现场志愿者',fields:[{label:'姓名',required:true},{label:'联系方式',required:true}]}}});
  assert.equal(formResponse.status,201);
  const form=formResponse.data.form;
  const info=await call(env,'/api/signup/'+form.token,{});
  const fieldKeys=info.data.fields.map(field=>field.key);
  const submitted=await call(env,'/api/signup/'+form.token,{method:'POST',body:{revision:info.data.revision,values:{[fieldKeys[0]]:'联调志愿者',[fieldKeys[1]]:'QQ 10001'}}});
  assert.equal(submitted.status,201);
  const entries=await call(env,'/api/projects/'+project+'/signups/'+form.id+'/entries',{token:owner.token});
  assert.equal(entries.data.entries.length,1);
  const signupEntry=entries.data.entries[0];
  assert.equal(signupEntry.answers[0].value,'联调志愿者');
  assert.equal((await call(env,'/api/projects/'+project+'/signups/'+form.id+'/entries/'+signupEntry.id,{method:'POST',token:owner.token,body:{status:'approved'}})).status,200);
  // Publish, visitor visit, then publish a revision and rollback to the first.
  const collaboratorPublish=await call(env,'/api/sites',{method:'POST',token:collab.token,project,body:{slug:'lifecycle-round49-demo',title:'联合主办活动',html:'<!doctype html><h1>collab must not publish</h1>'}});
  assert.equal(collaboratorPublish.status,403);
  assert.match(collaboratorPublish.data.error,/只有活动创建者/);
  const created=await call(env,'/api/sites',{method:'POST',token:owner.token,project,body:{slug:'lifecycle-round49-demo',title:'联合主办活动',html:'<!doctype html><h1>lifecycle edition one</h1>',templateId:'01-ip-only'}});
  assert.equal(created.status,201,JSON.stringify(created.data));
  const site='/api/sites/'+created.data.site.id;
  assert.match(await call(env,'/',{host:'lifecycle-round49-demo.onlyevent.cn'}).then(r=>r.data),/lifecycle edition one/);
  assert.equal((await call(env,site,{method:'PUT',token:owner.token,project,body:{html:'<!doctype html><h1>lifecycle edition two</h1>',stages:[]}})).status,200);
  assert.match(await call(env,'/',{host:'lifecycle-round49-demo.onlyevent.cn'}).then(r=>r.data),/lifecycle edition two/);
  const versions=await call(env,site+'/versions',{token:owner.token,project});
  const firstVersion=versions.data.versions[0];
  assert.ok(firstVersion?.id,'a published history version must exist');
  assert.equal((await call(env,site+'/rollback/'+firstVersion.id,{method:'POST',token:owner.token,project,body:{}})).status,200);
  assert.match(await call(env,'/',{host:'lifecycle-round49-demo.onlyevent.cn'}).then(r=>r.data),/lifecycle edition one/);
  assert.equal((await call(env,'/api/projects/'+project+'/stats',{token:owner.token})).data.published,true);
});

test('51A: collaborator can edit draft and upload media but owner-only management/publish boundaries stay enforced',async()=>{
  const env=createEnv(), owner=await signUp(env,'role-matrix-owner'), collab=await signUp(env,'role-matrix-collab');
  const project=await newProject(env,owner.token,'权限边界');
  assert.equal((await call(env,'/api/projects/'+project+'/members',{method:'POST',token:owner.token,body:{username:'role-matrix-collab'}})).status,200);
  const readable=await call(env,'/api/config',{token:collab.token,project});
  assert.equal(readable.status,200);
  assert.equal((await call(env,'/api/config',{method:'PUT',token:collab.token,project,body:{baseVersion:readable.data.version,config:{...readable.data.config,eventName:'协作者保存'}}})).status,200);
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97])],'collab.gif',{type:'image/gif'}));
  const uploaded=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+collab.token,'x-onlyevent-project':project}}),env);
  assert.equal(uploaded.status,201);
  assert.equal((await call(env,'/api/projects/'+project+'/members',{token:collab.token})).status,200);
  assert.equal((await call(env,'/api/sites',{token:collab.token,project})).status,200);
  for(const path of ['stats','questions','collect','signups']){
    assert.equal((await call(env,'/api/projects/'+project+'/'+path,{token:collab.token,project})).status,404,path+' remains owner-only');
  }
  assert.equal((await call(env,'/api/sites',{method:'POST',token:collab.token,project,body:{slug:'collab-publish-boundary',html:'<p>x</p>'}})).status,403);
  assert.equal((await call(env,'/api/projects/'+project+'/members',{method:'POST',token:collab.token,body:{username:'nobody'}})).status,403);
});
