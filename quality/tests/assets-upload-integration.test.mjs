import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

async function upload(env,token,project,bytes,name='asset.gif'){
  const fd=new FormData();fd.append('file',new File([bytes],name,{type:'image/gif'}));
  const res=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env);
  return{status:res.status,data:await res.json()};
}
test('gated upload registry dedupes identical bytes in one project while default upload stays unchanged',async()=>{
  const env=createEnv();env.ASSET_REGISTRY='1';const{token}=await signUp(env,'asset-upload-owner'),project=await newProject(env,token,'Asset upload');
  const bytes=new Uint8Array([71,73,70,56,57,97,1,2,3,4]),a=await upload(env,token,project,bytes),b=await upload(env,token,project,bytes),c=await upload(env,token,project,new Uint8Array([71,73,70,56,57,97,9,9]));
  assert.equal(a.status,201);assert.equal(a.data.assetId,b.data.assetId);assert.equal(a.data.url,b.data.url);assert.equal(b.data.deduped,true);assert.equal(c.data.assetId===a.data.assetId,false);assert.notEqual(c.data.url,a.data.url);
  const assets=await env.DB.prepare('SELECT * FROM assets').all(),media=await env.DB.prepare('SELECT * FROM project_media').all();assert.equal(assets.results.length,2);assert.equal(media.results.length,2);assert.equal(env.SITES.objects.size,2);
  const current=await call(env,'/api/config',{token,project}),saved=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:current.data.version,config:{eventName:'Asset draft',booths:[{id:'b1',products:[{id:'p1',image:a.data.url}]}]}}});
  assert.equal(saved.status,200);const refs=await env.DB.prepare('SELECT * FROM asset_references').all();assert.equal(refs.results.length,1);assert.equal(refs.results[0].asset_id,a.data.assetId);assert.equal(refs.results[0].owner_id,'booths.0.products.0.image');
  const published=await call(env,'/api/sites',{method:'POST',token,project,body:{html:'<!doctype html><html><body><h1>asset publish</h1><img src="'+a.data.url+'"></body></html>',slug:'asset-publish-test',title:'Asset publish'}});assert.equal(published.status,201,JSON.stringify(published.data));
  const publishedRefs=await env.DB.prepare("SELECT * FROM asset_references WHERE scope='published'").all();assert.equal(publishedRefs.results.length,1);assert.equal(publishedRefs.results[0].asset_id,a.data.assetId);assert.equal(publishedRefs.results[0].scope_id,published.data.site.id);
  const next=await call(env,'/api/config',{method:'PUT',token,project,body:{baseVersion:saved.data.version,config:{eventName:'Asset draft 2',booths:[]}}});assert.equal(next.status,200);
  const afterDraft=await env.DB.prepare('SELECT * FROM asset_references').all();assert.equal(afterDraft.results.filter(r=>r.scope==='draft').length,0,'removed draft image ref should be replaced');assert.equal(afterDraft.results.filter(r=>r.scope==='published').length,1,'published ref must survive draft edit');assert.equal((await env.DB.prepare('SELECT * FROM assets').all()).results.length,2,'assets are never deleted by reference refresh');
  const updated=await call(env,'/api/sites/'+published.data.site.id,{method:'PUT',token,project,body:{html:'<!doctype html><html><body><h1>asset publish v2</h1></body></html>',version:next.data.version}});assert.equal(updated.status,200,JSON.stringify(updated.data));
  const versionRefs=await env.DB.prepare("SELECT * FROM asset_references WHERE scope='version'").all();assert.equal(versionRefs.results.length,1);assert.equal(versionRefs.results[0].asset_id,a.data.assetId);
  const oldVersion=versionRefs.results[0].scope_id,rb1=await call(env,'/api/sites/'+published.data.site.id+'/rollback/'+oldVersion,{method:'POST',token,project});assert.equal(rb1.status,200,JSON.stringify(rb1.data));
  const latestBefore=(await env.DB.prepare('SELECT id FROM site_versions WHERE site_id=? ORDER BY rowid DESC LIMIT 1').bind(published.data.site.id).first()).id,rb2=await call(env,'/api/sites/'+published.data.site.id+'/rollback/'+latestBefore,{method:'POST',token,project});assert.equal(rb2.status,200,JSON.stringify(rb2.data));
  const rollbackRefs=await env.DB.prepare("SELECT * FROM asset_references WHERE scope='version'").all();assert.ok(rollbackRefs.results.length>=2);assert.ok(rollbackRefs.results.every(row=>row.asset_id===a.data.assetId));
  const removed=await call(env,'/api/sites/'+published.data.site.id,{method:'DELETE',token,project});assert.equal(removed.status,200,JSON.stringify(removed.data));
  const remaining=await env.DB.prepare('SELECT * FROM asset_references').all();assert.equal(remaining.results.length,0);assert.equal((await env.DB.prepare('SELECT * FROM assets').all()).results.length,2,'site deletion clears refs only; asset rows remain');
  const off=createEnv(),signed=await signUp(off,'asset-upload-off'),p=await newProject(off,signed.token,'Asset upload off');const x=await upload(off,signed.token,p,bytes),y=await upload(off,signed.token,p,bytes);
  assert.equal(x.status,201);assert.equal(x.data.assetId,undefined);assert.notEqual(x.data.url,y.data.url);assert.equal((await off.DB.prepare('SELECT * FROM assets').all()).results.length,0);
});
