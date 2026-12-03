import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STUDIO_VERSION} from '../../v8/version.js';

const root = new URL('../../', import.meta.url);

test('editor asset cache version matches the Studio version', () => {
  const files = ['v8/index.html', 'v8/render.html', 'v8/renderer/main.js'];
  for (const file of files) {
    const source = readFileSync(new URL(file, root), 'utf8');
    const versions = [...source.matchAll(/\?v=([\d.]+)/g)].map((match) => match[1]);
    assert.ok(versions.length > 0, file + ' has no versioned asset');
    for (const version of versions) assert.equal(version, STUDIO_VERSION, file);
  }
});
