import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/05-live-poster/body.js';
import {previewStyle} from '../../studio/templates/05-live-poster/styles.js';

test('05 template keeps body helpers and style layers connected', () => {
  assert.ok(previewBody.length > 2000);
  assert.match(previewBody, /class="ls-site"/);
  assert.ok(previewStyle.length > 30000);
  assert.match(previewStyle, /\.ls-site/);
});

test('05 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});
