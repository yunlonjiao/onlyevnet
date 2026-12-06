import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../v8/renderer/runtime-style');
const files = ['activities-overview.js', 'activities-program.js', 'activities-detail.js', 'activities-consolidated.js', 'base.js', 'booths.js', 'guide-editorial.js', 'standalone-pages.js', 'guide-cards.js', 'guide-access.js'];

test('stripped activity css stays generated from the legacy source', () => {
  for (const file of files) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8');
    const stripped = fs.readFileSync(path.join(dir, file.replace('.js', '-stripped.js')), 'utf8');
    assert.equal(stripped, source.replace(/!important/g, ''), file + ' is stale');
  }
});
