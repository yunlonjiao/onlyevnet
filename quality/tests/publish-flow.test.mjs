import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../studio/editor/studio-publish-flow.js', import.meta.url), 'utf8');
const moduleUrl = 'data:text/javascript;base64,' + Buffer.from(source).toString('base64');
const { createPublishFlow } = await import(moduleUrl);

function harness({ publishError = null } = {}) {
  const calls = [];
  const state = { eventName: 'STARDUST ONLY', templateId: '01-ip-only' };
  const slugInput = { value: 'stardust-only', focus() {} };
  const statusEl = { textContent: '' };
  const flow = createPublishFlow({
    slugInput,
    statusEl,
    getState: () => state,
    getTemplate: () => ({ id: '01-ip-only' }),
    getProjectId: () => 'local-1',
    getRecord: () => ({}),
    setRecord: (value) => calls.push(['setRecord', value]),
    saveRecord: (value) => calls.push(['saveRecord', value]),
    clearRecord: () => calls.push(['clearRecord']),
    hasLiveSite: () => false,
    syncButton: () => calls.push(['syncButton']),
    cleanSlug: (value) => value,
    isValidSlug: () => true,
    publishStudioSite: async payload => {
      calls.push(['publish',payload]);
      if (publishError) throw publishError;
      return { siteId: 'site-1', slug: 'stardust-only' };
    },
    getPending: () => [{ at: '2026-12-01T00:00:00Z', html: '<p>stage</p>' }],
    setPending: (value) => calls.push(['setPending', value]),
    setBusy: () => {},
    renderDialog: () => {},
    syncAdminProject: () => calls.push(['syncAdminProject']),
    toast: () => {},
    isRenaming: () => false,
    setRenaming: () => {}
  });
  return { flow, calls, statusEl };
}

test('a failed grouped publication preserves pending stages and the prior record', async () => {
  const {flow,calls,statusEl}=harness({publishError:new Error('阶段写入失败')});
  await flow.publish('<html></html>');
  assert.equal(statusEl.textContent,'阶段写入失败');
  assert.ok(!calls.some(([name])=>['saveRecord','clearRecord','setPending','syncAdminProject'].includes(name)));
});

test('publish sends one snapshot and all stages before recording success', async () => {
  const {flow,calls}=harness();
  await flow.publish('<html></html>',{version:'rev-1',config:{eventName:'发布稿',templateId:'01-ip-only'}});
  const [[,payload]]=calls.filter(([name])=>name==='publish');
  assert.equal(payload.title,'发布稿');
  assert.equal(payload.version,'rev-1');
  assert.deepEqual(payload.stages,[{at:'2026-12-01T00:00:00Z',html:'<p>stage</p>'}]);
  assert.equal(calls.filter(([name])=>name==='saveRecord').length,1);
  assert.equal(calls.find(([name])=>name==='saveRecord')[1].staged,true);
  assert.ok(calls.some(([name,value])=>name==='setPending' && value===null));
});

test('SITE_NOT_FOUND clears the stale publish record', async () => {
  const error = Object.assign(new Error('网站不存在'), { status: 404, data: { code: 'SITE_NOT_FOUND' } });
  const { flow, calls, statusEl } = harness({ publishError: error });
  await flow.publish('<html></html>');
  assert.ok(calls.some(([name]) => name === 'clearRecord'));
  assert.match(statusEl.textContent, /已经被删除/);
});

test('an unrelated 404 does not clear the publish record', async () => {
  const error = Object.assign(new Error('404 网站不存在'), { status: 404, data: { code: 'NOT_FOUND' } });
  const { flow, calls, statusEl } = harness({ publishError: error });
  await flow.publish('<html></html>');
  assert.ok(!calls.some(([name]) => name === 'clearRecord'));
  assert.doesNotMatch(statusEl.textContent, /已经被删除/);
});
