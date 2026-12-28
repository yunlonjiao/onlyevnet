import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

async function upload(env,token,project,bytes=[71,73,70,56,57,97,1,2]){
  const fd=new FormData();fd.append('file',new File([new Uint8Array(bytes)],'cover.gif',{type:'image/gif'}));
  const response=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{cookie:token,'x-onlyevent-project':project}}),env);
  const data=await response.json();assert.equal(response.status,201,JSON.stringify(data));return {...data,key:data.url.slice('/media/'.length)};
}

test('V1 runtime metadata: originals, variants and collect uploads register physical objects without changing legacy registration',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';
  const {token}=await signUp(env,'media-runtime-owner'),project=await newProject(env,token,'Media runtime');
  const original=await upload(env,token,project,[71,73,70,56,57,97,3,4,5]);
  const objects=await env.DB.prepare('SELECT object_key,kind,storage_state,bytes,mime,content_hash FROM media_objects ORDER BY object_key').all();
  assert.equal(objects.results.length,1);
  const originalRow=objects.results[0];
  assert.equal(originalRow.object_key,original.key);assert.equal(originalRow.kind,'original');assert.equal(originalRow.storage_state,'present');
  assert.equal(originalRow.bytes,9);assert.equal(originalRow.mime,'image/gif');assert.match(originalRow.content_hash,/^[a-f0-9]{64}$/);
  assert.ok((await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,original.key).first()),'old project_media registration still exists');

  const fd=new FormData();fd.append('width','480');fd.append('file',new File([new Uint8Array([82,73,70,70,87,69,66,80])],'w480.webp',{type:'image/webp'}));
  const vr=await worker.fetch(new Request(API+'/api/projects/'+project+'/assets/'+original.assetId+'/variants',{method:'POST',body:fd,headers:{cookie:token,'x-onlyevent-project':project}}),env),vd=await vr.json();
  assert.equal(vr.status,201,JSON.stringify(vd));
  const variant=await env.DB.prepare('SELECT object_key,kind,bytes,mime,content_hash FROM media_objects WHERE object_key=?').bind(vd.url.slice('/media/'.length)).first();
  assert.equal(variant.kind,'variant');assert.equal(variant.bytes,8);assert.equal(variant.mime,'image/webp');assert.match(variant.content_hash,/^[a-f0-9]{64}$/);
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM asset_variants WHERE asset_id=?').bind(original.assetId).first()).n,1,'old variant metadata row unchanged');

  const on=await call(env,'/api/projects/'+project+'/collect',{method:'POST',token,body:{action:'enable'}});
  const cf=new FormData();cf.append('file',new File([new Uint8Array([71,73,70,56,57,97,9])],'collect.gif',{type:'image/gif'}));
  const cr=await worker.fetch(new Request(API+'/api/collect/'+on.data.form.token+'/image',{method:'POST',body:cf}),env),cd=await cr.json();
  assert.equal(cr.status,201,JSON.stringify(cd));
  const collect=await env.DB.prepare('SELECT kind,bytes,mime FROM media_objects WHERE object_key=?').bind(cd.url.slice('/media/'.length)).first();
  assert.equal(collect.kind,'collect');assert.equal(collect.bytes,7);assert.equal(collect.mime,'image/gif');
  assert.ok(await env.DB.prepare('SELECT 1 AS x FROM project_media WHERE project_id=? AND object_key=?').bind(project,cd.url.slice('/media/'.length)).first());
});

test('V1 runtime metadata: draft save replaces multi-occurrence references transactionally and ignores unknown keys',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-ref-owner'),project=await newProject(env,token,'Media refs');
  const first=await upload(env,token,project,[71,73,70,56,57,97,11]),second=await upload(env,token,project,[71,73,70,56,57,97,12]);
  const initial=(await call(env,'/api/config',{token,project})).data;
  const config={...initial.config,cover:first.url+' and '+second.url,nested:{gallery:[first.url,second.url]},ghost:'/media/uploads/nobody/missing.png'};
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config}});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  const refs=async()=> (await env.DB.prepare("SELECT owner_kind,owner_path,occurrence,object_key FROM media_object_references WHERE project_id=? AND scope='draft' AND scope_id='current' ORDER BY owner_path,occurrence").bind(project).all()).results;
  let rows=await refs();
  assert.deepEqual(rows.map(row=>[row.owner_kind,row.owner_path,row.occurrence,row.object_key]),[
    ['field','cover',0,first.key],['field','cover',1,second.key],
    ['field','nested.gallery.0',0,first.key],['field','nested.gallery.1',0,second.key]
  ]);
  assert.ok(!rows.some(row=>row.object_key==='uploads/nobody/missing.png'),'unknown physical keys are skipped, not invented');
  assert.equal(rows.length,4);

  const next={...config,cover:'now only '+second.url,nested:{},ghost:undefined};
  const savedNext=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:saved.data.version,config:next}});
  assert.equal(savedNext.status,200,JSON.stringify(savedNext.data));
  rows=await refs();
  assert.deepEqual(rows.map(row=>[row.owner_path,row.occurrence,row.object_key]),[['cover',0,second.key]]);

  const stale=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:{...next,cover:first.url}}});
  assert.equal(stale.status,409);
  assert.deepEqual((await refs()).map(row=>row.object_key),[second.key],'stale save must not replace the winning draft references');
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM media_objects').bind().first()).n,2,'metadata upsert does not duplicate or delete physical objects');
});

