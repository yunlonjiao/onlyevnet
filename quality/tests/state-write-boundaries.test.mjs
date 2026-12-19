import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const editorDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../studio/editor');
const bootstrapOnly = new Set(['studio-state-migration.js', 'studio-startup-state.js', 'studio-chrome.js']);

test('runtime editor modules never assign state directly', () => {
  const violations = [];
  for (const file of fs.readdirSync(editorDir).filter((name) => name.endsWith('.js') && !bootstrapOnly.has(name))) {
    const source = fs.readFileSync(path.join(editorDir, file), 'utf8');
    for (const match of source.matchAll(/(?<![=!<>])state\.[A-Za-z0-9_]+\s*=/g)) {
      violations.push([file, match.index]);
    }
  }
  assert.deepEqual(violations, []);
});
