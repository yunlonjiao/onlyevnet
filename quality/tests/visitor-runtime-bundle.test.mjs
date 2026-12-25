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
  assert.match(runtime, /VISITOR_RUNTIME_SOURCES/);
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

test('visitor preview mounts directly without native API capture or takeover polling', () => {
  const render = readFileSync(new URL('../../studio/render.html', import.meta.url), 'utf8');
  const preview = readFileSync(new URL('../../studio/preview.html', import.meta.url), 'utf8');
  const embed = readFileSync(new URL('../../studio/editor/studio-embed-visitor.js', import.meta.url), 'utf8');
  const mount = readFileSync(new URL('../../studio/visitor/preview-mount.js', import.meta.url), 'utf8');
  const main = readFileSync(new URL('../../studio/renderer/main.js', import.meta.url), 'utf8');
  for (const token of ['__oeRecordedListeners', '__oeRecordedObservers', '__oeRecordedTimeouts',
    '__oeRestoreListenerCapture', '__oeRestoreObserverCapture', '__oeRestoreTimerCapture',
    'EventTarget.prototype.addEventListener=function', 'MutationObserver.prototype.observe=function']) {
    assert.equal(render.includes(token), false, 'render.html still captures ' + token);
  }
  for (const source of [preview, embed]) {
    assert.equal(source.includes('__oeRestoreListenerCapture'), false);
    assert.equal(source.includes('__oeRecordedObservers'), false);
    assert.equal(source.includes('OE_VISITOR_SNAPSHOT'), false);
  }
  assert.match(preview, /mountVisitorPreview\(frame/);
  assert.match(embed, /mountVisitorPreview\(frame/);
  assert.match(mount, /oe-visitor-ready/);
  assert.match(main, /visitorOnly\?visitorSnapshot\(state,resolveLifecycleStatus\(state\)\):null/);
  assert.match(main, /send\(\{type:'OE_INIT_ACK',session:m\.session,\.\.\.\(snapshot\?snapshot:\{\}\)\}\)/);
});

test('single HTML export uses template-filtered inline visitor bundles', async () => {
  const generated = await import(new URL('../../studio/visitor/visitor-runtime.generated.js', import.meta.url));
  const ids = ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
  assert.deepEqual(Object.keys(generated.VISITOR_RUNTIME_SOURCES).sort(), [...ids].sort());
  const full = generated.VISITOR_RUNTIME_SOURCE.length;
  for (const id of ids) {
    const trimmed = generated.VISITOR_RUNTIME_SOURCES[id];
    assert.match(trimmed, /^var OnlyEventVisitor=/);
    assert.ok(trimmed.length < full, id + ' should be smaller than the full inline bundle');
  }
  assert.ok(generated.VISITOR_RUNTIME_SOURCES['04-creator-catalogue'].length > generated.VISITOR_RUNTIME_SOURCES['01-ip-only'].length);
  assert.ok(generated.VISITOR_RUNTIME_SOURCES['03-creator-market'].length > generated.VISITOR_RUNTIME_SOURCES['02-scrapbook'].length);
  assert.equal(generated.VISITOR_RUNTIME_SOURCES['01-ip-only'].includes('cb-backcover'), false);
  assert.equal(generated.VISITOR_RUNTIME_SOURCES['04-creator-catalogue'].includes('cb-backcover'), true);
});

test('templates without a shared booth directory do not ship directory renderers or template card adapters', async () => {
  const generated = await import(new URL('../../studio/visitor/visitor-runtime.generated.js', import.meta.url));
  for (const id of ['04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday']) {
    const runtime = generated.VISITOR_RUNTIME_SOURCES[id];
    for (const marker of ['booth-directory-card','scrap-booth','cm-booth','createDirectoryController','directory-product-card']) {
      assert.equal(runtime.includes(marker), false, id + ' unexpectedly ships ' + marker);
    }
  }
  assert.ok(generated.VISITOR_RUNTIME_SOURCES['01-ip-only'].includes('booth-directory-card'));
  assert.ok(generated.VISITOR_RUNTIME_SOURCES['02-scrapbook'].includes('scrap-booth'));
  assert.ok(generated.VISITOR_RUNTIME_SOURCES['03-creator-market'].includes('cm-booth'));
});