test('V1 runtime metadata: failure while writing new draft references rolls back both config and shadow references',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-ref-rollback-owner'),project=await newProject(env,token,'Media ref rollback');
  const first=await upload(env,token,project,[71,73,70,56,57,97,21]),second=await upload(env,token,project,[71,73,70,56,57,97,22]);
  const initial=(await call(env,'/api/config',{token,project})).data;
  const firstConfig={...initial.config,cover:first.url};
  const saved=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:firstConfig}});
  assert.equal(saved.status,200,JSON.stringify(saved.data));
  await env.DB.prepare("CREATE TRIGGER inject_media_ref_failure BEFORE INSERT ON media_object_references BEGIN SELECT RAISE(ABORT,'injected media reference failure'); END").run();
  const failed=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:saved.data.version,config:{...firstConfig,cover:first.url+' '+second.url}}});
  assert.equal(failed.status,500,'shadow metadata failure fails the same transaction rather than silently diverging');
  const current=(await call(env,'/api/config',{token,project})).data;
  assert.equal(current.version,saved.data.version);assert.equal(current.config.cover,first.url);
  const rows=(await env.DB.prepare("SELECT object_key FROM media_object_references WHERE project_id=? AND scope='draft'").bind(project).all()).results;
  assert.deepEqual(rows.map(row=>row.object_key),[first.key],'the earlier reference set is restored by the rolled-back save');
  await env.DB.prepare('DROP TRIGGER inject_media_ref_failure').run();
  const retried=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:saved.data.version,config:{...firstConfig,cover:first.url+' '+second.url}}});
  assert.equal(retried.status,200,JSON.stringify(retried.data));
  assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM media_object_references WHERE project_id=?').bind(project).first()).n,2);
});

