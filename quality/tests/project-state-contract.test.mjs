import test from 'node:test';
import assert from 'node:assert/strict';
import {PROJECT_DOCUMENT_KEYS,PRESENTATION_KEYS,splitProjectState,assembleProjectState} from '../../studio/shared/project-state-contract.js';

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
