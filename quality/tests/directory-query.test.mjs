import test from 'node:test';
import assert from 'node:assert/strict';
import {directoryMatches,directoryPageFromMatches,visibleDirectoryPage,locateDirectoryPage} from '../../studio/renderer/directory-query.js';

function scanFixture(count){
  let scans=0;
  const items=Array.from({length:count},(_,index)=>Object.freeze({
    boothId:'b'+Math.floor(index/10),productId:'p'+index,street:'A 区',
    get search(){scans++;return 'shared work '+index}
  }));
  return {items,getScans:()=>scans,resetScans:()=>{scans=0}};
}

test('locateDirectoryPage scans 10000 product matches once and calculates the last page directly',()=>{
  const fixture=scanFixture(10000),wish={booths:[],products:[]};
  const last=locateDirectoryPage(fixture.items,'products','shared',false,'',wish,9999,20,'');
  assert.equal(fixture.getScans(),10000);
  assert.equal(last.found,true);
  assert.equal(last.page,500);
  assert.equal(last.pages,500);
  assert.equal(last.total,10000);
  assert.equal(last.visible.length,20);
  assert.equal(last.visible[0],9980);
  assert.equal(last.visible.at(-1),9999);

  fixture.resetScans();
  const beforeLast=locateDirectoryPage(fixture.items,'products','shared',false,'',wish,9979,20,'');
  assert.equal(fixture.getScans(),10000);
  assert.equal(beforeLast.page,499);
  assert.equal(beforeLast.visible.at(-1),9979);
});

test('one match pass feeds both page slicing and target location for structured criteria',()=>{
  const items=Array.from({length:60},(_,i)=>({boothId:'b'+Math.floor(i/3),productId:'p'+i,search:'work '+i,street:i%2?'B 区':'A 区'}));
  const wish={booths:[],products:['p57','p58','p59','p39','p1']};
  const matches=directoryMatches(items,'products','',true,'b19',wish);
  assert.deepEqual(matches,[57,58,59]);
  const page=directoryPageFromMatches(matches,2,2);
  assert.deepEqual(page,{pages:2,page:2,total:3,visible:[59]});
  const located=locateDirectoryPage(items,'products','',true,'b19',wish,59,2);
  assert.equal(located.found,true);
  assert.equal(located.page,2);
  assert.deepEqual(located.visible,[59]);
  assert.deepEqual(visibleDirectoryPage(items,'products','',true,'b19',wish,1,2),directoryPageFromMatches(matches,1,2));
});

test('locateDirectoryPage reports filtered or missing targets without moving the page',()=>{
  const items=Array.from({length:40},(_,i)=>({boothId:'b'+i,productId:'p'+i,search:(i===39?'hidden ':'public ')+i,street:i<20?'A 区':'B 区'}));
  const wish={booths:[],products:[]};
  assert.equal(locateDirectoryPage(items,'products','public',false,'',wish,39,20,'').found,false);
  assert.equal(locateDirectoryPage(items,'products','',false,'',wish,999,20,'').found,false);
  assert.equal(locateDirectoryPage(items,'products','',false,'',wish,-1,20,'').found,false);
  assert.equal(locateDirectoryPage(items,'products','',false,'',wish,39,20,'A 区').found,false);
  const found=locateDirectoryPage(items,'products','',false,'',wish,39,20,'');
  assert.equal(found.page,2);
  assert.deepEqual(found.visible,Array.from({length:20},(_,i)=>20+i));
});
