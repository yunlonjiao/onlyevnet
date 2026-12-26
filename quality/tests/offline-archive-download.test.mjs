import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

test('authenticated organizer can download complete offline ZIP for published site',async()=>{
  const env=createEnv(),{token}=await signUp(env,'archive-download-owner'),project=await newProject(env,token,'Archive download');
  const bytes=new Uint8Array([71,73,70,56,57,97,1,2,3]),fd=new FormData();fd.append('file',new File([bytes],'poster.gif',{type:'image/gif'}));
  const uploaded=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env),media=await uploaded.json();assert.equal(uploaded.status,201);
  const published=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'archive-download-site',title:'Archive',html:'<!doctype html><html><head><title>公开活动</title></head><body><img src="'+media.url+'"><p>公开介绍</p></body></html>'}});assert.equal(published.status,201,JSON.stringify(published.data));
  const response=await worker.fetch(new Request(API+'/api/projects/'+project+'/archive',{headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env),zip=new Uint8Array(await response.arrayBuffer());
  assert.equal(response.status,200);assert.equal(response.headers.get('content-type'),'application/zip');assert.match(response.headers.get('content-disposition'),/^attachment; filename="onlyevent-offline-archive-download-site-\d{4}-\d{2}-\d{2}\.zip"$/);
  assert.equal(new DataView(zip.buffer).getUint32(0,true),0x04034b50);const text=new TextDecoder().decode(zip);for(const name of ['manifest.json','index.html','source.html','assets/'+media.url.slice('/media/'.length)])assert.ok(text.includes(name),'zip should contain '+name);assert.ok(text.includes('"source": "source.html"'));assert.ok(!text.includes('password_hash'));
  env.SITES.objects.delete(media.url.slice('/media/'.length));
  const missing=await worker.fetch(new Request(API+'/api/projects/'+project+'/archive',{headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env),data=await missing.json();assert.equal(missing.status,409);assert.equal(data.code,'ARCHIVE_MEDIA_MISSING');assert.deepEqual(data.missing,[media.url.slice('/media/'.length)]);
});
test('archive download requires authenticated project and published site',async()=>{
  const env=createEnv(),{token}=await signUp(env,'archive-download-empty'),project=await newProject(env,token,'No site');const response=await worker.fetch(new Request(API+'/api/projects/'+project+'/archive',{headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env);assert.equal(response.status,404);assert.match((await response.json()).error,/发布/);
  const anonymous=await worker.fetch(new Request(API+'/api/projects/'+project+'/archive',{headers:{'x-onlyevent-project':project}}),env);assert.equal(anonymous.status,401);
});
