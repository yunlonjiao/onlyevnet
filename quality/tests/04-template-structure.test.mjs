import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/04-creator-catalogue/body.js';
import {previewStyle} from '../../studio/templates/04-creator-catalogue/styles.js';

test('04 template keeps its body helpers and style layers connected', () => {
  assert.ok(previewBody.length > 500);
  assert.match(previewBody, /class="cc-site/);
  assert.ok(previewStyle.length > 30000);
  assert.match(previewStyle, /\.cc-site/);
});

test('04 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});
