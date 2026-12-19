import test from 'node:test';
import assert from 'node:assert/strict';
import {visitorWishlistKey,normalizeVisitorWishlist,visibleDirectoryPage} from '../../studio/renderer/visitor-state.js';

test('visitor wishlist drops ids that no longer exist in the project',()=>{
  const state={eventName:'Spring Expo',booths:[{id:'b1',products:[{id:'p1'}]},{id:'b2',products:[]}]};
  assert.equal(visitorWishlistKey(state),'oe-wishlist:spring-expo');
  const kept=normalizeVisitorWishlist({booths:['b1','gone'],products:['p1','x']},state);
  assert.deepEqual(kept.wish,{booths:['b1'],products:['p1']});
  assert.equal(kept.changed,true);
  assert.equal(normalizeVisitorWishlist({booths:['b1'],products:['p1']},state).changed,false);
});

test('visitor directory search and pagination is one calculation for preview and export',()=>{
  const items=[
    {boothId:'b1',search:'社团 一 画集'},
    {boothId:'b2',search:'社团 二 手作'},
    {boothId:'b3',search:'社团 三 画集'}
  ];
  const wish={booths:['b2'],products:[]};
  const page=visibleDirectoryPage(items,'booths','画集',false,'',wish,1,2);
  assert.deepEqual(page,{pages:1,page:1,total:2,visible:[0,2]});
  assert.equal(visibleDirectoryPage(items,'booths','画集',true,'',wish,1,2).total,0);
  assert.deepEqual(visibleDirectoryPage(items,'booths','画集',false,'',{booths:[],products:[]},5,1).visible,[2]);
  assert.deepEqual(visibleDirectoryPage(items,'booths','  社团 二 ',false,'',{booths:[],products:[]},1,10).visible,[1]);
  const products=[{boothId:'b1',productId:'p1',search:'x'},{boothId:'b2',productId:'p2',search:'y'}];
  assert.deepEqual(visibleDirectoryPage(products,'products','',true,'',{booths:[],products:['p2']},1,10).visible,[1]);
});
