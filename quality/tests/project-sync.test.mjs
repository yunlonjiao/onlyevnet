import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjectSync} from '../../admin/project-sync.js';
import {projectStateKey} from '../../studio/editor/project-keys.js';

for (const pending of ['source','target','shared','none']) {
  test('remote template switch with pending draft on '+pending,async()=>{
    const previous=globalThis.localStorage;
    const source='01-ip-only', target='02-scrapbook';
    const local={id:'local',cloudProjectId:'prj_a',templateId:source};
    let projects=[local];
    const keys={source:projectStateKey(source,local.id),target:projectStateKey(target,local.id),shared:'onlyevent-project-body-v1:local'};
    const data=new Map([[keys.source,'old source'],[keys.target,'old target']]);
    if(pending!=='none') data.set(keys[pending]+':dirty','1');
    const before=new Map(data);
    const links=[];
    globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
    try {
      const sync=createProjectSync({
        session:()=>true,getProjects:()=>projects,commitProjects:next=>{projects=next;},
        getTrash:()=>[],getTemplateIds:()=>[source,target],
        listProjects:async()=>[{id:'prj_a',templateId:target}],
        loadConfig:async()=>({config:{templateId:target,eventName:'Remote'}}),
        setCloudId:(...args)=>links.push(args),getCloudId:()=>''
      });
      const result=await sync.pullProjects();
      assert.equal(sync.report().failed,0);
      if(pending==='none'){
        assert.equal(result.switched,1);
        assert.deepEqual(projects,[{...local,templateId:target}]);
        assert.deepEqual(links,[[target,'local','prj_a']]);
        assert.equal(projectStateKey(source,local.id),projectStateKey(target,local.id));
        assert.equal(JSON.parse(data.get(projectStateKey(target,local.id))).eventName,'Remote');
      } else {
        assert.equal(result.switched,0);
        assert.deepEqual(projects,[local]);
        assert.deepEqual(links,[]);
        assert.deepEqual(data,before);
      }
    } finally {globalThis.localStorage=previous;}
  });
}

function makeSync({projects, states = {}, remoteIds = new Set()}) {
  const trash = [];
  const saved = [];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: next => { projects.splice(0, projects.length, ...next); },
    getTrash: () => trash,
    commitTrash: next => trash.splice(0, trash.length, ...next),
    listTrash: async () => [{id: 'prj_deleted', name: '已删除', templateId: '01-ip-only', deletedAt: '2026-01-01'}],
    loadConfig: async id => ({version: 'v1', project: {id}}),
    saveConfig: async payload => { saved.push(payload); return {version: 'v2'}; },
    ensureProject: async ({projectId}) => 'prj_' + projectId,
    getCloudId: () => '',
    setCloudId: () => {},
    readLocalState: project => states[project.id] || null,
    defaultTemplateId: '01-ip-only'
  });
  return {sync, trash, saved, remoteIds};
}

test('uploads local projects through the idempotent cloud endpoint', async () => {
  const projects = [{id: 'local-a', name: 'A', templateId: '01-ip-only'}];
  const {sync, saved} = makeSync({projects, states: {'local-a': {eventName: 'A'}}});
  const report = await sync.uploadLocalProjects(new Set());
  assert.equal(report.uploaded, 1);
  assert.equal(report.failed, 0);
  assert.equal(projects.length, 0);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].config.templateId, '01-ip-only');
});

test('does not re-upload a project already present in the cloud list', async () => {
  const projects = [{id: 'local-a', cloudProjectId: 'prj_a', templateId: '01-ip-only'}];
  const {sync, saved} = makeSync({projects, remoteIds: new Set(['prj_a']), states: {'local-a': {}}});
  const report = await sync.uploadLocalProjects(new Set(['prj_a']));
  assert.equal(report.already, 1);
  assert.equal(report.uploaded, 0);
  assert.equal(saved.length, 0);
});

