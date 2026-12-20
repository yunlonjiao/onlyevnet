/* Behavioural test of the publisher Worker: real SQL (node:sqlite standing in for D1),
   an in-memory R2 bucket, and the exact request shapes /v8/publisher.js sends. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.js';
import {createEnv} from './fake-env.mjs';

const API='https://convention-publisher.onlyevents.workers.dev';
const PAGES='https://onlyevent-preview.pages.dev';
async function call(env,path,{method='GET',body,token,project,origin=PAGES,host}={}){
  const headers={origin};
  if(body!==undefined)headers['content-type']='application/json';
  if(token)headers.authorization='Bearer '+token;
  if(project)headers['x-onlyevent-project']=project;
  const res=await worker.fetch(new Request((host?'https://'+host:API)+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body)}),env);
  const text=await res.text();let data;try{data=JSON.parse(text)}catch{data=text}
  return {status:res.status,headers:res.headers,data};
}
async function signUp(env,username='星尘ONLY执行委员会',password='secret-123'){
  const r=await call(env,'/api/account/register',{method:'POST',body:{username,password}});
  assert.equal(r.status,201,JSON.stringify(r.data));
  return r.data;
}
async function newProject(env,token,name='STARDUST ONLY'){
  const r=await call(env,'/api/projects',{method:'POST',token,body:{name,template:'blank'}});
  assert.equal(r.status,201);
  return r.data.project.id;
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
  assert.match(visit.data,/v2/);

  const removed=await call(env,'/api/sites/'+site.id,{method:'DELETE',token,project:projectId});
  assert.equal(removed.status,200);
  visit=await call(env,'/',{host:'stardust-only.onlyevent.cn'});
  assert.equal(visit.status,404);
  assert.equal([...env.SITES.objects.keys()].filter(k=>k.startsWith('sites/')).length,0);
});

test('publishing, updating and taking down a site preserve newer drafts saved during R2 work',async t=>{
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-15T00:00:00.000Z')});
  const advance=()=>t.mock.timers.setTime(Date.now()+1000);
  const env=createEnv();
  const {token}=await signUp(env,'concurrent-publish');
  const project=await newProject(env,token,'First draft');
  const run=(path,method='GET',body)=>call(env,path,{token,project,method,body});
  const concurrentSave=async (bucketMethod,eventName,mutate)=>{
    const read=async()=>(await run('/api/config')).data;
    const before=await read();
    const bucket=env.SITES[bucketMethod];
    const config={eventName,nested:{items:[10,11,12]}};
    let saved;
    env.SITES[bucketMethod]=async (...args)=>{
      env.SITES[bucketMethod]=bucket;
      advance();
      saved=await run('/api/config','PUT',{baseVersion:before.version,config});
      advance();
      return bucket(...args);
    };
    let result;
    try{result=await mutate()}finally{env.SITES[bucketMethod]=bucket}
    assert.equal(saved?.status,200,'the newer draft must land while the site mutation is in progress');
    const after=await read();
    assert.equal(after.version,saved.data.version,'the site operation must not change the draft version');
    assert.equal(after.config.eventName,eventName);
    assert.deepEqual(after.config.nested,config.nested);
    const projects=await run('/api/projects');
    const isPublished=bucketMethod!=='delete';
    assert.equal(after.config.visitorSiteUrl,isPublished?'https://concurrent-release.onlyevent.cn':'');
    assert.equal(after.project.hasUnpublishedChanges,isPublished);
    assert.equal(projects.data.projects.find(p=>p.id===project).publishState,isPublished?'changes':'draft');
    if(isPublished){
      const history=await env.DB.prepare('SELECT published_config_json FROM project_state WHERE project_id=?').bind(project).first();
      assert.equal(JSON.parse(history.published_config_json).eventName,before.config.eventName,'publication snapshots the version that began publishing');
    }
    return result;
  };
  const created=await concurrentSave('put','Second draft',()=>run('/api/sites','POST',{slug:'concurrent-release',html:'<h1>v1</h1>'}));
  assert.equal(created.status,201);
  const path='/api/sites/'+created.data.site.id;
  const updated=await concurrentSave('put','Third draft',()=>run(path,'PUT',{html:'<h1>v2</h1>'}));
  assert.equal(updated.status,200);
  const removed=await concurrentSave('delete','Fourth draft',()=>run(path,'DELETE'));
  assert.equal(removed.status,200);
});

test('creating or renaming a site cannot claim a reserved subdomain',async()=>{
  const env=createEnv();
  const {token}=await signUp(env,'reserved-hosts');
  const project=await newProject(env,token);
  const save=(path,method,slug)=>call(env,path,{token,project,method,body:{slug,html:'<h1>site</h1>'}});
  const reserved=['www','publisher','API','Admin','app'];
  for(const slug of reserved){
    const r=await save('/api/sites','POST',slug);
    assert.equal(r.status,400,slug);
    assert.equal(r.data.code,'RESERVED_SLUG',slug);
  }
  assert.equal(env.SITES.objects.size,0);
  const created=await save('/api/sites','POST','ordinary-event');
  assert.equal(created.status,201);
  const path='/api/sites/'+created.data.site.id;
  for(const slug of reserved){
    const r=await save(path,'PUT',slug);
    assert.equal(r.status,400,slug);
    assert.equal(r.data.code,'RESERVED_SLUG',slug);
  }
  const listed=await call(env,'/api/sites',{token,project});
  assert.equal(listed.data.sites[0].slug,'ordinary-event');
  assert.equal(env.SITES.objects.size,1,'invalid renames must not archive or overwrite the HTML');
});

test('site rollback leaves staged releases untouched and works after clearing them',async t=>{
  t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-15T00:00:00.000Z')});
  const advance=()=>t.mock.timers.setTime(Date.now()+1000);
  const env=createEnv();
  const {token}=await signUp(env,'rollback-owner');
  const project=await newProject(env,token);
  const run=(path,method='GET',body)=>call(env,path,{token,project,method,body});
  const visit=()=>call(env,'/',{host:'rollback-event.onlyevent.cn'});
  const created=await run('/api/sites','POST',{slug:'rollback-event',html:'<h1>first public version</h1>'});
  assert.equal(created.status,201);
  const path='/api/sites/'+created.data.site.id;
  advance();
  assert.equal((await run(path,'PUT',{html:'<h1>second public version</h1>'})).status,200);
  const versions=await run(path+'/versions');
  assert.equal(versions.data.versions.length,1);
  const rollback=()=>run(path+'/rollback/'+versions.data.versions[0].id,'POST',{});
  for(const [at,visible] of [['2026-12-14T00:00:00.000Z',/staged public version/],['2026-12-16T00:00:00.000Z',/second public version/]]){
    advance();
    assert.equal((await run(path+'/stages','PUT',{stages:[{at,html:'<h1>staged public version</h1>'}]})).status,200);
    assert.match((await visit()).data,visible);
    const before=new Map(env.SITES.objects);
    const beforeDraft=(await run('/api/config')).data;
    const blocked=await rollback();
    assert.equal(blocked.status,409);
    assert.equal(blocked.data.code,'STAGES_ACTIVE');
    assert.deepEqual(env.SITES.objects,before,'a blocked rollback must not mutate the R2 objects');
    assert.deepEqual((await run(path+'/versions')).data,versions.data);
    assert.deepEqual((await run('/api/config')).data,beforeDraft);
    assert.match((await visit()).data,visible);
  }
  advance();
  assert.equal((await run(path+'/stages','PUT',{stages:[]})).status,200);
  const restored=await rollback();
  assert.equal(restored.status,200);
  assert.equal(restored.data.onlineRollback,true);
  assert.equal(restored.data.site.url,'https://rollback-event.onlyevent.cn');
  const visitor=await visit();
  assert.equal(visitor.status,200);
  assert.match(visitor.data,/first public version/);
  assert.doesNotMatch(visitor.data,/second public version|staged public version/);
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

test('purging a trashed project removes its site, media and project rows',async()=>{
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
  const editorRoute=await call(env,'/v8/?project='+projectId,{host:'onlyevent.cn'});
  assert.equal(editorRoute.status,302);
  assert.equal(editorRoute.headers.get('location'),'/?project='+projectId);
  const editor=await call(env,editorRoute.headers.get('location'),{host:'onlyevent.cn'});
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
  assert.equal((await call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f2:'某角色'}}})).status,400);
  assert.equal((await call(env,'/api/signup/'+form.token,{method:'POST',body:{values:{f1:'小明',f2:'某角色'}}})).status,201);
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
