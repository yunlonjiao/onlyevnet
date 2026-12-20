import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollectionRender} from '../../v8/renderer/collection-render.js';
import {createFields} from '../../v8/renderer/fields.js';
import {createStreetFilter} from '../../v8/renderer/street-filter.js';

test('same state skips paint until mode changes or a patch invalidates the DOM',()=>{
  let mode='edit', paints=0;
  const {renderCollections:render,invalidateCollections:invalidate}=
    createCollectionRender(()=>({name:'A'}),()=>mode,()=>paints++);
  render(); render();
  assert.equal(paints,1);
  mode='preview'; render(); render();
  assert.equal(paints,2);
  invalidate(); render();
  assert.equal(paints,3);
});

test('a partial paint cannot suppress retry or rollback',()=>{
  let state=1, paints=0;
  const {renderCollections:render}=createCollectionRender(()=>state,()=> 'edit',()=>{
    paints++;
    if(state===2)throw Error('partial');
  });
  render(); state=2;
  assert.throws(render,/partial/);
  assert.throws(render,/partial/);
  state=1;render();
  assert.equal(paints,4);
});

test('full update writes each hero image once, mobile patches still work',t=>{
  t.after(()=>{delete globalThis.document});
  globalThis.document={querySelector:()=>null,body:{dataset:{}}};
  const writes=[];
  const hero={style:{setProperty:(key,value)=>writes.push([key,value])}};
  const kv={classList:{toggle(){},remove(){}}};
  const state={heroImage:'a',mobileHeroImage:'b'};
  const fields=createFields({getState:()=>state,qs:s=>({'.hero':hero,'.kv':kv})[s],qsa:()=>[]});
  fields.applyAll(state);
  assert.deepEqual(writes.filter(([key])=>key.startsWith('--oe-hero-image')),[
    ['--oe-hero-image-desktop','url("a")'],['--oe-hero-image-mobile','url("b")']
  ]);
  state.mobileHeroImage='';
  fields.applyField('mobileHeroImage','');
  assert.equal(heroValue(),'url("a")');
  function heroValue(){return writes.findLast(([key])=>key==='--oe-hero-image-mobile')[1]}
});

test('street filter binds once and navigates without a global router',t=>{
  const handlers=[];
  t.after(()=>{delete globalThis.document;delete globalThis.requestAnimationFrame});
  globalThis.document={addEventListener:(_,fn)=>handlers.push(fn),querySelector:()=>null};
  globalThis.requestAnimationFrame=()=>0;
  t.mock.timers.enable({apis:['setTimeout']});
  let jumps=0;
  const bar={dataset:{},querySelectorAll:()=>[]};
  const {bindStreetFilter}=createStreetFilter({getState:()=>({booths:[]}),qa:()=>[],
    mount:()=>bar,showBooths:()=>jumps++});
  bindStreetFilter();bindStreetFilter();
  assert.equal(handlers.length,1);
  handlers[0]({preventDefault(){},target:{closest:s=>s==='[data-street-jump]'?{dataset:{streetJump:'A'}}:null}});
  assert.equal(jumps,1);
  assert.equal(bar.dataset.street,'A');
});