test('reports local projects without data instead of silently skipping them', async () => {
  const projects = [{id: 'ghost', name: 'ghost', templateId: '01-ip-only'}];
  const {sync} = makeSync({projects, states: {}});
  const report = await sync.uploadLocalProjects(new Set());
  assert.equal(report.noState, 1);
  assert.equal(report.uploaded, 0);
});

test('pulls trash records and removes duplicates', async () => {
  const projects = [];
  const {sync, trash} = makeSync({projects});
  assert.equal(await sync.pullTrash(), 1);
  assert.equal(trash.length, 1);
  trash[0].deletedAt='2025-01-01';
  assert.equal(await sync.pullTrash(), 0);
  assert.equal(trash[0].deletedAt,'2026-01-01');
  assert.equal(trash.length, 1);
});

test('publication sync preserves a cached link on failure and follows confirmed remote changes',async t=>{
  const before=globalThis.localStorage;
  const old='https://old.onlyevent.cn';
  const data=new Map([['pub',JSON.stringify({siteId:'site',url:old,slug:'old',publishedAt:'v1'})]]);
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  t.after(()=>{globalThis.localStorage=before;});
  t.mock.method(console,'warn',()=>{});
  const item={id:'cloud',templateId:'01-ip-only',siteId:'site',visitorSiteUrl:'https://new.onlyevent.cn',publishedAt:'v2'};
  let projects=[{id:'local',cloudProjectId:item.id,templateId:item.templateId,siteUrl:old,status:'published'}];
  const sync=createProjectSync({
    session:()=>true,getProjects:()=>projects,commitProjects:next=>{projects=next;},getTrash:()=>[],
    listProjects:async()=>[item],getTemplateIds:()=>[item.templateId],
    publishKeyFor:()=> 'pub',getSite:async()=>{throw new Error('offline');}
  });
  assert.equal((await sync.pullProjects()).publications,0);
  assert.equal(projects[0].siteUrl,old);
  assert.equal(JSON.parse(data.get('pub')).slug,'old');
  item.siteSlug='new';
  assert.equal((await sync.pullProjects()).publications,1);
  assert.equal(projects[0].siteUrl,item.visitorSiteUrl);
  assert.equal(JSON.parse(data.get('pub')).slug,'new');
  item.publishedAt='v3';
  assert.equal((await sync.pullProjects()).publications,1);
  assert.equal(JSON.parse(data.get('pub')).publishedAt,'v3');
  assert.equal((await sync.pullProjects()).publications,0);
  Object.assign(item,{siteId:null,siteSlug:null,visitorSiteUrl:'',publishedAt:null});
  assert.equal((await sync.pullProjects()).publications,1);
  assert.equal(projects[0].status,'draft');
  assert.equal(projects[0].siteUrl,'');
  assert.equal(data.has('pub'),false);
});

test('pullProjects merges a cloud project into the local list', async () => {
  const previous = globalThis.localStorage;
  globalThis.localStorage = {_d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }};
  const projects = [];
  try {
    const sync = createProjectSync({
      session: () => true,
      getProjects: () => projects,
      commitProjects: next => { projects.splice(0, projects.length, ...next); },
      getTrash: () => [],
      commitTrash: () => {},
      listTrash: async () => [],
      listProjects: async () => [{id: 'prj_cloud', name: 'Cloud', templateId: '01-ip-only'}],
      getTemplateIds: () => ['01-ip-only'],
      publishKeyFor: item => 'publish:' + item.id,
      getSite: async () => null,
      loadConfig: async () => ({version: 'v1', config: {eventName: 'Cloud', templateId: '01-ip-only'}}),
      saveConfig: async () => ({version: 'v2'}),
      ensureProject: async () => 'prj_new',
      getCloudId: () => '',
      setCloudId: () => {},
      readLocalState: () => null,
      defaultTemplateId: '01-ip-only'
    });
    assert.deepEqual(await sync.pullProjects(), {added: 1, switched: 0, publications:0});
    assert.equal(projects.length, 1);
    assert.equal(projects[0].cloudProjectId, 'prj_cloud');
  } finally {
    globalThis.localStorage = previous;
  }
});

