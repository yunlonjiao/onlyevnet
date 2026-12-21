import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

test('visitor runtime bundle matches studio/visitor/entry.js', () => {
  const generator = fileURLToPath(new URL('../../cloud/scripts/build-visitor-runtime.mjs', import.meta.url));
  execFileSync(process.execPath, [generator, '--check']);
});

test('export runtime consumes the visitor bundle instead of serializing helpers', () => {
  for (const file of ['export.js', 'export-runtime.js', 'export-document.js', 'export-body.js']) {
    const source = readFileSync(new URL('../../studio/renderer/' + file, import.meta.url), 'utf8');
    assert.equal(/visitorSource\(|\.toString\(\)\s*\.replace\(/.test(source), false, file + ' still serializes functions');
  }
  const runtime = readFileSync(new URL('../../studio/renderer/export-runtime.js', import.meta.url), 'utf8');
  assert.match(runtime, /VISITOR_RUNTIME_SOURCE/);
  assert.match(runtime, /OnlyEventVisitor\.mountVisitor\(/);
});