test('V1 runtime metadata: publish, archive, rollback and history trim maintain actual published/version HTML references',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-page-ref-owner'),project=await newProject(env,token,'Media page refs');
  const first=await upload(env,token,project,[71,73,70,56,57,97,31]),second=await upload(env,token,project,[71,73,70,56,57,97,32]);
  const initial=(await call(env,'/api/config',{token,project})).data;
  assert.equal((await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:{...initial.config,cover:first.url}}})).status,200);
  const oldHtml='<img src="'+first.url+'"><img src="'+second.url+'"><img src="'+first.url+'">';
  const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'media-page-refs',html:oldHtml}});
  assert.equal(created.status,201,JSON.stringify(created.data));const site='/api/sites/'+created.data.site.id;
  const refs=async(scope,scopeId)=> (await env.DB.prepare('SELECT owner_kind,owner_path,occurrence,object_key FROM media_object_references WHERE project_id=? AND scope=? AND scope_id=? ORDER BY occurrence').bind(project,scope,scopeId).all()).results;
  assert.deepEqual((await refs('published',created.data.site.id)).map(row=>[row.owner_kind,row.owner_path,row.occurrence,row.object_key]),[
    ['html','html',0,first.key],['html','html',1,second.key],['html','html',2,first.key]
  ]);

  const newHtml='<img src="'+second.url+'">';
  const updated=await call(env,site,{method:'PUT',token,project,body:{html:newHtml,stages:[]}});
  assert.equal(updated.status,200,JSON.stringify(updated.data));
  const versions=(await call(env,site+'/versions',{token,project})).data.versions;
  assert.ok(versions.length>=1);
  const archivedId=versions[0].id;
  assert.deepEqual((await refs('version',archivedId)).map(row=>row.object_key),[first.key,second.key,first.key]);
  assert.deepEqual((await refs('published',created.data.site.id)).map(row=>row.object_key),[second.key]);

  const rolled=await call(env,site+'/rollback/'+archivedId,{method:'POST',token,project,body:{}});
  assert.equal(rolled.status,200,JSON.stringify(rolled.data));
  assert.deepEqual((await refs('published',created.data.site.id)).map(row=>row.object_key),[first.key,second.key,first.key],'rollback rebuilds current published refs from restored actual HTML');
  const latest=await env.DB.prepare('SELECT id FROM site_versions WHERE site_id=? ORDER BY created_at DESC,rowid DESC LIMIT 1').bind(created.data.site.id).first();
  assert.deepEqual((await refs('version',latest.id)).map(row=>row.object_key),[second.key],'rollback archives the displaced current page with its own refs');

  for(let i=0;i<6;i++){
    const response=await call(env,site,{method:'PUT',token,project,body:{html:'<img src="'+second.url+'">edition '+i,stages:[]}});
    assert.equal(response.status,200,JSON.stringify(response.data));
  }
  const orphaned=await env.DB.prepare("SELECT COUNT(*) AS n FROM media_object_references r WHERE r.scope='version' AND NOT EXISTS(SELECT 1 FROM site_versions v WHERE v.id=r.scope_id)").first();
  assert.equal(orphaned.n,0,'trimming history removes corresponding version references');
  const remaining=await env.DB.prepare("SELECT COUNT(DISTINCT scope_id) AS n FROM media_object_references WHERE project_id=? AND scope='version'").bind(project).first();
  const versionsNow=await env.DB.prepare('SELECT COUNT(*) AS n FROM site_versions WHERE site_id=?').bind(created.data.site.id).first();
  assert.equal(remaining.n,versionsNow.n);assert.equal(versionsNow.n,5);
  assert.deepEqual((await refs('published',created.data.site.id)).map(row=>row.object_key),[second.key]);
  const removed=await call(env,site,{method:'DELETE',token,project});
  assert.equal(removed.status,200,JSON.stringify(removed.data));
  const leftover=await env.DB.prepare("SELECT COUNT(*) AS n FROM media_object_references WHERE project_id=? AND scope IN ('published','version')").bind(project).first();
  assert.equal(leftover.n,0,'deleting the site removes its online and history shadow references');
});

test('V1 runtime metadata: stage pages write and replace stage refs on publish, direct stage update and rollback',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-stage-ref-owner'),project=await newProject(env,token,'Stage refs');
  const first=await upload(env,token,project,[71,73,70,56,57,97,41]),second=await upload(env,token,project,[71,73,70,56,57,97,42]);
  const initial=(await call(env,'/api/config',{token,project})).data;
  assert.equal((await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:{...initial.config,cover:first.url}}})).status,200);
  const html1='<img src="'+first.url+'">',html2='<img src="'+second.url+'">';
  const created=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'media-stage-refs',html:html1+html2,stages:[{at:'2099-01-01T00:00:00.000Z',html:html1+html2},{at:'2098-01-01T00:00:00.000Z',html:html2}]}});
  assert.equal(created.status,201,JSON.stringify(created.data));const site='/api/sites/'+created.data.site.id;
  const stageKeys=async()=> (await env.DB.prepare('SELECT object_key FROM site_stages WHERE site_id=? ORDER BY idx').bind(created.data.site.id).all()).results.map(row=>row.object_key);
  const stageRefs=async()=> (await env.DB.prepare("SELECT scope_id,occurrence,object_key FROM media_object_references WHERE project_id=? AND scope='stage' ORDER BY scope_id,occurrence").bind(project).all()).results;
  let keys=await stageKeys();assert.equal(keys.length,2);
  let refs=await stageRefs();
  assert.deepEqual(refs.filter(row=>row.scope_id===keys[0]).map(row=>row.object_key),[second.key]);
  assert.deepEqual(refs.filter(row=>row.scope_id===keys[1]).map(row=>row.object_key),[first.key,second.key]);

  const stageUpdate=await call(env,site+'/stages',{method:'PUT',token,project,body:{stages:[{at:'2097-01-01T00:00:00.000Z',html:html2}]}});
  assert.equal(stageUpdate.status,200,JSON.stringify(stageUpdate.data));
  keys=await stageKeys();assert.equal(keys.length,1);refs=await stageRefs();
  assert.deepEqual(refs.map(row=>[row.scope_id,row.object_key]),[[keys[0],second.key]],'replacing stages removes old stage references');
  const stageCKey=keys[0];

  const updated=await call(env,site,{method:'PUT',token,project,body:{html:html2,stages:[{at:'2096-01-01T00:00:00.000Z',html:html1}]}});
  assert.equal(updated.status,200,JSON.stringify(updated.data));
  keys=await stageKeys();assert.equal(keys.length,1);refs=await stageRefs();
  const stageDKey=keys[0];
  assert.deepEqual(refs.map(row=>[row.scope_id,row.object_key]).sort(),[[stageCKey,second.key],[stageDKey,first.key]].sort(),'archived stage refs are retained alongside new current stage refs');
  const archived=(await call(env,site+'/versions',{token,project})).data.versions[0];
  const rolled=await call(env,site+'/rollback/'+archived.id,{method:'POST',token,project,body:{}});
  assert.equal(rolled.status,200,JSON.stringify(rolled.data));
  const restoredKeys=await stageKeys();assert.equal(restoredKeys.length,1);
  refs=await stageRefs();
  assert.deepEqual(refs.map(row=>[row.scope_id,row.object_key]).sort(),[[stageCKey,second.key],[stageDKey,first.key]].sort(),'rollback keeps restored current stage refs and archives the displaced stages refs');
  const removed=await call(env,site,{method:'DELETE',token,project});
  assert.equal(removed.status,200,JSON.stringify(removed.data));
  assert.equal((await stageRefs()).length,0,'deleting site removes all stage shadow references');
});

