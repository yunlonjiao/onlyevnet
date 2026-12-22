import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';

test('visitorSnapshot is the single normalized public state entry', () => {
  const links = [{id: 'a',kind: 'booth',label: '摊位'},{id: 'b',kind: 'general',label: '群'}];
  const stage = {templateId: '05-live-poster',socialLinks: links};
  const snapshot = visitorSnapshot(stage,'live');
  assert.deepEqual(snapshot.state.socialLinks.map(x => x.id),['b']);
  assert.deepEqual(snapshot.eventStatus,'live');
  assert.equal(stage.socialLinks.length,2,'source state must not be mutated');
  const market = visitorSnapshot({templateId: '03-creator-market',socialLinks: links},'upcoming');
  assert.deepEqual(market.state.socialLinks.map(x => x.id),['a','b']);
  const exportSource=readFileSync(new URL('../../studio/renderer/export-runtime.js',import.meta.url),'utf8');
  const mainSource=readFileSync(new URL('../../studio/renderer/main.js',import.meta.url),'utf8');
  assert.match(exportSource,/visitorSnapshot\(state,eventStatus\)/);
  assert.match(mainSource,/visitorSnapshot\(state,resolveLifecycleStatus\(state\)\)/);
});
