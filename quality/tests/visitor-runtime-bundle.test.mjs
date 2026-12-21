import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, readdirSync} from 'node:fs';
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

test('split ESM artifacts keep optional feature code out of the visitor core chunk', () => {
  const dir = new URL('../../studio/visitor/generated/', import.meta.url);
  const manifest = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));
  for (const name of ['visitor-core.js', 'template-runtime.js', 'editor-bridge.js']) {
    assert.ok(manifest.entries.includes(name), name + ' missing from the split manifest');
    assert.ok(readFileSync(new URL(name, dir), 'utf8').length > 0);
  }
  const core = readFileSync(new URL('visitor-core.js', dir), 'utf8');
  const features = [...readdirSync(dir)].filter(name => name.endsWith('.js')).map(name => readFileSync(new URL(name, dir), 'utf8'));
  for (const name of ['catalogue-book.js', 'hero-carousel.js', 'map-carousel.js', 'product-spotlight.js', 'street-spotlight.js']) {
    assert.equal(core.includes(name), false, 'visitor-core must not statically include ' + name);
    assert.ok(features.some(text => text.includes(name)), name + ' must live in a lazy feature chunk');
  }
  assert.ok(core.includes('/studio/renderer/directory-view.js'), 'shared renderer modules must keep their canonical URL');
});
