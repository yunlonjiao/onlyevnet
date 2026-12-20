import test from 'node:test';
import assert from 'node:assert/strict';
import {configureImage,watchImages} from '../../v8/renderer/image-loading.js';
import {applyReadableType} from '../../v8/renderer/readable-type.js';

function image(hero, attrs={}) {
  return {nodeType:1,localName:'img',closest:()=>hero,
    hasAttribute(key){return (key==='fetchpriority'?'fetchPriority':key) in this},...attrs};
}
test('hero and content images receive different defaults',()=>{
  const hero=image(true),card=image(false);
  configureImage(hero);configureImage(card);
  assert.deepEqual([hero.loading,hero.fetchPriority,hero.decoding],['eager','high','async']);
  assert.deepEqual([card.loading,card.fetchPriority,card.decoding],['lazy',undefined,'async']);
});
test('explicit template settings survive preview and export passes',()=>{
  const img=image(true,{loading:'lazy',decoding:'sync',fetchPriority:'low'});
  configureImage(img);configureImage(img);
  assert.deepEqual([img.loading,img.decoding,img.fetchPriority],['lazy','sync','low']);
  const lazy=image(true,{loading:'lazy'});
  configureImage(lazy);
  assert.equal(lazy.fetchPriority,undefined);
});
test('observer only visits newly attached subtrees and skips overlapping records',t=>{
  let notify,scans=0;
  globalThis.MutationObserver=class {constructor(fn){notify=fn} observe(){}};
  t.after(()=>delete globalThis.MutationObserver);
  const removed=image(true),direct=image(true),nested=image(false);
  const root={contains:node=>node!==removed};
  const parent={nodeType:1,childElementCount:1,parentElement:root,querySelectorAll(){scans++;return [nested]}};
  nested.parentElement=parent;
  watchImages(root);
  notify([{addedNodes:[{nodeType:3},removed]}]);
  assert.equal(scans,0);
  notify([{addedNodes:[parent,direct]},{addedNodes:[nested,parent]}]);
  assert.equal(scans,1);
  assert.deepEqual([direct.loading,nested.loading,removed.loading],['eager','lazy',undefined]);
});
test('text measurement deduplicates siblings and restores the original inline style',t=>{
  let value='10px',priority='',reads=0;
  const flags=new Set();
  const el={closest:()=>null,classList:{add:k=>flags.add(k),remove:(...ks)=>ks.forEach(k=>flags.delete(k))},
    style:{getPropertyValue:()=>value,getPropertyPriority:()=>priority,setProperty:(_,v,p)=>{value=v;priority=p}}};
  globalThis.NodeFilter={SHOW_TEXT:4};
  globalThis.document={querySelectorAll:()=>flags.size?[el]:[],createTreeWalker(){
    let count=2;
    return {nextNode:()=>count-->0?{parentElement:el,nodeValue:'Only'}:null};
  }};
  globalThis.getComputedStyle=()=>({fontSize:++reads===1?'10px':'16px'});
  t.after(()=>{delete globalThis.NodeFilter;delete globalThis.document;delete globalThis.getComputedStyle});
  applyReadableType();
  assert.equal(reads,1);
  assert.match(value,/--oe-readable-size/);
  applyReadableType();
  assert.deepEqual([value,priority,flags.size],['10px','',0]);
});
