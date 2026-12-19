import { test } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key)
};

const { loadStudioProject } = await import(new URL('../../studio/editor/studio-storage.js', import.meta.url));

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

test('studio and backups share project keys while preview and default retain legacy names', async () => {
  const {studioKeys} = await import('../../studio/editor/project-keys.js');
  const {projectStateKey,projectPublishKey} = await import('../../admin/project-backup.js');
  assert.deepEqual(studioKeys('01','p',false), {
    state:projectStateKey('01','p'),publish:projectPublishKey('01','p')
  });
  assert.equal(studioKeys('01','default',false).state,'onlyevent-studio-v8:01:iframe');
  assert.equal(projectStateKey('01','default'),'onlyevent-studio-v8:01:default:iframe');
  assert.equal(studioKeys('01','p',true).state,'onlyevent-preview-scratch:01');
});

test('an earlier IndexedDB save finishes before a newer local write and cannot mark it synced', async () => {
  const {createSaveController} = await import('../../studio/editor/studio-save.js');
  const started = Promise.withResolvers(), first = Promise.withResolvers(), done = Promise.withResolvers();
  const calls = [];
  const status = {};
  let current = 'large';
  const save = createSaveController({
    storageKey:'project', getState:()=>current, saveStateEl:status,
    syncContentCounts(){}, syncStudioIdentity(){}, syncAdminProject(){},
    scheduleCloudSync(){ calls.push('sync'); done.resolve(); },
    async writeState(key, state) {
      calls.push(state);
      if (state === 'large') { started.resolve(); await first.promise; return 'indexeddb'; }
      return 'local';
    }
  });
  save();
  await started.promise;
  current = 'new';
  save();
  await new Promise(resolve=>setTimeout(resolve,220));
  assert.deepEqual(calls,['large']);
  first.resolve();
  await done.promise;
  assert.deepEqual(calls,['large','new','sync']);
  assert.equal(status.textContent,'已保存');
});

test('flush shares the current write, drains a second edit and cancels the debounce',async()=>{
  const {createSaveController}=await import('../../studio/editor/studio-save.js');
  const first=Promise.withResolvers(), started=Promise.withResolvers();
  let state='one';
  const saved=[];
  const save=createSaveController({
    getState:()=>state,storageKey:'draft',saveStateEl:{},syncContentCounts(){},syncStudioIdentity(){},
    syncAdminProject(){},scheduleCloudSync(){},
    async writeState(key,value){
      if(value==='one'){started.resolve();await first.promise;}
      saved.push(value);
      return 'local';
    }
  });
  save();
  const initial=save.flush();
  assert.equal(initial,save.flush());
  await started.promise;
  state='two';
  save();
  const final=save.flush();
  first.resolve();
  await final;
  assert.deepEqual(saved,['one','two']);
  await new Promise(resolve=>setTimeout(resolve,220));
  assert.deepEqual(saved,['one','two']);
});

test('finish follows edits made during a slow write without requiring another flush',async()=>{
  const {createSaveController}=await import('../../studio/editor/studio-save.js');
  const started=Promise.withResolvers(),release=Promise.withResolvers();
  let state='first';
  const events=[];
  const save=createSaveController({
    getState:()=>state,storageKey:'draft',saveStateEl:{},syncContentCounts(){},syncStudioIdentity(){},
    syncAdminProject(){},scheduleCloudSync(){events.push('synced');},
    async writeState(key,value){
      events.push(value);
      if(value==='first'){started.resolve();await release.promise;}
      return 'indexeddb';
    }
  });
  save();
  const done=save.finish();
  await started.promise;
  state='second';
  save();
  release.resolve();
  assert.equal(await done,true);
  assert.deepEqual(events,['first','second','synced']);
});

test('finish distinguishes a failed write from completion until the next edit succeeds',async t=>{
  const {createSaveController}=await import('../../studio/editor/studio-save.js');
  t.mock.method(console,'error',()=>{});
  let attempts=0, synced=0;
  const save=createSaveController({
    getState:()=>({}),storageKey:'draft',saveStateEl:{},syncContentCounts(){},syncStudioIdentity(){},
    syncAdminProject(){},scheduleCloudSync(){synced++;},
    async writeState(){
      if(++attempts===1)throw Error('quota');
      return 'local';
    }
  });
  save();
  assert.equal(await save.finish(),false);
  assert.equal(synced,0);
  assert.equal(save.isSaved(),false);
  assert.equal(await save.finish(),false);
  assert.equal(attempts,1);
  save();
  assert.equal(await save.finish(),true);
  assert.equal(save.isSaved(),true);
  assert.equal(attempts,2);
  assert.equal(synced,1);
});