test('re-uploads a local project when its stored cloud id is not in the cloud list', async () => {
  const projects = [{id: 'local-a', cloudProjectId: 'prj_deleted', templateId: '01-ip-only'}];
  let ensured = 0;
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: () => {},
    getTrash: () => [],
    commitTrash: () => {},
    listTrash: async () => [],
    listProjects: async () => [],
    getTemplateIds: () => ['01-ip-only'],
    publishKeyFor: item => 'publish:' + item.id,
    getSite: async () => null,
    loadConfig: async () => ({version: 'v1', config: {templateId: '01-ip-only'}}),
    saveConfig: async () => ({version: 'v2'}),
    ensureProject: async () => { ensured++; return 'prj_fresh'; },
    getCloudId: () => '',
    setCloudId: () => {},
    readLocalState: () => ({eventName: 'A', templateId: '01-ip-only'}),
    defaultTemplateId: '01-ip-only'
  });
  const report = await sync.uploadLocalProjects(new Set());
  assert.equal(ensured, 1);
  assert.equal(report.uploaded, 1);
  assert.equal(projects[0].cloudProjectId, 'prj_fresh');
});

test('counts an upload failure and keeps the local project', async () => {
  const projects = [{id: 'local-a', templateId: '01-ip-only'}];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: () => {},
    getTrash: () => [],
    commitTrash: () => {},
    listTrash: async () => [],
    listProjects: async () => [],
    getTemplateIds: () => ['01-ip-only'],
    publishKeyFor: item => 'publish:' + item.id,
    getSite: async () => null,
    loadConfig: async () => ({version: 'v1', config: {}}),
    saveConfig: async () => { throw Object.assign(new Error('offline'), {status: 413}); },
    ensureProject: async () => 'prj_new',
    getCloudId: () => '',
    setCloudId: () => {},
    readLocalState: () => ({eventName: 'A'}),
    defaultTemplateId: '01-ip-only'
  });
  const warn = console.warn;
  console.warn = () => {};
  try {
    const report = await sync.uploadLocalProjects(new Set());
    assert.equal(report.failed, 1);
    assert.equal(projects[0].cloudProjectId, undefined);
  } finally {
    console.warn = warn;
  }
});

test('does not duplicate a cloud project across repeated pulls', async () => {
  const previous = globalThis.localStorage;
  globalThis.localStorage = {_d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }};
  const projects = [];
  try {
    const sync = createProjectSync({
      session: () => true,
      getProjects: () => projects,
      commitProjects: next => { projects.splice(0, projects.length, ...next); },
      getTrash: () => [],
      commitTrash: () => {},
      listTrash: async () => [],
      listProjects: async () => [{id: 'prj_cloud', name: 'Cloud', templateId: '01-ip-only'}],
      getTemplateIds: () => ['01-ip-only'],
      publishKeyFor: item => 'publish:' + item.id,
      getSite: async () => null,
      loadConfig: async () => ({version: 'v1', config: {eventName: 'Cloud', templateId: '01-ip-only'}}),
      saveConfig: async () => ({version: 'v2'}),
      ensureProject: async () => 'prj_new',
      getCloudId: () => '',
      setCloudId: () => {},
      readLocalState: () => null,
      defaultTemplateId: '01-ip-only'
    });
    await sync.pullProjects();
    await sync.pullProjects();
    assert.equal(projects.length, 1);
  } finally {
    globalThis.localStorage = previous;
  }
});

