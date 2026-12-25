import test from 'node:test';
import assert from 'node:assert/strict';
import {buildDirectoryModel,findDirectoryRecord} from '../../studio/renderer/directory-model.js';
import {visibleDirectoryPage,visitorDirectorySearch} from '../../studio/renderer/visitor-state.js';

const state={
  booths:Array.from({length:40},(_,i)=>({
    id:'b'+i,no:'A'+String(i+1).padStart(2,'0'),name:'社团 '+i,type:i===7?'手工':'同人',intro:'介绍',
    products:[{id:'p'+i+'a',name:'制品 '+i+' A',tag:'亚克力'},{id:'p'+i+'b',name:'制品 '+i+' B',tag:'纸品'}]
  }))
};

test('directory model is plain project data rather than a DOM or markup snapshot',()=>{
  const model=buildDirectoryModel(state,visitorDirectorySearch);
  assert.equal(model.booths.length,40);
  assert.equal(model.products.length,80);
  assert.deepEqual(Object.keys(model.booths[0]).sort(),['boothId','boothIndex','index','search','street','view']);
  assert.deepEqual(Object.keys(model.products[0]).sort(),['boothId','boothIndex','index','productId','productIndex','search','street','view']);
  assert.equal(model.products[17].productId,'p8b');
  assert.equal(model.products[17].boothIndex,8);
  assert.equal(model.products[17].productIndex,1);
  assert.equal(findDirectoryRecord(model,'products','p39b'),79);
  assert.equal(findDirectoryRecord(model,'booths','missing'),-1);
  const serialized=JSON.stringify(model);
  assert.equal(serialized.includes('<article'),false);
  assert.equal(model.booths.some(record=>Object.values(record).some(value=>value&&typeof value==='object')),false);
});

test('directory model keeps full search, saved filtering and cross-page indexes',()=>{
  const model=buildDirectoryModel(state,visitorDirectorySearch);
  const page=visibleDirectoryPage(model.products,'products','制品 39 B',false,'',{booths:[],products:[]},1,20);
  assert.deepEqual(page,{pages:1,page:1,total:1,visible:[79]});
  const saved=visibleDirectoryPage(model.products,'products','',true,'b39',{booths:[],products:['p39b']},4,20);
  assert.deepEqual(saved,{pages:1,page:1,total:1,visible:[79]});
  const all=visibleDirectoryPage(model.booths,'booths','',false,'',{booths:[],products:[]},3,16);
  assert.deepEqual(all.visible,Array.from({length:8},(_,i)=>32+i));
  const street=visibleDirectoryPage([{search:'a',street:'A 区'},{search:'b',street:'B 区'},{search:'b2',street:'B 区'}],'booths','',false,'',{booths:[],products:[]},1,16,'B 区');
  assert.deepEqual(street,{pages:1,page:1,total:2,visible:[1,2]});
});
