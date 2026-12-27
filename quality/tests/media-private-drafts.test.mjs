import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnv} from '../../cloud/scripts/fake-env.mjs';
import worker from '../../cloud/src/worker.js';
import {API,call,signUp,newProject} from '../../cloud/scripts/worker-fixture.mjs';

test('gated private draft media requires project access until referenced by an active published page',async()=>{
  const env=createEnv();env.MEDIA_PRIVATE_DRAFTS='1';const{token}=await signUp(env,'private-media-owner'),other=await signUp(env,'private-media-other'),project=await newProject(env,token,'Private media');
  const fd=new FormData();fd.append('file',new File([new Uint8Array([71,73,70,56,57,97,1])],'draft.gif',{type:'image/gif'}));
  const up=await worker.fetch(new Request(API+'/api/upload',{method:'POST',body:fd,headers:{authorization:'Bearer '+token,'x-onlyevent-project':project}}),env),media=await up.json();assert.equal(up.status,201);
  const get=(tok)=>worker.fetch(new Request(API+media.url,{headers:tok?{authorization:'Bearer '+tok}:{}}),env);
  assert.equal((await get()).status,404,'anonymous draft draft media must not be public');assert.equal((await get(other.token)).status,404,'unrelated account must not read draft');assert.equal((await get(token)).status,200,'project member can preview draft');
  const pub=await call(env,'/api/sites',{method:'POST',token,project,body:{slug:'private-media-site',title:'Private media',html:'<!doctype html><img src="'+media.url+'">'}});assert.equal(pub.status,201,JSON.stringify(pub.data));
  const response=await get();assert.equal(response.status,200,'published referenced media is public');assert.match(response.headers.get('cache-control'),/public/);
});
