import test from 'node:test';
import assert from 'node:assert/strict';
import {createModeHandoffStore,MODE_SWITCH_KEY} from '../../studio/renderer/mode-handoff.js';

function memoryStorage(failSet=false){
  const data=new Map();
  return {data,getItem:key=>data.has(key)?data.get(key):null,setItem:(key,value)=>{if(failSet&&key===MODE_SWITCH_KEY)throw new DOMException('quota','QuotaExceededError');data.set(key,value)},removeItem:key=>data.delete(key)};
}

test('Handoff Store normal path: write/update/consume and cleanup use one API',()=>{
  const storage=memoryStorage(),store=createModeHandoffStore({sessionStorage:storage,parent:{}});
  assert.equal(store.write({mode:'preview',entryHidden:false}),'session');
  assert.equal(store.update({entryHidden:true}),'session');
  const restored=store.consume();
  assert.equal(restored.entryHidden,true);
  assert.equal(storage.data.has(MODE_SWITCH_KEY),false);
  assert.equal(store.consume(),null);
});

test('Handoff Store memory fallback: update affects fallback and is consumed by its slot',()=>{
  const storage=memoryStorage(true),parent={};
  const store=createModeHandoffStore({sessionStorage:storage,parent,slot:'previewA'});
  assert.equal(store.write({mode:'preview',entryHidden:false,state:{eventName:'large'}}),'memory');
  assert.equal(store.update({entryHidden:true}),'memory');
  assert.equal(parent.__oeModeHandoff,undefined,'legacy global key not used');
  assert.equal(store.peek().entryHidden,true);
  const restored=store.consume();
  assert.equal(restored.entryHidden,true);
  assert.equal(restored.state.eventName,'large');
  assert.equal(store.consume(),null);
});

test('two fallback iframe slots do not overwrite each other',()=>{
  const parent={};
  const a=createModeHandoffStore({sessionStorage:memoryStorage(true),parent,slot:'previewA'});
  const b=createModeHandoffStore({sessionStorage:memoryStorage(true),parent,slot:'previewB'});
  a.write({mode:'preview',state:'a'});b.write({mode:'preview',state:'b'});
  a.update({entryHidden:true});
  assert.equal(a.consume().entryHidden,true);
  assert.equal(b.consume().state,'b');
  assert.equal(a.consume(),null);
});
