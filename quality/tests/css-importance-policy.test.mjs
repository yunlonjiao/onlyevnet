import test from 'node:test';
import assert from 'node:assert/strict';
import {IMPORTANCE_POLICY} from '../css-importance-policy.mjs';

const modules = await Promise.all([
  import('../../studio/renderer/runtime-style/responsive.js'),
  import('../../studio/renderer/runtime-style/shared.js'),
]);

const counts = {
  responsive: (modules[0].responsiveChunk.match(/!important/g) || []).length,
  fixMobile: (modules[1].__fixMobile.match(/!important/g) || []).length,
  hClip: (modules[1].__hClip.match(/!important/g) || []).length,
  scrollbars: (modules[1].__scrollbars.match(/!important/g) || []).length,
  hidden: (modules[1].__hiddenRule.match(/!important/g) || []).length,
  social: (modules[1].__socialShared.match(/!important/g) || []).length,
};

test('every important category stays inside its reviewed budget', () => {
  for (const [key, policy] of Object.entries(IMPORTANCE_POLICY)) {
    assert.ok(counts[key] <= policy.budget, key + ' grew to ' + counts[key] + ' (budget ' + policy.budget + ')');
  }
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  assert.ok(total <= 70, 'template 01 importance total grew to ' + total);
});
