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

test('template 01 shared css stays under its importance budget', async () => {
  const [{runtimeGuestStyle,runtimeTailStyle,runtimeSuffixStyle},{baseChunk},{guideChunk},{boothsChunk}] = await Promise.all([
    import('../../v8/renderer/runtime-style.js'),
    import('../../v8/renderer/runtime-style/base-stripped.js'),
    import('../../v8/renderer/runtime-style/guide-stripped.js'),
    import('../../v8/renderer/runtime-style/booths-stripped.js'),
  ]);
  const css = baseChunk + guideChunk + boothsChunk + runtimeGuestStyle + runtimeTailStyle + runtimeSuffixStyle;
  const count = (css.match(/!important/g) || []).length;
  assert.ok(count <= 70, 'template 01 shared css has ' + count + ' !important rules');
});
