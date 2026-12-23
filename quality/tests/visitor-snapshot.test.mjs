import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitorSnapshot} from '../../studio/shared/visitor-snapshot.js';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
import {pruneVisitorObjectState} from '../../studio/shared/visitor-object-contracts.js';
import {switchDraftTemplate} from '../../studio/editor/template-draft.js';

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
    const expectedKeys=Object.keys(template.defaults).filter(key=>key!=='templateAppearance');
    assert.deepEqual(Object.keys(state).sort(),expectedKeys.sort(),id+' public keys');
    for(const key of expectedKeys)assert.deepEqual(state[key],template.defaults[key],id+'.'+key);
    assert.equal('templateAppearance' in state,false,id+' historical appearance is editor-only');
  }
});

test('known visitor object fields survive while unknown nested fields are pruned without touching the project', () => {
  const source={sponsors:[{id:'sp1',name:'Sponsor',level:'gold',url:'https://example.test',logo:'logo.png',testOnly:'drop'}],
    guests:[{id:'g1',name:'Guest',guestType:'person',socialLinks:[{url:'https://example.test'}],testOnly:'drop'}],
    booths:[{id:'b1',name:'Booth',street:'A',products:[{id:'p1',name:'Work',price:'10',testOnly:'drop'}],testOnly:'drop'}],
    participation:[{id:'pa1',title:'Talk',signingRules:'rule',activityLocation:'Hall',availabilityNote:'All day',testOnly:'drop'}],
    schedule:[{id:'s1',title:'Stage',setlist:'Song',participationId:'pa1',testOnly:'drop'}],
    customPages:[{id:'cp1',title:'Page',items:[{id:'ci1',title:'Item',url:'https://example.test',testOnly:'drop'}],testOnly:'drop'}],
    templateAppearance:{'01-ip-only':{theme:'red'},'03-creator-market':{theme:'blue'}}};
  const before=structuredClone(source);
  const {state}=visitorSnapshot(source,'live');
  assert.deepEqual(state.sponsors,[{id:'sp1',name:'Sponsor',level:'gold',url:'https://example.test',logo:'logo.png'}]);
  assert.deepEqual(state.booths[0].products,[{id:'p1',name:'Work',price:'10'}]);
  assert.equal(state.participation[0].signingRules,'rule');
  assert.equal(state.schedule[0].setlist,'Song');
  assert.deepEqual(state.customPages[0].items,[{id:'ci1',title:'Item',url:'https://example.test'}]);
  assert.equal('testOnly' in state.guests[0],false);
  assert.equal('templateAppearance' in state,false);
  assert.deepEqual(source,before,'project state and all unknown fields remain untouched');
  assert.equal(pruneVisitorObjectState(null),null);
});

test('visitor appearance is current-only while switching back restores every template and keeps latest edits', async () => {
  const a=Object.values(await import('../../studio/templates/01-ip-only.js'))[0];
  const b=Object.values(await import('../../studio/templates/03-creator-market.js'))[0];
  const red={...structuredClone(a.defaults),templateId:a.id,theme:'red',paletteColor:'#aa1111'};
  const onB=switchDraftTemplate(red,a.id,b);
  const blue={...onB,theme:'blue',paletteColor:'#1122aa'};
  const onBGreen={...blue,theme:'green'};
  const visitorGreen=visitorSnapshot(onBGreen,'live').state;
  assert.equal(visitorGreen.theme,'green');
  assert.equal(visitorGreen.paletteColor,blue.paletteColor);
  assert.equal('templateAppearance' in visitorGreen,false);
  assert.equal(onBGreen.templateAppearance[a.id].theme,'red','project keeps other-template history');
  const backA=switchDraftTemplate(onBGreen,b.id,a);
  assert.equal(backA.templateId,a.id);
  assert.equal(backA.theme,'red','template01 red is restored');
  const backB=switchDraftTemplate({...backA,eventName:'最新正文'},a.id,b);
  assert.equal(backB.templateId,b.id);
  assert.equal(backB.theme,'green','latest template03 green survives a round trip');
  assert.equal(backB.eventName,'最新正文');
  assert.equal('templateAppearance' in visitorSnapshot(backB,'live').state,false);
});
