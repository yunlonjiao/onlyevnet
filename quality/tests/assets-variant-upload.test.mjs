import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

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
  const wrongWidth=await variantUpload(env,token,project,original.assetId,400),bad=await wrongWidth.json();assert.equal(wrongWidth.status,400);assert.match(bad.error,/480/);
});
test('asset variant endpoint is disabled unless ASSET_REGISTRY=1',async()=>{
  const env=createEnv(),{token}=await signUp(env,'variant-off-owner'),project=await newProject(env,token,'Off');const response=await variantUpload(env,token,project,'missing',480);assert.equal(response.status,409);assert.match((await response.json()).error,/尚未启用/);
});
