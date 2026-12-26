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
    recordTrashTime: () => {},
    cloudIdOf: project => project.cloudProjectId || '',
    getPublishRecord: () => ({}),
    publishStorageKey: project => 'publish:' + project.id,
    deleteSite: async () => {},
    deleteCloudProject: async () => {},
    restoreCloudProject: async () => {},
    purgeCloudProject: async () => {},
    purgeLocalData: () => {},
    projectStorageKey: project => 'state:' + project.id,
    readLocalState: project => JSON.parse(localStorage.getItem('state:' + project.id) || 'null'),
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
    assert.ok(storage.has('state:copy-id'));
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

test('duplicateProjects reads an uncached cloud project and saves against the new revision', async () => {
  const previous = globalThis.localStorage;
  let saved, local;
  globalThis.localStorage = {getItem:()=>null,setItem:(key,value)=>{local=JSON.parse(value)}};
  try {
    const context = setup({overrides:{
      hasSession:()=>true,
      loadConfig:async id=>id==='prj_source'
        ? {config:{booths:[{id:'b'}],visitorSiteUrl:'https://old.example'},version:'source'}
        : {version:'target'},
      saveConfig:async args=>{saved=args}
    }});
    assert.equal(await context.actions.duplicateProjects([{id:'a',cloudProjectId:'prj_source',name:'A'}]),1);
    assert.equal(saved.baseVersion,'target');
    assert.equal(saved.projectId,'prj_new');
    assert.equal(saved.config.visitorSiteUrl,undefined);
    assert.deepEqual(saved.config.booths,[{id:'b'}]);
    assert.deepEqual(local,saved.config);
  } finally { globalThis.localStorage = previous; }
});

test('duplicateProjects uses cloud duplicate with a stable idempotency key when server helper is injected', async () => {
  const previous=globalThis.localStorage;let call=null,mapped=null,saved=null;
  globalThis.localStorage={getItem:()=>null,setItem:(key,value)=>{}};
  try{
    const context=setup({overrides:{
      hasSession:()=>true,
      loadConfig:async id=>id==='prj_source'?{config:{booths:[{id:'b'}]},version:'source'}:{config:{booths:[{id:'b'}]},version:'target'},
      saveConfig:async args=>{saved=args},
      duplicateProject:async(sourceId,key)=>{call={sourceId,key};return{id:'prj_copy',name:'A 副本'}},
      setCloudId:(...args)=>{mapped=args},
      ensureProject:async()=>{throw new Error('ensureProject should not be used for a clean cloud copy')}
    }});
    assert.equal(await context.actions.duplicateProjects([{id:'a',cloudProjectId:'prj_source',name:'A'}]),1);
    assert.equal(call.sourceId,'prj_source');assert.match(call.key,/^copy-copy-id$/);assert.deepEqual(mapped,['01-ip-only','copy-id','prj_copy']);assert.equal(saved.projectId,'prj_copy');
    const copied=context.projects().find(project=>project.id==='copy-id');assert.equal(copied.cloudProjectId,'prj_copy');assert.equal(copied.copyRequestKey,undefined);assert.equal(copied.pendingUpload,undefined);
  }finally{globalThis.localStorage=previous}
});

test('duplicateProjects keeps a large local draft when localStorage is full', async () => {
  const previous = globalThis.localStorage;
  globalThis.localStorage = {setItem(){throw Error('quota')},removeItem(key){assert.ok(writes.has(key))}};
  const writes = new Map();
  try {
    const context = setup({overrides:{
      readLocalState:async()=>({cover:'local-art'}),
      writeLargeState:async(key,value)=>writes.set(key,value)
    }});
    assert.equal(await context.actions.duplicateProjects([{id:'a',name:'A'}]),1);
    assert.equal(writes.get('state:copy-id').cover,'local-art');
  } finally { globalThis.localStorage = previous; }
});

for(const operation of ['restoreFromTrash','purgeFromTrash']){
  test(operation+' completes only local rows while signed out',async t=>{
    const messages=[],removed=[];
    const oldAlert=globalThis.alert,oldConfirm=globalThis.confirm;
    t.after(()=>{globalThis.alert=oldAlert;globalThis.confirm=oldConfirm});
    globalThis.alert=message=>messages.push(message);
    globalThis.confirm=()=>true;
    const trash=[{id:'local',name:'Local'},{id:'remote',name:'Remote',cloudProjectId:'prj_remote'}];
    const context=setup({trash,overrides:{purgeLocalData:p=>removed.push(p.id)}});
    await context.actions[operation](trash);
    assert.deepEqual(context.trash(),[trash[1]]);
    assert.deepEqual([...context.binSelected],['remote']);
    assert.deepEqual(context.projects().map(p=>p.id),operation==='restoreFromTrash'?['local']:[]);
    assert.deepEqual(removed,operation==='purgeFromTrash'?['local']:[]);
    assert.equal(messages.length,1);
    assert.match(messages[0],/Remote/);
  });
}

test('startup only purges expired entries present at startup',async()=>{
  const trash=['expired','pending','new'].map(id=>({id,deletedAt:'2025-01-01'}));
  const context=setup({trash,overrides:{daysLeft:p=>p.id==='pending'?null:0}});
  await context.actions.purgeExpiredTrash(new Set(['expired','pending']));
  assert.deepEqual(context.trash().map(p=>p.id),['pending','new']);
});

test('expiry while signed out leaves cloud projects pending without a dialog',async()=>{
  const context=setup({trash:[{id:'remote',deletedAt:'2025-01-01'}],overrides:{
    daysLeft:()=>0,cloudIdOf:()=> 'prj_remote'
  }});
  await context.actions.purgeExpiredTrash();
  assert.equal(context.trash().length,1);
  assert.equal(context.calls.renderBin,0);
});
