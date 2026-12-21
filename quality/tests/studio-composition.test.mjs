import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDraftSession} from '../../studio/editor/studio-draft-session.js';
import {createStudioPublishing} from '../../studio/editor/studio-publishing.js';

const noop=()=>{};
test('draft session saves replacement state against the boot revision while offline',async t=>{
  const store=new Map();
  const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)
  }});
  t.after(()=>{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage});
  let state={eventName:'old'},dirty=0;
  const session=createDraftSession({
    boot:{activeTemplate:{id:'demo'},embedPreview:true,STORAGE:'draft',cloudBoot:{version:'v7'},
      draftVersionKey:()=>'version',hasLocalDirty:()=>false,markLocalDirty:()=>dirty++},
    $:()=>({}),getState:()=>state,saveState:{},toast:noop,syncContentCounts:noop,
    syncStudioIdentity:noop,syncAdminProject:noop,apply:noop
  });
  assert.equal(session.cloudSyncAvailable(),false);
  state={eventName:'updated'};
  session.save();
  assert.equal(await session.save.finish(),true);
  assert.deepEqual(JSON.parse(store.get('draft')),state);
  assert.equal(store.get('version'),'v7');
  assert.equal(dirty,1);
});

test('publishing waits for save and sync, ignores unsolicited HTML and unlocks after missing snapshot',async()=>{
  const controls=new Map(),calls=[];
  const $=key=>{
    if(!controls.has(key))controls.set(key,{addEventListener:noop});
    return controls.get(key);
  };
  let online=false;
  const publishing=createStudioPublishing({
    $,boot:{activeTemplate:{}},getState:()=>({}),getRecord:()=>null,
    cloudSyncAvailable:()=>online,finishSave:async()=>calls.push('save'),
    syncToCloud:async()=>{calls.push('sync');return null},send:()=>calls.push('export')
  });
  const primary=$('#publishPrimary'),status=$('#publishStatus');
  await primary.onclick();
  assert.match(status.textContent,/登录/);
  assert.deepEqual(calls,[]);
  online=true;
  await primary.onclick();
  assert.deepEqual(calls,['save','sync']);
  assert.equal(primary.disabled,false);
  assert.match(status.textContent,/尚未同步/);
  publishing.onExport('unrequested');
  assert.match(status.textContent,/尚未同步/);
});
