import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/03-creator-market/body.js';
import {previewStyle} from '../../studio/templates/03-creator-market/styles.js';

test('03 template keeps its body helpers and style layers connected', () => {
  assert.ok(previewBody.length > 4000);
  assert.match(previewBody, /class="cm-site"/);
  assert.ok(previewStyle.length > 50000);
  assert.match(previewStyle, /\.cm-site/);
});

test('03 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});
