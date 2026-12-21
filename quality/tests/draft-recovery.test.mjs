import test from 'node:test';
import assert from 'node:assert/strict';
import {createDraftResolver} from '../../studio/editor/draft-resolver.js';
import * as storage from '../../studio/editor/studio-storage.js';

test('cross-template resolution carries the chosen snapshot and the remote baseline',async()=>{
  const base={templateId:'a',title:'old',city:'old'};
  let received;
  const button={};
  const resolver=createDraftResolver({button,choose:async()=> 'remote',key:'test',toast:()=>{},
    revision:()=>1,snapshot:()=>({...base,title:'local'}),
    loadCloudConfig:async()=>({config:{...base,templateId:'b',city:'remote'},version:'v2'}),
    useTemplate:(...args)=>{received=args}});
  resolver.remember('v1',base);
  await resolver.reconcile('p','v1',()=>{});
  assert.equal(received,undefined);
  await button.onclick();
  assert.deepEqual(received,[{templateId:'b',title:'old',city:'remote'},'v2']);
});

test('an earlier tab cannot clear a later local save',async()=>{
  const data=new Map();
  globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const first=storage.markPendingLocal('p');
  const second=storage.markPendingLocal('p');
  await storage.clearPendingDraft('p',first);
  assert.equal(data.get('p:dirty'),second);
  await storage.clearPendingDraft('p',second);
  assert.equal(data.has('p:dirty'),false);
});

test('a slow snapshot cannot turn into an editable empty project',async()=>{
  const result=await storage.loadStudioProjectAsync({storageKey:'slow',projectId:'p'},async()=>{
    await new Promise(resolve=>setTimeout(resolve,1550));
    return {source:'indexeddb',raw:'{"title":"saved"}'};
  });
  assert.equal(result.raw,'{"title":"saved"}');
});
