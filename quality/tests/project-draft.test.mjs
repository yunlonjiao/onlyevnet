import test from 'node:test';
import assert from 'node:assert/strict';
import {createDraftTracker,hasDraft} from '../../v8/shared/project-draft.js';
import {resolveCloudProject} from '../../v8/editor/studio-cloud-bootstrap.js';

const a='onlyevent-studio-v8:01:a:iframe', b='onlyevent-studio-v8:01:b:iframe';
function storage(...keys){
  const data=new Map(keys.map(k=>[k,'1']));
  return {
    get length(){return data.size},
    key:i=>[...data.keys()][i],
    getItem:k=>data.get(k)??null,
    setItem:(k,v)=>data.set(k,v),
    removeItem:k=>data.delete(k)
  };
}

test('saving B leaves A pending across reloads',()=>{
  const db=storage(a,b);
  createDraftTracker(a,db).mark();
  assert.equal(hasDraft(b,db),false);
  const other=createDraftTracker(b,db);
  other.mark();
  other.clean();
  assert.equal(hasDraft(b,db),false);
  assert.equal(createDraftTracker(a,db).pending(),true);
});

test('late completion cannot clear another tab’s newer edits',()=>{
  const db=storage(a);
  const first=createDraftTracker(a,db);
  first.mark();
  createDraftTracker(a,db).mark();
  first.clean();
  assert.equal(hasDraft(a,db),true);
});

test('single legacy draft follows a project ID change',()=>{
  const db=storage(a,'onlyevent-studio-dirty');
  const draft=createDraftTracker(a,db);
  assert.equal(draft.pending(),true);
  draft.move(b);
  assert.equal(hasDraft(a,db),false);
  assert.equal(hasDraft(b,db),true);
  draft.clean();
  assert.equal(hasDraft(b,db),false);
});

test('ambiguous legacy drafts wait for individual edits',()=>{
  const db=storage(a,b,'onlyevent-studio-dirty');
  const first=createDraftTracker(a,db);
  assert.equal(first.dirty(),true);
  assert.equal(first.pending(),false);
  first.mark();
  assert.equal(first.pending(),true);
  assert.equal(createDraftTracker(b,db).pending(),false);
  assert.equal(hasDraft(b,db),true);
});

async function boot(overrides){
  let marked=false,loads=0;
  const result=await resolveCloudProject({
    state:{eventName:'local'},projectId:'a',hasSavedProject:true,hasLocalContent:false,
    readCloudSession:()=>true,hasLocalDirty:()=>false,markLocalDirty:()=>{marked=true},
    listCloudProjects:async()=>[{id:'a'}],quiet:true,
    loadCloudConfig:async()=>{loads++;return {config:{eventName:'remote'},version:'v2'}},
    ...overrides
  });
  return {name:result.state.eventName,marked,loads};
}

test('text-only edits survive boot while clean projects follow the cloud',async()=>{
  assert.deepEqual(await boot({hasLocalDirty:()=>true}),{name:'local',marked:false,loads:0});
  assert.deepEqual(await boot({}),{name:'remote',marked:false,loads:1});
});

test('a failed listing never queues a clean snapshot for upload',async()=>{
  const result=await boot({hasLocalContent:true,listCloudProjects:async()=>{throw Error('offline')}});
  assert.equal(result.marked,false);
});
