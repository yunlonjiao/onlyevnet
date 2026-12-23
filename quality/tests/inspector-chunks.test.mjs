import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectorChunks, lazyInspector} from '../../studio/editor/inspectors/chunks.js';

for (const [name, chunk] of Object.entries(inspectorChunks)) {
  test(name + ' loads once per editor and falls back to source when the bundle is unavailable', async () => {
    for (const mode of ['source','dist','fallback']) {
      const calls = [];
      const ensure = lazyInspector(chunk, path => ({path}), mode !== 'source', async path => {
        calls.push(path);
        if (mode === 'fallback' && path === chunk.dist) throw new Error('missing');
        return path;
      });
      assert.deepEqual(calls, []);
      const [first, second] = await Promise.all([ensure(), ensure()]);
      assert.equal(first, second);
      assert.equal(first.path, mode === 'dist' ? chunk.dist : chunk.source);
      assert.deepEqual(calls, mode === 'fallback' ? [chunk.dist, chunk.source] : [first.path]);
    }
  });
}
