import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/02-scrapbook/body.js';
import {previewStyle} from '../../studio/templates/02-scrapbook/styles.js';

test('02 template keeps its static shell and style layers connected', () => {
  assert.ok(previewBody.length > 5000);
  assert.match(previewBody, /class="[^"]*trip-/);
  assert.ok(previewStyle.length > 100000);
  assert.match(previewStyle, /\.trip-/);
});

test('02 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});