test('removes a local ghost project that has no cloud copy and no data', async () => {
  const projects = [{id: 'ghost', name: 'Ghost', templateId: '01-ip-only'}];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: next => { projects.splice(0, projects.length, ...next); },
    getTrash: () => [],
    commitTrash: () => {},
    listTrash: async () => [],
    listProjects: async () => [],
    getTemplateIds: () => ['01-ip-only'],
    publishKeyFor: item => 'publish:' + item.id,
    getSite: async () => null,
    loadConfig: async () => ({version: 'v1', config: {}}),
    saveConfig: async () => ({version: 'v2'}),
    ensureProject: async () => 'prj_new',
    getCloudId: () => '',
    setCloudId: () => {},
    readLocalState: () => null,
    defaultTemplateId: '01-ip-only'
  });
  await sync.pullProjects();
  assert.equal(projects.length, 0);
});

test('drops a linked trash entry that is no longer in the cloud trash', async () => {
  const trash = [{id: 'old', cloudProjectId:'prj_old', name: 'Old', templateId: '01-ip-only', deletedAt: new Date().toISOString()}];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => [],
    commitProjects: () => {},
    getTrash: () => trash,
    commitTrash: next => { trash.splice(0, trash.length, ...next); },
    listTrash: async () => [{id: 'cloud', name: 'Cloud', templateId: '01-ip-only'}],
    listProjects: async () => [],
    getTemplateIds: () => ['01-ip-only'],
    publishKeyFor: item => 'publish:' + item.id,
    getSite: async () => null,
    loadConfig: async () => ({version: 'v1', config: {}}),
    saveConfig: async () => ({version: 'v2'}),
    ensureProject: async () => 'prj_new',
    getCloudId: () => '',
    setCloudId: () => {},
    readLocalState: () => null,
    defaultTemplateId: '01-ip-only'
  });
  await sync.pullTrash();
  assert.deepEqual(trash.map(project => project.id), ['cloud']);
});

test('a failed import retains its original cloud revision across a reload and a stale project list',async()=>{
  let projects=[{id:'local',templateId:'01-ip-only'}];
  const attempts=[];
  let latest='v1';
  const make=()=>createProjectSync({
    session:()=>true,getProjects:()=>projects,commitProjects:next=>{projects=structuredClone(next)},
    getCloudId:()=> 'prj_new',ensureProject:async()=> 'prj_new',getTrash:()=>[],
    getTemplateIds:()=>['01-ip-only'],listProjects:async()=>[],
    readLocalState:async()=>({eventName:'local'}), loadConfig:async()=>({version:latest}),
    saveConfig:async payload=>{
      attempts.push(payload.baseVersion);
      throw new Error('lost response');
    }
  });
  const warn=console.warn;
  console.warn=()=>{};
  try {
    await make().pullProjects();
    assert.equal(projects[0].pendingUpload,true);
    latest='v2';
    await make().pullProjects();
    assert.deepEqual(attempts,['v1','v1']);
    assert.equal(projects[0].id,'local');
  } finally {console.warn=warn;}
});

for (const summary of [true,false]) test('linked legacy project fills only its missing template from '+(summary?'detail':'full list'),async()=>{
  const previous=globalThis.localStorage;
  globalThis.localStorage={getItem:()=>null};
  const saved=[];
  const config={eventName:'Legacy',booths:[{id:'old'}]};
  const local={id:'old',cloudProjectId:'prj_old',templateId:'06-band-live'};
  const sync=createProjectSync({
    session:()=>true,getProjects:()=>[local],getTrash:()=>[],getTemplateIds:()=>['06-band-live'],
    listProjects:async()=>[{id:'prj_old',templateId:'',updatedAt:'list',...(!summary&&{config})}],
    loadConfig:async()=>({config,version:'detail',session:{role:'organizer'},project:{id:'prj_old'}}),
    saveConfig:async args=>saved.push(args)
  });
  try {
    await sync.pullProjects();
    assert.deepEqual(saved,[{projectId:'prj_old',baseVersion:summary?'detail':'list',config:{...config,templateId:'06-band-live'}}]);
  } finally {globalThis.localStorage=previous;}
});
