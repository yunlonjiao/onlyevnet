import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {stylePlanFor} from '../../studio/renderer/template-style-plan.js';

const templatesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../studio/templates');
const manifest = fs.readFileSync(path.join(templatesDir, 'template-manifest.js'), 'utf8');
const ids = fs.readdirSync(templatesDir, {withFileTypes: true})
  .filter((entry) => entry.isDirectory() && /^0[1-9]-/.test(entry.name))
  .map((entry) => entry.name)
  .sort();

test('every template is registered consistently', () => {
  assert.ok(ids.length >= 8, 'expected at least eight templates');
  for (const id of ids) {
    assert.ok(manifest.includes("id:'" + id + "'"), id + ' is missing from template-manifest');
    assert.ok(manifest.includes("preview:'/studio/templates/" + id + "-preview.js'"), id + ' is missing its preview entry in template-manifest');
    assert.ok(fs.existsSync(path.join(templatesDir, id + '-preview.js')), id + ' has no preview entry');
    assert.ok(fs.existsSync(path.join(templatesDir, id, 'styles')), id + ' has no styles directory');
    const plan = stylePlanFor(id);
    assert.ok(Array.isArray(plan.shared) && plan.shared.length, id + ' has no shared style plan');
    assert.ok(typeof plan.activity === 'string' && plan.activity, id + ' has no activity style plan');
  }
});
