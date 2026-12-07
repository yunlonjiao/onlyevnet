import test from 'node:test';
import assert from 'node:assert/strict';

const chunks = await Promise.all([
  import('../../v8/renderer/runtime-style/generated/base-stripped.js'),
  import('../../v8/renderer/runtime-style/generated/guide-stripped.js'),
  import('../../v8/renderer/runtime-style/generated/booths-stripped.js'),
  import('../../v8/renderer/runtime-style/guests.js'),
  import('../../v8/renderer/runtime-style/generated/activities-stripped.js'),
  import('../../v8/renderer/runtime-style/late.js'),
  import('../../v8/renderer/runtime-style/responsive.js'),
  import('../../v8/renderer/runtime-style/shared.js'),
]);

const parts = [
  ['base', chunks[0].baseChunk],
  ['guide', chunks[1].guideChunk],
  ['booths', chunks[2].boothsChunk],
  ['guests', chunks[3].guestsChunk],
  ['activities', chunks[4].activitiesStrippedChunk],
  ['late', chunks[5].lateChunk],
  ['responsive', chunks[6].responsiveChunk],
  ['shared', chunks[7].__fixMobile + chunks[7].__hClip + chunks[7].__scrollbars + chunks[7].__hiddenRule + chunks[7].__lightboxStyle + chunks[7].__socialShared],
];

function rules(css) {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let index = 0;
  let selector = '';
  const stack = [];
  const out = [];
  while (index < source.length) {
    const char = source[index];
    if (char === '{') {
      const value = selector.trim().replace(/\s+/g, ' ');
      selector = '';
      if (value.startsWith('@')) {
        stack.push(value);
        index += 1;
        continue;
      }
      let depth = 1;
      let end = index + 1;
      while (end < source.length && depth) {
        if (source[end] === '{') depth += 1;
        else if (source[end] === '}') depth -= 1;
        end += 1;
      }
      out.push({context: stack.join(' > '), selector: value, body: source.slice(index + 1, end - 1).trim().replace(/\s+/g, ' ')});
      index = end;
      continue;
    }
    if (char === '}') {
      stack.pop();
      index += 1;
      continue;
    }
    selector += char;
    index += 1;
  }
  return out;
}

test('template 01 has no new duplicate css rules', () => {
  const seen = new Map();
  const duplicates = [];
  for (const [part, css] of parts) {
    for (const rule of rules(css)) {
      if (!rule.selector || !rule.body) continue;
      const key = rule.context + '|' + rule.selector + '{' + rule.body + '}';
      if (seen.has(key)) duplicates.push([seen.get(key), part, rule.selector]);
      else seen.set(key, part);
    }
  }
  assert.ok(duplicates.length <= 4, 'template 01 gained duplicate css rules: ' + JSON.stringify(duplicates));
  const selectors = new Set(duplicates.map((row) => row[2]));
  assert.deepEqual([...selectors].sort(), [
    '#activities .activity-program-detail:not(.has-image)',
    '#activities .timetable-main:before',
    '#activities .timetable-main>p',
    '.timetable-row',
  ]);
});
