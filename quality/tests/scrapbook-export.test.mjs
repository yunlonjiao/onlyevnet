import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {previewStyle} from '../../v8/templates/02-scrapbook/styles.js';

const url=new URL('../../v8/renderer/export.js',import.meta.url);
const source=readFileSync(url,'utf8')
  .replaceAll("from '/v8/renderer/","from './")
  .replaceAll("from './","from '"+new URL('.',url));
const {createStandaloneExporter}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));

function render(hash,options={}){
  const state={templateId:'02-scrapbook',guests:[{id:'g'}],booths:[{id:'b'}],...options};
  const clone={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};
  const hidden=new Set(),scroll=[];
  const nodes=new Map(['#booths','#home-guests','#guests','#guest-g'].map(id=>[id,{
    classList:{toggle(name,value){if(name==='oe-page-hidden')value?hidden.add(id):hidden.delete(id)}},
    scrollIntoView(){scroll.push(id)}
  }]));
  let click;
  const document={
    documentElement:{dataset:{oeTemplate:state.templateId}},
    body:{cloneNode:()=>clone,dataset:{}},
    createTreeWalker:()=>({nextNode:()=>null}),
    querySelector:key=>nodes.get(key)||null,querySelectorAll:()=>[],addEventListener(type,handler){if(type==='click')click=handler}
  };
  globalThis.document=document;
  globalThis.NodeFilter={SHOW_COMMENT:128};
  let html;
  try{
    html=createStandaloneExporter({getState:()=>state,previewStyle,escapeHtml:String})();
  }finally{
    delete globalThis.document;
    delete globalThis.NodeFilter;
  }
  const script=html.match(/<script>([\s\S]+?)<\/script>/)[1];
  runInNewContext(script,{document,CSS:{escape:String},setInterval:()=>0,location:{hash},matchMedia:()=>({matches:false}),requestAnimationFrame:fn=>fn()});
  function navigate(pageLink){
    const anchor={dataset:{pageLink}};
    click({preventDefault(){},target:{closest:selector=>selector==='a[href^="#"]'?anchor:null}});
  }
  function jumpToGuest(guestId){
    const anchor={dataset:{guestId}};
    click({preventDefault(){},target:{closest:selector=>selector==='a[data-guest-id]'?anchor:null}});
  }
  return {jumpToGuest,body:html.match(/<body[^>]*>/)[0],get page(){return document.body.dataset.oeCurrentPage},hidden,scroll,navigate};
}

test('Scrapbook export initializes the body and routes to booths',()=>{
  const view=render('#booths',{heroDisplayMode:'wide'});
  assert.match(view.body,/data-oe-template="02-scrapbook"/);
  assert.match(view.body,/data-oe-hero-mode="wide"/);
  assert.equal(view.page,'booths');
  assert.ok(view.hidden.has('#home-guests'));
  assert.ok(!view.hidden.has('#booths'));
});

test('Scrapbook guest links return to the homepage carousel',()=>{
  for(const hash of ['#guests','#home-guests']){
    const view=render(hash);
    assert.equal(view.page,'home');
    assert.deepEqual(view.scroll,['#home-guests']);
    assert.ok(!view.hidden.has('#home-guests'));
    assert.ok(view.hidden.has('#booths'));
  }
});

test('disabled sections remain hidden and unavailable routes fall back to home',()=>{
  const view=render('#booths',{modules:{booths:false,guests:false}});
  assert.equal(view.page,'home');
  assert.ok(view.hidden.has('#booths'));
  assert.ok(view.hidden.has('#home-guests'));
});

test('other templates keep standalone guest pages',()=>{
  const view=render('#guests',{templateId:'01-ip-only'});
  assert.doesNotMatch(view.body,/data-oe-template="02-scrapbook"/);
  assert.equal(view.page,undefined);
  assert.ok(!view.hidden.has('#guests'));
  assert.deepEqual(view.scroll,[]);
});

test('clicking between booths and guests updates both the route and section visibility',()=>{
  const view=render('#booths');
  view.navigate('guests');
  assert.equal(view.page,'home');
  assert.ok(view.hidden.has('#booths'));
  assert.ok(!view.hidden.has('#home-guests'));
  assert.deepEqual(view.scroll,['#home-guests']);
  view.navigate('booths');
  assert.equal(view.page,'booths');
  assert.ok(view.hidden.has('#home-guests'));
  assert.ok(!view.hidden.has('#booths'));
});

test('a guest card link scrolls only once to the requested guest',()=>{
  const view=render('#booths');
  view.jumpToGuest('g');
  assert.equal(view.page,'home');
  assert.deepEqual(view.scroll,['#guest-g']);
});
