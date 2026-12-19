import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

test('deduplicated CSS matches the current source modules',()=>{
  const generator=fileURLToPath(new URL('../../cloud/scripts/generate-runtime-css.mjs',import.meta.url));
  execFileSync(process.execPath,[generator,'--check']);
});

test('template 01 shared css stays under its importance budget', async () => {
  const [{runtimeGuestStyle,runtimeTailStyle,runtimeSuffixStyle},{baseChunk},{guideChunk},{boothsChunk}] = await Promise.all([
    import('../../studio/renderer/runtime-style.js'),
    import('../../studio/renderer/runtime-style/generated/base-deduped.js'),
    import('../../studio/renderer/runtime-style/guide.js'),
    import('../../studio/renderer/runtime-style/booths.js'),
  ]);
  const css = baseChunk + guideChunk + boothsChunk + runtimeGuestStyle + runtimeTailStyle + runtimeSuffixStyle;
  const count = (css.match(/!important/g) || []).length;
  assert.ok(count <= 70, 'template 01 shared css has ' + count + ' !important rules');
});
