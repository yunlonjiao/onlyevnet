import test from 'node:test';
import assert from 'node:assert/strict';
import {createProjectSync} from '../../admin/project-sync.js';

function makeSync({projects, states = {}, remoteIds = new Set()}) {
  const trash = [];
  const saved = [];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: () => {},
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
  assert.equal(projects[0].cloudProjectId, 'prj_local-a');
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
  assert.equal(await sync.pullTrash(), 0);
  assert.equal(trash.length, 1);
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
    assert.deepEqual(await sync.pullProjects(), {added: 1});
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
    saveConfig: async () => { throw new Error('offline'); },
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

test('drops a local trash entry that is no longer in the cloud trash', async () => {
  const trash = [{id: 'old', name: 'Old', templateId: '01-ip-only', deletedAt: new Date().toISOString()}];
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

test('mirrorToCloud keeps only projects and trash that exist in the cloud', async () => {
  let projects = [
    {id: 'keep', name: 'Keep', templateId: '01-ip-only'},
    {id: 'drop', name: 'Drop', templateId: '01-ip-only'}
  ];
  let trash = [
    {id: 'old', name: 'Old', templateId: '01-ip-only'},
    {id: 'cloud-old', cloudProjectId: 'prj_old', name: 'Cloud old', templateId: '01-ip-only'}
  ];
  const sync = createProjectSync({
    session: () => true,
    getProjects: () => projects,
    commitProjects: next => { projects = next; },
    getTrash: () => trash,
    commitTrash: next => { trash = next; },
    listTrash: async () => [{id: 'prj_old', name: 'Cloud old', templateId: '01-ip-only'}],
    listProjects: async () => [{id: 'prj_keep', name: 'Keep', templateId: '01-ip-only'}],
    getTemplateIds: () => ['01-ip-only'],
    publishKeyFor: item => 'publish:' + item.id,
    getSite: async () => null,
    loadConfig: async () => ({version: 'v1', config: {}}),
    saveConfig: async () => ({version: 'v2'}),
    ensureProject: async () => 'prj_new',
    getCloudId: (template, id) => id === 'keep' ? 'prj_keep' : '',
    setCloudId: () => {},
    readLocalState: () => ({}),
    defaultTemplateId: '01-ip-only'
  });
  const result = await sync.mirrorToCloud();
  assert.deepEqual(result, {projects: 1, trash: 1});
  assert.deepEqual(projects.map(project => project.id), ['keep']);
  assert.deepEqual(trash.map(project => project.id), ['cloud-old']);
});
