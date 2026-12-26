import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';
import {createOrReuseAsset} from '../../cloud/src/media/assets.js';

async function originalAsset(env,token,project){
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1,2])],'original.gif',{type:'image/gif'}));
  const res=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env),data=await res.json();assert.equal(res.status,201);return data;
}
async function variantUpload(env,token,project,assetId,width,bytes=new Uint8Array([82,73,70,70,87,69,66,80])){
  const fd=new FormData();fd.append('width',String(width));fd.append('file',new File([bytes],'w'+(width||480)+'.webp',{type:'image/webp'}));
  return worker.fetch(new Request(API+'/api/projects/'+project+'/assets/'+assetId+'/variants',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env);
}
test('gated asset variant endpoint stores one 480px WebP variant and serves it via media key',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';const{token}=await signUp(env,'variant-upload-owner'),project=await newProject(env,token,'Variants'),original=await originalAsset(env,token,project);
  const response=await variantUpload(env,token,project,original.assetId,480),data=await response.json();assert.equal(response.status,201);assert.equal(data.assetId,original.assetId);assert.equal(data.width,480);assert.equal(data.format,'webp');assert.equal(data.status,'ready');assert.match(data.url,/^\/media\/variants\//);assert.equal(data.bytes,8);
  const rows=await env.DB.prepare('SELECT * FROM asset_variants WHERE asset_id=?').bind(original.assetId).all();assert.equal(rows.results.length,1);assert.equal(rows.results[0].width,480);assert.equal(rows.results[0].status,'ready');
  const served=await worker.fetch(new Request('https://convention-publisher.onlyevents.workers.dev'+data.url),env);assert.equal(served.status,200);assert.equal(served.headers.get('content-type'),'image/webp');assert.deepEqual(new Uint8Array(await served.arrayBuffer()),new Uint8Array([82,73,70,70,87,69,66,80]));
  const regenerated=await variantUpload(env,token,project,original.assetId,480,new Uint8Array([82,73,70,70,87,69,66,80,9])),regeneratedData=await regenerated.json();assert.equal(regenerated.status,201);assert.notEqual(regeneratedData.url,data.url,'different variant bytes must use a different immutable URL');assert.equal((await env.DB.prepare('SELECT * FROM asset_variants WHERE asset_id=?').bind(original.assetId).all()).results.length,2);assert.ok(env.SITES.objects.has(regeneratedData.url.slice('/media/'.length)),'new version object exists');
  const current=await call(env,'/api/config',{token,project}),saved=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:current.data.version,config:{eventName:'Variants',booths:[{id:'b1',products:[{id:'p1',image:original.url,imageThumb:data.url}]}]}}});assert.equal(saved.status,200);
  await createOrReuseAsset(env,{id:'asset-unused-history',projectId:project,contentHash:'unused-history-hash',originalKey:'uploads/'+token+'/unused.webp',bytes:1,mimeType:'image/webp',createdAt:'2026-01-01T00:00:00Z'});
  const duplicated=await call(env,'/api/projects/'+project+'/duplicate',{method:'POST',token});assert.equal(duplicated.status,201,JSON.stringify(duplicated.data));const newId=duplicated.data.project.id;
  const newAssets=(await env.DB.prepare('SELECT * FROM assets WHERE project_id=?').bind(newId).all()).results,newVariants=(await env.DB.prepare('SELECT v.* FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE a.project_id=?').bind(newId).all()).results,newRefs=(await env.DB.prepare("SELECT owner_id FROM asset_references WHERE project_id=? AND scope='draft' ORDER BY owner_id").bind(newId).all()).results,newMedia=(await env.DB.prepare('SELECT object_key FROM project_media WHERE project_id=?').bind(newId).all()).results;
  assert.equal(newAssets.length,1);assert.equal(newAssets[0].original_key,original.url.slice('/media/'.length));assert.equal(newVariants.length,1);assert.equal(newVariants[0].width,480);assert.equal(newVariants[0].object_key,data.url.slice('/media/'.length));assert.deepEqual(newRefs.map(row=>row.owner_id),['booths.0.products.0.image','booths.0.products.0.imageThumb']);assert.ok(newMedia.some(row=>row.object_key===newVariants[0].object_key));
  const wrongWidth=await variantUpload(env,token,project,original.assetId,400),bad=await wrongWidth.json();assert.equal(wrongWidth.status,400);assert.match(bad.error,/480/);
});
test('duplicate reports explicit failure and removes half-created project when asset copy throws',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';const{token}=await signUp(env,'variant-failure-owner'),project=await newProject(env,token,'Failure source'),original=await originalAsset(env,token,project),current=await call(env,'/api/config',{token,project});await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:current.data.version,config:{eventName:'Failure source',image:original.url}}});const before=(await env.DB.prepare('SELECT COUNT(*) AS n FROM projects').first()).n;
  const prepare=env.DB.prepare.bind(env.DB);env.DB.prepare=function(sql){if(String(sql).includes('INSERT OR IGNORE INTO assets'))return{bind(){return{run:async()=>{throw new Error('injected asset failure')}}}};return prepare(sql)};
  try{const response=await call(env,'/api/projects/'+project+'/duplicate',{method:'POST',token}),data=response.data;assert.equal(response.status,500);assert.equal(data.code,'DUPLICATE_ASSET_COPY_FAILED');assert.match(data.error,/复制未完成/);assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM projects').first()).n,before,'half-created duplicate must be rolled back');assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM assets').first()).n,1)}finally{env.DB.prepare=prepare}
});
test('asset variant endpoint is disabled unless ASSET_REGISTRY=1',async()=>{
  const env=createEnv(),{token}=await signUp(env,'variant-off-owner'),project=await newProject(env,token,'Off');const response=await variantUpload(env,token,project,'missing',480);assert.equal(response.status,409);assert.match((await response.json()).error,/尚未启用/);
});
test('project duplicate honors Idempotency-Key and returns the same ready copy',async()=>{
  const env=createEnv(),{token}=await signUp(env,'duplicate-idempotency-owner'),project=await newProject(env,token,'Idempotency source'),headers={'Idempotency-Key':'copy-request-12345'};
  const first=await call(env,'/api/projects/'+project+'/duplicate',{method:'POST',token,headers}),second=await call(env,'/api/projects/'+project+'/duplicate',{method:'POST',token,headers});
  assert.equal(first.status,201,JSON.stringify(first.data));assert.equal(second.status,200,JSON.stringify(second.data));assert.equal(second.data.reused,true);assert.equal(second.data.project.id,first.data.project.id);assert.equal((await env.DB.prepare('SELECT COUNT(*) AS n FROM projects').first()).n,2);assert.equal((await env.DB.prepare('SELECT status FROM project_copy_operations WHERE request_key=?').bind('copy-request-12345').first()).status,'ready');
});
