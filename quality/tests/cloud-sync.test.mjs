import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../../v8/editor/studio-cloud-sync.js', import.meta.url), 'utf8');
const { createCloudSync } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

function harness({ bumpDuringUpload = false, conflict = false, storedVersion = '', initialDraftVersion = '' } = {}) {
  let revision = 1, bumped = false;
  const status = { textContent: '' };
  const calls = [], saved = [];
  const cloud = createCloudSync({
    getState: () => ({ eventName: 'STARDUST ONLY' }),
    getTemplate: () => ({ id: '01-ip-only' }),
    getProjectId: () => initialDraftVersion ? 'cloud-1' : 'local-1',
    readCloudSession: () => ({ token: 't' }),
    ensureCloudProjectFor: async () => 'cloud-1',
    loadCloudConfig: async () => ({ version: 'v1' }),
    getCloudConfigVersion: () => storedVersion,
    initialDraftVersion,
    saveCloudConfig: async (payload) => {
      saved.push(payload);
      if (conflict) throw Object.assign(new Error('conflict'), { status: 409, data: { code: 'CONFIG_CONFLICT' } });
      if (bumpDuringUpload && !bumped) { bumped = true; revision++; }
      return { version: 'v2' };
    },
    syncAdminProject: () => calls.push('admin'),
    saveStateEl: status,
    getRevision: () => revision,
    toast: (message) => calls.push(['toast', message]),
    onSynced: () => calls.push('clean'),
  });
  return { cloud, status, calls, saved };
}

test('a clean upload marks the project synced', async () => {
  const { cloud, status } = harness();
  await cloud.sync();
  assert.match(status.textContent, /云端已同步/);
});

test('an edit during upload does not claim the project is synced', async () => {
  const { cloud, status, calls } = harness({ bumpDuringUpload: true });
  await cloud.sync();
  assert.match(status.textContent, /有新修改等待同步/);
  assert.doesNotMatch(status.textContent, /云端已同步/);
  assert.ok(!calls.includes('clean'), 'an older save must not clear the newer local dirty flag');
});

test('a newer version written to shared browser storage is not used for an older loaded draft', async () => {
  const { cloud, saved } = harness({ initialDraftVersion: 'draft-version', storedVersion: 'other-tab-version' });
  await cloud.sync();
  assert.equal(saved[0].baseVersion, 'draft-version');
  await cloud.sync();
  assert.equal(saved[1].baseVersion, 'v2');
});

test('the first sync reads the server version before saving', async () => {
  const { cloud, saved } = harness();
  await cloud.sync();
  assert.equal(saved[0].baseVersion, 'v1');
});

test('a stored version is reused for later saves', async () => {
  const { cloud, saved } = harness({ storedVersion: 'v9' });
  await cloud.sync();
  assert.equal(saved[0].baseVersion, 'v9');
});

test('a conflict pauses syncing instead of overwriting newer cloud data', async () => {
  const { cloud, status, calls, saved } = harness({ conflict: true });
  await cloud.sync();
  assert.match(status.textContent, /云端有更新/);
  assert.ok(calls.some(([name, message]) => name === 'toast' && /云端有更新/.test(message)));
  assert.equal(cloud.hasConflict(), true);
  await cloud.sync();
  assert.equal(saved.length, 1, 'conflicted sync must not retry automatically');
});
