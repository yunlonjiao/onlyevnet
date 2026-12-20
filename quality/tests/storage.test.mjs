import { test } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key)
};

const { loadStudioProject, loadStudioProjectAsync, persistStudioProject } = await import(new URL('../../v8/editor/studio-storage.js', import.meta.url));

const base = {
  storageKey: 'studio:iframe',
  legacyDefaultKey: 'studio:default:iframe',
  legacyStorageKey: 'studio:legacy:iframe',
  projectId: 'default',
  templateId: '01-ip-only',
  defaultTemplateId: '01-ip-only',
  embedPreview: false
};

test('startup migrates the retired default storage key once', () => {
  store.clear();
  store.set('studio:default:iframe', '{"eventName":"old"}');
  const result = loadStudioProject(base);
  assert.equal(result.raw, '{"eventName":"old"}');
  assert.equal(store.get('studio:iframe'), '{"eventName":"old"}');
  assert.equal(store.has('studio:default:iframe'), false);
});

test('embed preview clears scratch state and does not read project state', () => {
  store.clear();
  store.set('studio:iframe', '{"eventName":"scratch"}');
  const result = loadStudioProject({ ...base, embedPreview: true });
  assert.equal(result.raw, null);
  assert.equal(store.has('studio:iframe'), false);
});

test('legacy storage is only a fallback for the default template', () => {
  store.clear();
  store.set('studio:legacy:iframe', '{"eventName":"legacy"}');
  const hit = loadStudioProject(base);
  assert.equal(hit.raw, '{"eventName":"legacy"}');
  const miss = loadStudioProject({ ...base, templateId: '02-scrapbook' });
  assert.equal(miss.raw, null);
});

const key=base.storageKey;
const large={eventName:'new',image:'x'.repeat(5*1024*1024)};

test('a slow IndexedDB snapshot wins over the old cache and retired default',async()=>{
  store.clear();
  store.set(key,'old');
  store.set(base.legacyDefaultKey,'retired');
  let snapshot;
  await persistStudioProject(key,large,()=>true,async(k,value)=>{
    assert.equal(store.get(k),'old');
    snapshot=value;
  });
  assert.equal(store.has(key),false);
  globalThis.indexedDB={open(){
    const request={result:{transaction:()=>({objectStore:()=>({get(){
      const read={result:{value:snapshot}};
      setTimeout(()=>read.onsuccess(),300);
      return read;
    }})})}};
    queueMicrotask(()=>request.onsuccess());
    return request;
  }};
  const result=await loadStudioProjectAsync(base);
  assert.equal(result.source,'indexeddb');
  assert.equal(JSON.parse(result.raw).eventName,'new');
  delete globalThis.indexedDB;
});

test('failed large writes preserve the last committed snapshot',async()=>{
  store.clear();
  store.set(key,'old');
  await assert.rejects(persistStudioProject(key,large,()=>true,async()=>{throw Error('abort')}),/LOCAL_STORAGE_TOO_LARGE/);
  assert.equal(store.get(key),'old');
});

test('a superseded write cannot remove the next revision',async()=>{
  store.clear();
  const result=await persistStudioProject(key,large,()=>false,async()=>store.set(key,'next'));
  assert.equal(result,null);
  assert.equal(store.get(key),'next');
});

test('another tab replacing local state stops fallback cleanup',async()=>{
  store.clear();
  store.set(key,'old');
  await assert.rejects(persistStudioProject(key,large,()=>true,async()=>store.set(key,'other')),/LOCAL_PROJECT_CHANGED/);
  assert.equal(store.get(key),'other');
});

test('retired defaults cannot replace the current project',()=>{
  store.clear();
  store.set(key,'current');
  store.set(base.legacyDefaultKey,'old');
  assert.equal(loadStudioProject(base).raw,'current');
});

test('migration retains the original if local storage is full',t=>{
  store.clear();
  store.set(base.legacyDefaultKey,'original');
  t.mock.method(localStorage,'setItem',()=>{throw Error('quota')});
  assert.equal(loadStudioProject(base).raw,'original');
  assert.equal(store.get(base.legacyDefaultKey),'original');
});

test('quota fallback snapshots the content before the live editor changes',async t=>{
  store.clear();
  store.set(key,'old');
  t.mock.method(localStorage,'setItem',()=>{throw Error('quota')});
  const live={eventName:'first'};
  const result=await persistStudioProject(key,live,()=>true,async(k,snapshot)=>{
    live.eventName='second';
    assert.equal(snapshot.eventName,'first');
  });
  assert.equal(result,'indexeddb');
  assert.equal(store.has(key),false);
});
