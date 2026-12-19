import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/01-ip-only/body.js';
import {previewStyle} from '../../studio/templates/01-ip-only/styles.js';

test('01 template keeps four standalone page shells with a back link', () => {
  const pages = ['booths', 'activities', 'guests', 'guide'];
  assert.equal((previewBody.match(/class="section oe-page-view"/g) || []).length, pages.length);
  for (const id of pages) {
    assert.match(previewBody, new RegExp(`<section class="section oe-page-view" id="${id}">`));
  }
  assert.equal((previewBody.match(/class="section-back"/g) || []).length, pages.length);
});

test('01 template has no duplicate ids or removed mobile dock', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
  assert.doesNotMatch(previewBody, /class="mobile-dock"/);
});

test('01 styles keep the current token and do not revive preset palettes', () => {
  assert.match(previewStyle, /--primary:#ff5f91/);
  assert.doesNotMatch(previewStyle, /data-oe-palette/);
});

test('01 markup has no duplicate attributes or inline styles', () => {
  for (const tag of previewBody.match(/<[^>]+>/g) || []) {
    const names = [...tag.matchAll(/\s([\w:-]+)=/g)].map((match) => match[1]);
    const duplicates = [...new Set(names.filter((name, index) => names.indexOf(name) !== index))];
    assert.deepEqual(duplicates, [], `duplicate attribute in ${tag}`);
  }
  assert.doesNotMatch(previewBody, /\sstyle="/);
});

test('01 orbit section uses the named host class instead of an inline position', () => {
  assert.match(previewBody, /<section class="section orbit-host" id="participation">/);
  assert.match(previewStyle, /\.orbit-host\s*\{\s*position:\s*relative;?\s*\}/);
});

test('01 styles stay within their readability and color budgets', () => {
  assert.equal((previewStyle.match(/!important/g) || []).length, 0);
  assert.ok((previewStyle.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length <= 45);
  const longest = Math.max(...previewStyle.split('\n').map((line) => line.length));
  assert.ok(longest <= 400, `longest CSS line is ${longest}`);
});
