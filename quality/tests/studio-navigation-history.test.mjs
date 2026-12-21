import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindHistoryRestore} from '../../studio/editor/studio-history-restore.js';
import {createCanvasActions} from '../../studio/editor/studio-canvas-actions.js';
import {createProjectStore} from '../../studio/editor/studio-project-store.js';

function fixture(){
  let state={items:[{id:'a'},{id:'b'}]},page='items';
  const undo={},redo={},opened=[];
  const history=bindHistoryRestore({
    undo,redo,getState:()=>state,replace:next=>{state=next},renderCustomPageRows(){},
    getPage:()=>page,setStudioPage:p=>{page=p},customPageByKey:()=>state.custom,
    renderPageContentNav(){},collectionArray:c=>state[c],
    openCollectionManager(c,i){opened.push([c,i]);history.select(c,i)}
  });
  return {history,undo,redo,opened,state:()=>state,page:()=>page,go:p=>{page=p}};
}

test('undo and redo track the selected item by ID across reorder',()=>{
  const {history,undo,redo,opened,state}=fixture();
  assert.ok(undo.disabled&&redo.disabled);
  history.checkpoint();
  state().items.reverse();
  history.select('items',0);
  undo.onclick();
  assert.equal(state().items[1].id,'b');
  redo.onclick();
  assert.deepEqual(opened,[['items',1],['items',0]]);
  assert.ok(redo.disabled);
});

test('undo does not open the former occupant of a newly inserted row or reuse an old list selection',()=>{
  const {history,undo,redo,opened,state}=fixture();
  history.checkpoint();
  state().items.unshift({id:'new'});
  history.select('items',0);
  undo.onclick();
  redo.onclick();
  assert.deepEqual(opened,[['items',-1],['items',-1]]);
});

test('undo removes a custom page without reopening another page’s inspector',()=>{
  const {history,undo,opened,state,page,go}=fixture();
  history.select('items',0);
  history.checkpoint();
  state().custom={id:'new'};
  go('custom-new');
  undo.onclick();
  assert.equal(page(),'home');
  assert.deepEqual(opened,[]);
});

test('canvas product selection opens the product without opening the booth inspector',()=>{
  const calls=[];
  const actions=createCanvasActions({
    setWorkspace(){},syncStudioPageUI(){},getPage:()=> 'booths',renderPageContentNav(){},
    openCollectionManager:(...args)=>calls.push(args),openProductInspector:(...args)=>calls.push(args)
  });
  actions.onProduct(2,3,true);
  assert.deepEqual(calls,[['booths',2,false],[2,3,{focusImage:true}]]);
});

test('canvas field change sends a single patch and updates linked fields',t=>{
  const state={},messages=[],field={dataset:{path:'title'}},linked={};
  const store=createProjectStore({getState:()=>state,save(){},send:m=>messages.push(m)});
  const actions=createCanvasActions({$:()=>field,inspector:{querySelector:()=>linked},setDeep:store.set});
  const previous=globalThis.CSS;
  globalThis.CSS={escape:x=>x};
  t.after(()=>{if(previous)globalThis.CSS=previous;else delete globalThis.CSS});
  actions.onFieldChange('title','new');
  assert.equal(state.title,'new');
  assert.equal(field.value,'new');
  assert.equal(linked.value,'new');
  assert.deepEqual(messages,[{type:'OE_PATCH_FIELD',path:'title',value:'new'}]);
});
