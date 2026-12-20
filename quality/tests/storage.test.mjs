import { test } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key)
};

const { loadStudioProject } = await import(new URL('../../v8/editor/studio-storage.js', import.meta.url));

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
