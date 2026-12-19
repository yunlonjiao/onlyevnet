import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root = new URL('../../', import.meta.url);

test('source entries carry no hardcoded asset cache version', () => {
  const files = ['studio/index.html', 'studio/render.html', 'studio/renderer/main.js', 'admin/index.html'];
  for (const file of files) {
    const source = readFileSync(new URL(file, root), 'utf8');
    assert.ok(!/\?v=/.test(source), file + ' still contains a hardcoded ?v=');
  }
});

test('the build injects the content hash into every versioned asset', () => {
  const script = readFileSync(new URL('cloud/scripts/sync-web.mjs', root), 'utf8');
  assert.match(script, /params\.set\('v',[^)]*EDITOR_VERSION[^)]*BUILD_VERSION[^)]*\)/);
  assert.match(script, /const BUILD_VERSION=/);
  assert.match(script, /const EDITOR_VERSION=/);
});
