import test from 'node:test';
import assert from 'node:assert/strict';
import {drawerSlots,watchLayout} from '../../v8/mobile/layout.js';
import {createRuntime} from '../../v8/renderer/runtime.js';
import {pageContentItems} from '../../v8/editor/studio-page-nav.js';

function provide(t, values) {
  for (const [key,value] of Object.entries(values)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{ if(previous) Object.defineProperty(globalThis,key,previous); else delete globalThis[key]; });
    globalThis[key]=value;
  }
}

test('mobile mounts once after controls arrive and ignores same-layout resizes',t=>{
  let phone=false, resize, notify, ready=false, attempts=0;
  const changes=[];
  provide(t,{document:{body:{}},addEventListener:(_,fn)=>resize=fn,
    MutationObserver:class {constructor(fn){notify=fn} observe(){} disconnect(){}}});
  watchLayout(()=>phone,()=>{attempts++;return ready && (active=>changes.push(active))});
  resize();
  assert.equal(attempts,0);
  phone=true; resize();
  ready=true; notify(); resize();
  for(let i=0;i<10;i++){phone=false;resize();resize();phone=true;resize()}
  assert.equal(attempts,2);
  assert.deepEqual(changes,Array(10).fill([false,true]).flat());
});

test('drawer returns nested controls to their original slots without cloning',t=>{
  provide(t,{document:{createComment:()=>({})}});
  function control(parent){
    return {parent,before(anchor){const home=this.parent;anchor.after=node=>node.parent=home}};
  }
  const block=control('sidebar'), list=control(block);
  const drawer={appendChild(node){node.parent=this}};
  const move=drawerSlots([[block,drawer],[list,drawer]]);
  move(true); list.value='draft';
  assert.equal(list.parent,drawer);
  move(false);
  assert.equal(block.parent,'sidebar');
  assert.equal(list.parent,block);
  assert.equal(list.value,'draft');
});

test('desktop explore is explicit and leaves mobile configuration unchanged',()=>{
  const args={page:'home',state:{},template:{editor:{desktopExplore:true}},config:{home:[{tool:'map'}]}};
  assert.equal(pageContentItems({...args,desktop:true})[1].collection,'explore');
  assert.deepEqual(pageContentItems(args),[{tool:'map'}]);
});

test('map pins paint once after repeated initialization and replacement',t=>{
  provide(t,{IntersectionObserver:class {disconnect(){} observe(){}},document:{createElement:()=>({})}});
  const names=[],pop={append(title){names.push(title.textContent)}};
  let pin;
  const runtime=createRuntime({qs:()=>pop,qsa:s=>s==='.pin'?[pin]:[]});
  for(const name of ['A','B']){
    pin=Object.assign(new EventTarget(),{dataset:{name}});
    runtime.initRuntime();runtime.initRuntime();
    pin.dispatchEvent(new Event('click'));
  }
  assert.deepEqual(names,['A','B']);
});
