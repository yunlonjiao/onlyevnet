import test from 'node:test';
import assert from 'node:assert/strict';
import {Script,runInNewContext} from 'node:vm';
import {createStandaloneExporter} from '../../studio/renderer/export.js';
import {createBoothDirectory} from '../../studio/renderer/booth-directory.js';
import {showBoothDetail} from '../../studio/renderer/booth-detail.js';
import {paintDirectory} from '../../studio/renderer/directory-view.js';
import {visibleDirectoryPage,visitorDirectorySearch,visitorBoothDetailHtml} from '../../studio/renderer/visitor-state.js';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const templateProfiles=Object.fromEntries(await Promise.all(OFFICIAL_TEMPLATE_IDS.map(async id=>{
  const module=await import('../../studio/templates/'+id+'.js');
  return [id,structuredClone(Object.values(module)[0].defaults.presentationProfile||{})];
})));
function install(t,values){
  for(const [key,value] of Object.entries(values)){
    const descriptor=Object.getOwnPropertyDescriptor(globalThis,key);
    globalThis[key]=value;
    t.after(()=>{if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key]});
  }
}
function fixture(t,templateId){
  const state={templateId,eventName:'活动</script>',eventStatusMode:'manual',eventStatus:'live',
    presentationProfile:templateProfiles[templateId],
    booths:[{id:'b',name:'社团',products:[{id:'p',name:'纪念票',price:'¥88'}]}]};
  const detail={};
  const dialog={querySelector:()=>detail,showModal(){this.open=true}};
  const clone={innerHTML:'<main>访客</main>',querySelector:()=>null,querySelectorAll:()=>[]};
  const document={documentElement:{dataset:{oeTemplate:templateId}},body:{cloneNode:()=>clone},
    createTreeWalker:()=>({nextNode:()=>false}),querySelector:s=>s==='#oeBoothDetail'?dialog:null};
  // This unit fixture exercises the temporary full-DOM fallback with a tiny
  // synthetic DOM (no page-only grids). Production now defaults to page-only.
  install(t,{document,NodeFilter:{SHOW_COMMENT:128},innerWidth:1440,__OE_DIRECTORY_PAGE_ONLY_DEFAULT__:false});
  return {state,dialog,detail,document};
}
for(const id of OFFICIAL_TEMPLATE_IDS)test(id+' preview and serialized booth dialogs show the same products',t=>{
  const {state,dialog,detail,document}=fixture(t,id);
  const card={dataset:{boothId:'b'},addEventListener(_,handler){this.click=handler}};
  const box=Object.assign(new EventTarget(),{dataset:{},querySelector:()=>null,
    querySelectorAll:s=>s==='[data-oe-item="booths"]'?[card]:[]});
  const render=createBoothDirectory({getState:()=>state,getMode:()=>'preview',mount:()=>box,
    field:()=>'',esc,bindStreetFilter(){},enhanceImages(){}});
  render();
  render();
  card.click({target:{closest:()=>null},preventDefault(){},stopPropagation(){}});
  assert.equal(dialog.open,true);
  assert.match(detail.innerHTML,/纪念票/);
  assert.equal(detail.innerHTML.includes('¥88'),id!=='03-creator-market');
  const expected=detail.innerHTML;
  dialog.open=false;
  detail.innerHTML='';
  showBoothDetail(card,state,esc,visitorBoothDetailHtml);
  assert.equal(dialog.open,true);
  assert.equal(detail.innerHTML,expected);
  dialog.open=false;
  detail.innerHTML='';
  const html=createStandaloneExporter({getState:()=>state,previewStyle:'body{}',escapeHtml:esc})();
  assert.ok(!html.includes('活动</script>'));
  const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match=>match[1]);
  assert.equal(scripts.length,2);
  scripts.forEach(code=>new Script(code));
  assert.ok(scripts[0].includes('OnlyEventVisitor.mountVisitor'));
  assert.equal(scripts[0].includes('const openBoothDetail='),false);
  let clicks=0;
  const event=new Event('click',{cancelable:true});
  box.closest=selector=>selector.includes('[data-directory-page]')?{dataset:{directoryPage:'2'}}:null;
  event.preventDefault=()=>{clicks++};
  box.dispatchEvent(event);
  assert.equal(clicks,1);
});

test('directory pagination, filtered search and saved products work without module globals',()=>{
  const standalone=runInNewContext('('+paintDirectory.toString()+')');
  for(const paint of [paintDirectory,standalone]){
    const cards=Array.from({length:21},(_,i)=>({dataset:{productId:String(i),boothId:'b',search:'p'+i}}));
    const input={value:''},pager={},count={},empty={};
    const elements={'[data-directory-search]':input,'.directory-pagination':pager,
      '[data-wishlist-count]':count,'.booth-no-result':empty};
    const box={dataset:{directoryView:'products',directoryPage:'2'},querySelector:s=>elements[s],
      querySelectorAll:s=>s.includes('[data-directory-card]')?cards:[]};
    const apply=()=>paint(box,{booths:[],products:['20']},visibleDirectoryPage,visitorDirectorySearch);
    apply();
    assert.deepEqual(cards.filter(c=>!c.hidden),[cards[20]]);
    assert.match(pager.innerHTML,/2 \/ 2/);
    input.value='Ｐ２０';
    box.dataset.directorySaved='1';
    apply();
    assert.equal(box.dataset.directoryPage,'1');
    assert.equal(count.textContent,'1');
    assert.deepEqual(cards.filter(c=>!c.hidden),[cards[20]]);
    input.value='none';
    apply();
    assert.equal(empty.hidden,false);
  }
});
