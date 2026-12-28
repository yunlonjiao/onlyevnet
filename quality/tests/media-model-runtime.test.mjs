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
