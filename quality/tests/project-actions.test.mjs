import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjectActions} from '../../admin/project-actions.js';

function setup({projects = [], trash = [], overrides = {}} = {}) {
  let currentProjects = [...projects];
  let currentTrash = [...trash];
  const selected = new Set(['a']);
  const binSelected = new Set(trash.map(project => project.id));
  const calls = {renderProjects: 0, renderBin: 0};
  const actions = createProjectActions({
    getProjects: () => currentProjects,
    commitProjects: next => { currentProjects = next; },
    getTrash: () => currentTrash,
    commitTrash: next => { currentTrash = next; },
    selected,
    binSelected,
    renderProjects: () => { calls.renderProjects++; },
    renderBin: () => { calls.renderBin++; },
    currentSearch: () => '',
    daysLeft: () => 30,
    cloudIdOf: project => project.cloudProjectId || '',
    getPublishRecord: () => ({}),
    publishStorageKey: project => 'publish:' + project.id,
    deleteSite: async () => {},
    deleteCloudProject: async () => {},
    restoreCloudProject: async () => {},
    purgeCloudProject: async () => {},
    purgeLocalData: () => {},
    projectStorageKey: project => 'state:' + project.id,
    copyCost: () => {},
    ensureProject: async () => 'prj_new',
    saveConfig: async () => {},
    hasSession: () => false,
    uid: () => 'copy-id',
    defaultTemplateId: '01-ip-only',
    ...overrides
  });
  return {
    actions,
    selected,
    binSelected,
    calls,
    projects: () => currentProjects,
    trash: () => currentTrash
  };
}

test('duplicateProjects copies local state and appends a draft', async () => {
  const previousStorage = globalThis.localStorage;
  const previousAlert = globalThis.alert;
  const storage = new Map([
    ['state:a', JSON.stringify({eventName: 'A', templateId: '01-ip-only'})]
  ]);
  globalThis.localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key)
  };
  globalThis.alert = () => {};
  try {
    const context = setup({projects: [{id: 'a', name: 'A', templateId: '01-ip-only'}]});
    const count = await context.actions.duplicateProjects([{id: 'a', name: 'A', templateId: '01-ip-only'}]);
    assert.equal(count, 1);
    assert.equal(context.projects().length, 2);
    assert.ok(storage.has('onlyevent-studio-v8:01-ip-only:copy-id:iframe'));
    assert.equal(context.selected.size, 0);
    assert.equal(context.calls.renderProjects, 1);
  } finally {
    globalThis.localStorage = previousStorage;
    globalThis.alert = previousAlert;
  }
});

test('moveToTrash moves a project and clears the selection', async () => {
  const previousConfirm = globalThis.confirm;
  globalThis.confirm = () => true;
  try {
    const context = setup({projects: [{id: 'a', name: 'A', templateId: '01-ip-only'}]});
    await context.actions.moveToTrash([context.projects()[0]]);
    assert.equal(context.projects().length, 0);
    assert.equal(context.trash().length, 1);
    assert.equal(context.trash()[0].deletedAt !== undefined, true);
    assert.equal(context.selected.size, 0);
    assert.equal(context.calls.renderProjects, 1);
  } finally {
    globalThis.confirm = previousConfirm;
  }
});

test('restoreFromTrash restores the project and clears bin selection', async () => {
  const context = setup({
    trash: [{id: 'a', name: 'A', templateId: '01-ip-only', deletedAt: new Date().toISOString()}]
  });
  await context.actions.restoreFromTrash([context.trash()[0]]);
  assert.equal(context.projects().length, 1);
  assert.equal(context.trash().length, 0);
  assert.equal(context.binSelected.size, 0);
  assert.equal(context.calls.renderBin, 1);
  assert.equal(context.calls.renderProjects, 1);
});

test('copy writes against the destination version and retains a failed draft', async t=>{
  const old=globalThis.localStorage;
  t.after(()=>{globalThis.localStorage=old});
  t.mock.method(console,'warn',()=>{});
  const cache=new Map([['state:a','{"eventName":"A"}']]);
  globalThis.localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v)};
  const writes=[];
  const source={id:'a',name:'A',templateId:'01-ip-only'};
  const context=setup({projects:[source],overrides:{
    hasSession:()=>true,
    loadConfig:async id=>({version:'revision-'+id}),
    saveConfig:async payload=>{writes.push(payload);throw Object.assign(Error('conflict'),{status:409})}
  }});
  await context.actions.duplicateProjects([source]);
  assert.equal(writes.length,1);
  assert.equal(writes[0].baseVersion,'revision-prj_new');
  assert.equal(writes[0].config.projectId,'copy-id');
  const copy=context.projects()[1];
  assert.equal(copy.pendingUpload,true);
  assert.equal(copy.uploadBase.version,'revision-prj_new');
  assert.ok(cache.has('onlyevent-studio-v8:01-ip-only:copy-id:iframe'));
});