test('V1 runtime metadata: collect submissions own multi-value refs through insert and deletion; duplicate gets its own draft refs',async()=>{
  const env=createEnv(),{token}=await signUp(env,'media-collect-ref-owner'),project=await newProject(env,token,'Collect refs');
  const on=await call(env,'/api/projects/'+project+'/collect',{method:'POST',token,body:{action:'enable'}}),collectToken=on.data.form.token;
  async function collectUpload(n){
    const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,50+n])],'c.gif',{type:'image/gif'}));
    const res=await worker.fetch(new Request(API+'/api/collect/'+collectToken+'/image',{method:'POST',body:fd}),env),data=await res.json();
    assert.equal(res.status,201,JSON.stringify(data));return {url:data.url,key:data.url.slice('/media/'.length)};
  }
  const logo=await collectUpload(1),productImage=await collectUpload(2);
  const submitted=await call(env,'/api/collect/'+collectToken,{method:'POST',body:{name:'影子收集',contact:'QQ 123',logo:logo.url,products:[{name:'画集',price:'20',image:productImage.url}]}});
  assert.equal(submitted.status,201,JSON.stringify(submitted.data));
  const entry=(await env.DB.prepare('SELECT id FROM collect_entries WHERE project_id=?').bind(project).first());
  let refs=(await env.DB.prepare("SELECT owner_path,occurrence,object_key FROM media_object_references WHERE project_id=? AND scope='collect' AND scope_id=? ORDER BY owner_path,occurrence").bind(project,entry.id).all()).results;
  assert.deepEqual(refs.map(row=>[row.owner_path,row.occurrence,row.object_key]),[['logo',0,logo.key],['products.0.image',0,productImage.key]]);
  const removed=await call(env,'/api/projects/'+project+'/collect/entries/'+entry.id,{method:'DELETE',token});
  assert.equal(removed.status,200);
  assert.equal((await env.DB.prepare("SELECT COUNT(*) AS n FROM media_object_references WHERE project_id=? AND scope='collect'").bind(project).first()).n,0);

  const original=await upload(env,token,project,[71,73,70,56,57,97,61]);
  const initial=(await call(env,'/api/config',{token,project})).data;
  assert.equal((await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:initial.version,config:{...initial.config,cover:original.url,eventName:'Duplicate source'}}})).status,200);
  const duplicated=await call(env,'/api/projects/'+project+'/duplicate',{method:'POST',token});
  assert.equal(duplicated.status,201,JSON.stringify(duplicated.data));const copyId=duplicated.data.project.id;
  const copyRefs=(await env.DB.prepare("SELECT owner_path,occurrence,object_key FROM media_object_references WHERE project_id=? AND scope='draft' AND scope_id='current'").bind(copyId).all()).results;
  assert.deepEqual(copyRefs.map(row=>[row.owner_path,row.occurrence,row.object_key]),[['cover',0,original.key]]);
});
