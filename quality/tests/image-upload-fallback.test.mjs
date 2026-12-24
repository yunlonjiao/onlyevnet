import test from 'node:test';
import assert from 'node:assert/strict';
import {createCroppedImageStore} from '../../studio/editor/studio-cropped-image.js';

function createStore(overrides={}){
  const calls={toasts:[],uploads:[],dataUrls:0};
  const store=createCroppedImageStore({
    cloudAvailable:()=>true,
    getTemplateId:()=> '01-ip-only',
    getProjectId:()=> 'local-project',
    getEventName:()=> 'Test Event',
    ensureCloudProjectFor:async()=> 'prj_cloud',
    uploadCloudImage:async(args)=>{calls.uploads.push(args);return '/media/uploads/user/image.png'},
    toast:text=>calls.toasts.push(text),
    blobToDataUrl:async()=>{calls.dataUrls++;return 'data:image/png;base64,AAAA'},
    ...overrides
  });
  return {store,calls};
}

test('DATA08 image upload failure falls back locally with explicit feedback and preserves call context',async()=>{
  const {store,calls}=createStore({uploadCloudImage:async args=>{calls.uploads.push(args);throw new Error('offline')}});
  const blob=new Blob([new Uint8Array([71,73,70,56,57,97])],{type:'image/gif'});
  const result=await store(blob);
  assert.equal(result,'data:image/png;base64,AAAA');
  assert.equal(calls.dataUrls,1);
  assert.deepEqual(calls.toasts,['云端上传失败，图片已保存在本机']);
  assert.equal(calls.uploads.length,1);
  assert.equal(calls.uploads[0].projectId,'prj_cloud');
  assert.equal(calls.uploads[0].blob,blob);
});

test('successful cloud upload returns cloud URL without local fallback',async()=>{
  const {store,calls}=createStore();
  const result=await store(new Blob(['x'],{type:'image/png'}));
  assert.equal(result,'/media/uploads/user/image.png');
  assert.equal(calls.dataUrls,0);
  assert.deepEqual(calls.toasts,[]);
});

test('signed-out/offline path stores local data URL without attempting upload',async()=>{
  const {store,calls}=createStore({cloudAvailable:()=>false});
  const result=await store(new Blob(['x'],{type:'image/png'}));
  assert.equal(result,'data:image/png;base64,AAAA');
  assert.equal(calls.uploads.length,0);
});

test('cloud project ensure failure also falls back locally',async()=>{
  const {store,calls}=createStore({ensureCloudProjectFor:async()=>{throw new Error('ensure failed')}});
  const result=await store(new Blob(['x'],{type:'image/png'}));
  assert.equal(result,'data:image/png;base64,AAAA');
  assert.equal(calls.uploads.length,0);
  assert.equal(calls.toasts[0],'云端上传失败，图片已保存在本机');
});
