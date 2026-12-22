import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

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

test('visitorSnapshot carries only the explicit public groups, not extras or legacy aliases', () => {
  const source={templateId:'03-creator-market',eventName:'公开活动',streetOrder:['A街'],streets:[{name:'A街'}],
    highlights:[{stamp:'SPECIAL'}],booths:[{name:'社团'}],ribbon1:'旧公告',privateEditorFlag:'internal',nested:{secret:true}};
  const {state}=visitorSnapshot(source,'upcoming');
  assert.equal(state.eventName,'公开活动');
  assert.deepEqual(state.streetOrder,['A街']);
  assert.equal(state.streets[0].name,'A街');
  assert.equal(state.highlights[0].stamp,'SPECIAL');
  assert.equal('ribbon1' in state,false);
  assert.equal('privateEditorFlag' in state,false);
  assert.equal('nested' in state,false);
  assert.deepEqual(source.booths,[{name:'社团'}],'source state must remain untouched');
  const exported = JSON.stringify(state);
  assert.equal(exported.includes('privateEditorFlag'),false);
  assert.equal(exported.includes('旧公告'),false);
});

test('all current template default fields remain in the visitor snapshot', async () => {
  for(const id of OFFICIAL_TEMPLATE_IDS){
    const template=Object.values(await import(new URL('../../studio/templates/'+id+'.js',import.meta.url)))[0];
    const {state}=visitorSnapshot(template.defaults,'upcoming');
    assert.deepEqual(Object.keys(state).sort(),Object.keys(template.defaults).sort(),id+' public keys');
    for(const key of Object.keys(template.defaults))assert.deepEqual(state[key],template.defaults[key],id+'.'+key);
  }
});
