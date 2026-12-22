import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RUNTIME_STYLE_LAYERS} from '../../studio/renderer/runtime-style-cascade.js';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

const baseline = JSON.parse(readFileSync(new URL('../../tools/css-baseline.json', import.meta.url), 'utf8'));

test('CSS baseline records every template at both widths and the exact runtime layer order', () => {
  assert.deepEqual(baseline.cascade.layers, [...RUNTIME_STYLE_LAYERS]);
  assert.equal(RUNTIME_STYLE_LAYERS.length, 15);
  assert.equal(RUNTIME_STYLE_LAYERS.at(-1), 'readableTypeStyle');
  assert.equal(Object.keys(baseline.templates).length, OFFICIAL_TEMPLATE_IDS.length * 2);
  for (const id of OFFICIAL_TEMPLATE_IDS) {
    for (const width of [1440, 390]) {
      const snapshot = baseline.templates[id + '@' + width];
      assert.ok(snapshot, id + '@' + width + ' missing');
      for (const role of ['root','body','hero','heroTitle','ticket']) {
        assert.ok(snapshot.roles[role], id + '@' + width + ' missing ' + role);
        assert.ok(snapshot.roles[role].computed.fontFamily);
      }
      assert.ok(snapshot.runtimeStyleBytes > 1000);
      assert.ok(snapshot.domNodes > 50);
    }
  }
});
