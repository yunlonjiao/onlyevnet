import {test} from 'node:test';
import assert from 'node:assert/strict';
import {resolveCloudProject,loadSwitchedDraft} from '../../studio/editor/studio-cloud-bootstrap.js';

test('a stale bookmark reopens the pending target draft with its original revision',async()=>{
  const previous=globalThis.localStorage;
  const data=new Map([['target','{"eventName":"offline"}'],['target:dirty','1'],['target:baseVersion','v2']]);
  globalThis.localStorage={getItem:key=>data.get(key)??null};
  try {
    const draft=await loadSwitchedDraft('target',{defaults:{theme:'target'}},{
      baseline:{eventName:'remote'},version:'v3'
    });
    assert.deepEqual(draft.state,{theme:'target',eventName:'offline'});
    assert.equal(draft.version,'v2');
    assert.equal(draft.baseline,undefined);
  } finally {globalThis.localStorage=previous;}
});

const project={id:'p',name:'A',templateId:'01',createdAt:'v1'};
function boot(overrides={}) {
  return resolveCloudProject({
    state:{booths:[{name:'local'}]},activeTemplate:{id:'01'},projectId:'p',
    initialProjectName:'A',hasSavedProject:true,hasLocalContent:true,
    hasLocalDirty:()=>false,markLocalDirty(){},markCloudClean(){},
    readCloudSession:()=>true,listCloudProjects:async()=>[project],
    loadCloudConfig:async()=>({version:'v2',config:{cover:'changed',booths:[]}}),
    ...overrides
  });
}

test('a saved revision can clear the last booth even without a template field',async()=>{
  const result=await boot({markLocalDirty:()=>assert.fail('unexpected local write')});
  assert.deepEqual(result.state.booths,[]);
  assert.equal(result.state.cover,'changed');
  assert.equal(result.version,'v2');
});

test('clean cloud boot drops removed fields and restores only template defaults',async()=>{
  const result=await boot({state:{obsolete:'local',cover:'local'},activeTemplate:{id:'01',defaults:{theme:'blue'}}});
  assert.deepEqual(result.state,{theme:'blue',cover:'changed',booths:[]});
  assert.deepEqual(result.baseline,{cover:'changed',booths:[]});
});

test('an untouched cloud seed preserves local content and its base revision',async()=>{
  let dirty=false;
  const result=await boot({markLocalDirty:()=>{dirty=true},
    loadCloudConfig:async()=>({version:'v1',config:{booths:[]}})});
  assert.equal(result.state.booths[0].name,'local');
  assert.equal(result.version,'v1');
  assert.equal(dirty,true);
});

test('the default entry does not choose between identically named projects',async()=>{
  const result=await boot({projectId:'default',listCloudProjects:async()=>[project,{...project,id:'q'}]});
  assert.equal(result.projectId,'default');
  assert.equal(result.resolved,false);
});
