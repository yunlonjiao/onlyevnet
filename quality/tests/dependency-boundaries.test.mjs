import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../studio');

function walk(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const files = walk(root).filter((file) => file.endsWith('.js'));
const relative = (file) => path.relative(root, file).split(path.sep).join('/');

test('templates never depend on editor internals', () => {
  const violations = [];
  for (const file of files) {
    if (!relative(file).startsWith('templates/')) continue;
    const source = fs.readFileSync(file, 'utf8');
    if (/\/studio\/editor\/|\.\.\/editor\//.test(source)) violations.push(relative(file));
  }
  assert.deepEqual(violations, []);
});

test('renderer never imports a concrete template module', () => {
  const violations = [];
  for (const file of files) {
    const name = relative(file);
    if (!name.startsWith('renderer/')) continue;
    if (name === 'renderer/preview-registry.js') continue;
    const matches = fs.readFileSync(file, 'utf8').match(/\/studio\/templates\/0[1-9]-[a-z-]+/g) || [];
    if (matches.length) violations.push([name, [...new Set(matches)]]);
  }
  assert.deepEqual(violations, []);
});
