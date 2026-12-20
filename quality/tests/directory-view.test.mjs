import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {createDirectoryView,resetExportDirectory} from '../../v8/renderer/directory-view.js';

function fixture() {
  const makeCards = count => Array.from({length:count},(_,i)=>{
    const flags=new Set();
    return {
      dataset:{boothId:String(i%17),productId:String(i),search:i===18?'stardust only':'shop'},
      flags, classList:{toggle:(key,on)=>on?flags.add(key):flags.delete(key),remove:key=>flags.delete(key)}
    };
  });
  const booths=makeCards(17),products=makeCards(21);
  const input={value:'',removeAttribute(){}};
  const box={
    dataset:{directoryView:'booths'},querySelector:s=>s==='[data-directory-search]'?input:null,
    querySelectorAll:s=>s==='[data-directory-card]'?[...booths,...products]:
      s.includes('"products"')?products:s.includes('"booths"')?booths:[]
  };
  return {booths,products,input,box};
}
const wish={booths:['1'],products:['18']};
for(const standalone of [false,true]){
  const api=standalone?runInNewContext('('+createDirectoryView.toString()+')()'):createDirectoryView();
  const label=standalone?'export':'preview';
  test(label+' normalizes full-width text, spaces and literal s characters',()=>{
    const {products,input,box}=fixture();
    input.value=' ＳＴＡＲＤＵＳＴ   Only ';
    Object.assign(box.dataset,{directoryView:'products',directorySaved:'1',directoryBoothFilter:'1'});
    api.applyDirectoryView(box,wish,standalone);
    assert.equal(api.normalizeDirectorySearch(input.value),'stardust only');
    assert.deepEqual(products.filter(c=>!c.flags.size),[products[18]]);
  });
  test(label+' clamps pages and keeps 16 booths or 20 products per page',()=>{
    const {booths,products,box}=fixture();
    for(const [view,cards] of [['booths',booths],['products',products]]){
      Object.assign(box.dataset,{directoryView:view,directoryPage:'99'});
      api.applyDirectoryView(box,wish,standalone);
      assert.equal(box.dataset.directoryPage,'2');
      assert.deepEqual(cards.filter(c=>!c.flags.size),cards.slice(-1));
      if(standalone)assert.equal(cards[0].hidden,true);
    }
  });
}
test('export clears editor search, wishlist and stale filters before opening page two',()=>{
  const {booths,box,input}=fixture();
  input.value='secret';
  Object.assign(box.dataset,{directoryView:'products',directorySaved:'1',directoryBoothFilter:'4',directoryPage:'2'});
  booths[16].flags.add('directory-filtered-out');
  resetExportDirectory(box);
  assert.equal(input.value,'');
  assert.equal(box.dataset.directoryBoothFilter,'');
  assert.equal(box.dataset.directorySaved,'0');
  assert.equal(box.dataset.directoryPage,'1');
  box.dataset.directoryPage='2';
  createDirectoryView().applyDirectoryView(box,wish,true);
  assert.equal(booths[16].hidden,false);
  assert.equal(booths[16].flags.size,0);
});
