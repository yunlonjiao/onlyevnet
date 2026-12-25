import test from 'node:test';
import assert from 'node:assert/strict';
import {createDirectoryController,getDirectoryController} from '../../studio/renderer/directory-controller.js';

function fixture(box,model,onDestroy){
  return createDirectoryController({box,model,render:()=>'',grids:{booths:null,products:null},getWish:()=>({booths:[],products:[]}),visiblePage:()=>({pages:1,page:1,total:0,visible:[]}),normalize:String,query:{},onDestroy});
}

test('directory controllers are independent WeakMap entries with explicit lifecycle',()=>{
  const a={dataset:{},querySelector:()=>null},b={dataset:{directoryView:'products',directoryPage:'3'},querySelector:()=>null};
  let destroyed=0;
  const first=fixture(a,{booths:[{boothId:'a'}],products:[]},()=>{destroyed++});
  const second=fixture(b,{booths:[],products:[{productId:'p'}]});
  assert.equal(getDirectoryController(a),first);
  assert.equal(getDirectoryController(b),second);
  assert.deepEqual(first.getViewState(),{view:'booths',page:'1'});
  assert.deepEqual(second.getViewState(),{view:'products',page:'3'});
  assert.equal(first.reveal({view:'products',id:'missing'}),false);
  first.destroy();
  assert.equal(getDirectoryController(a),null);
  assert.equal(getDirectoryController(b),second);
  assert.equal(first.model,null);
  assert.equal(destroyed,1);
  assert.equal(first.reveal({view:'booths',id:'a'}),false);
  second.destroy();
  assert.equal(getDirectoryController(b),null);
  assert.equal(second.model,null);
});
