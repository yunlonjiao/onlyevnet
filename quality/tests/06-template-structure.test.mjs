import test from 'node:test';
import assert from 'node:assert/strict';
import {previewBody} from '../../studio/templates/06-band-live/body.js';
import {previewStyle} from '../../studio/templates/06-band-live/styles.js';

test('06 template keeps body helpers and style layers connected', () => {
  assert.ok(previewBody.length > 3000);
  assert.match(previewBody, /class="bl-site"/);
  assert.ok(previewStyle.length > 30000);
  assert.match(previewStyle, /\.bl-site/);
});

test('06 template has no duplicate ids', () => {
  const ids = [...previewBody.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
  assert.deepEqual(duplicates, []);
});
