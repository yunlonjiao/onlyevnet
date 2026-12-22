import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PROJECT_DOCUMENT_KEYS,PRESENTATION_KEYS,LEGACY_PROJECT_KEYS,splitProjectState,assembleProjectState} from '../../studio/shared/project-state-contract.js';

const ids=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];

test('every current template state field is owned by the 17A contract', async () => {
  const owned=new Set([...PROJECT_DOCUMENT_KEYS,...PRESENTATION_KEYS]);
  assert.equal(owned.size,PROJECT_DOCUMENT_KEYS.length+PRESENTATION_KEYS.length,'groups must be disjoint');
  for(const id of ids){
    const mod=await import(new URL('../../studio/templates/'+id+'.js',import.meta.url));
    const template=Object.values(mod)[0];
    const missing=Object.keys(template.defaults||{}).filter(key=>!owned.has(key));
    assert.deepEqual(missing,[],id+' has unclassified state fields');
  }
  assert.ok(owned.has('projectId'),'preview projectId belongs to ProjectDocument');
});

test('splitProjectState / assembleProjectState preserve a state without loss', async () => {
  const state={templateId:'03-creator-market',eventName:'测试',theme:'#fff',booths:[],futureField:{x:1}};
  const groups=splitProjectState(state);
  assert.deepEqual(Object.keys(groups.editorSession),[]);
  assert.deepEqual(Object.keys(groups.syncState),[]);
  assert.deepEqual(Object.keys(groups.publication),[]);
  assert.deepEqual(Object.keys(groups.visitorState),[]);
  assert.deepEqual(groups.projectDocument.booths,[]);
  assert.equal(groups.presentation.templateId,'03-creator-market');
  assert.deepEqual(groups.extras,{futureField:{x:1}});
  assert.deepEqual(assembleProjectState(groups),state);
});

test('dynamically written presentation fields and persisted schema markers have explicit owners', () => {
  const state={
    paletteColor:'#123456',heroDisplayMode:'wide',templateAppearance:{'01-ip-only':{theme:'#fff'}},
    activityPresetVersion:2,customPagesReset:1,guideSeedVersion:1,guestSeedVersion:1,guestTypeVersion:1,
    futureField:'kept'
  };
  const groups=splitProjectState(state);
  assert.deepEqual(Object.keys(groups.presentation).sort(),['heroDisplayMode','paletteColor','templateAppearance']);
  assert.deepEqual(Object.keys(groups.projectDocument).sort(),[
    'activityPresetVersion','customPagesReset','guestSeedVersion','guestTypeVersion','guideSeedVersion'
  ]);
  assert.deepEqual(groups.extras,{futureField:'kept'});
  assert.deepEqual(assembleProjectState(groups),state);
});

test('optional street/highlight content is owned and legacy ribbon aliases are separate from extras', () => {
  const state={streets:[{name:'A街'}],streetOrder:['A街'],highlights:[{stamp:'SPECIAL'}],
    ribbon1:'旧公告一',ribbon3:'旧公告二',futureField:'kept'};
  const groups=splitProjectState(state);
  assert.deepEqual(Object.keys(groups.projectDocument).sort(),['highlights','streetOrder','streets']);
  assert.deepEqual(Object.keys(groups.legacy).sort(),['ribbon1','ribbon3']);
  assert.equal(LEGACY_PROJECT_KEYS.length,4);
  assert.deepEqual(groups.extras,{futureField:'kept'});
  assert.deepEqual(assembleProjectState(groups),state);
  assert.equal(Object.values(groups).reduce((count,group)=>count+Object.keys(group).length,0),Object.keys(state).length);
});

test('top-level field audit covers every contract/default key with explicit visibility and ownership', () => {
  const audit=JSON.parse(readFileSync(new URL('../../tools/project-state-field-audit.json',import.meta.url),'utf8'));
  assert.equal(Object.keys(audit.fields).length,62);
  assert.deepEqual(audit.groups.extras,[]);
  assert.deepEqual(audit.groups.legacy,[...LEGACY_PROJECT_KEYS]);
  for(const [key,field] of Object.entries(audit.fields)){
    const groups=splitProjectState({[key]:1});
    const actual=Object.keys(groups).find(name=>name!=='extras'&&Object.hasOwn(groups[name],key))||'extras';
    assert.equal(field.owner,actual,key+' owner');
    assert.equal(field.visitorPublic,field.owner==='projectDocument'||field.owner==='presentation',key+' visibility');
    if(field.owner==='legacy')assert.equal(field.visitorPublic,false,key+' legacy visibility');
  }
});

test('runtime-owned groups are populated only from explicit runtime adapters', () => {
  const runtime={
    editorSession:{activePage:'guests',workspace:'inspect',preview:true},
    syncState:{revision:'rev-4',dirty:true,conflicted:false},
    publication:{url:'https://example.test/site',status:'live'},
    visitorState:{wishlist:{booths:['b1'],products:['p1']}}
  };
  const state={eventName:'测试',futureField:'kept'};
  const groups=splitProjectState(state,runtime);
  assert.deepEqual(groups.editorSession,runtime.editorSession);
  assert.deepEqual(groups.syncState,runtime.syncState);
  assert.deepEqual(groups.publication,runtime.publication);
  assert.deepEqual(groups.visitorState,runtime.visitorState);
  assert.deepEqual(groups.extras,{futureField:'kept'});
  assert.deepEqual(Object.keys(groups.projectDocument),['eventName']);
  assert.deepEqual(assembleProjectState(groups),state,'separate runtime state never enters persisted flat state');
});
