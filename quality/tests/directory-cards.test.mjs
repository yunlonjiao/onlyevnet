import test from 'node:test';
import assert from 'node:assert/strict';
import {createDirectoryRenderer} from '../../studio/renderer/directory-cards.js';
import {normalizeDirectoryQuery} from '../../studio/renderer/directory-query.js';

const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const state=templateId=>({templateId,presentationProfile:{productDirectoryLightbox:true},booths:[{id:'b1',no:'A01',name:'星屑工房',type:'同人',intro:'介绍',products:[{id:'p1',name:'新刊',tag:'原创',price:'¥30',note:'',image:'/cover.png'}]}]});
const wish={booths:['b1'],products:['p1']};

for(const [templateId,boothClass,productClass] of [['01-ip-only','booth-directory-card','directory-product-card'],['02-scrapbook','scrap-booth','scrap-product'],['03-creator-market','cm-booth','cm-product']]){
  test(templateId+' visitor card renderer keeps template art without editor fields',()=>{
    const renderer=createDirectoryRenderer({state:state(templateId),mode:'visitor',normalizeSearch:normalizeDirectoryQuery,esc});
    const booth=renderer.render('booths',0,wish),product=renderer.render('products',0,wish);
    assert.match(booth,new RegExp('class="'+boothClass+'"'));
    assert.match(product,new RegExp('class="'+productClass+'"'));
    for(const html of [booth,product]){
      assert.doesNotMatch(html,/data-oe-field|contenteditable|spellcheck|data-oe-item|data-oe-index|data-oe-image/);
    }
    assert.match(product,/loading="lazy" decoding="async"/);
    assert.match(product,/onerror="this\.hidden=true/);
    assert.match(booth,/data-favorite-booth="b1"[^>]*aria-pressed="true"/);
    assert.match(product,/data-wishlist-product="p1"[^>]*aria-pressed="true"/);
    assert.match(product,/data-product-edit-booth="0" data-product-edit-index="0"/);
  });
}

test('editor renderer keeps data-oe fields and honours mode for empty product art',()=>{
  const empty=state('01-ip-only');empty.booths[0].products[0].image='';
  let next=0;
  const field=(path,value,tag='span',cls='')=>'<'+(tag||'span')+(cls?' class="'+cls+'"':'')+' data-oe-field="'+path+'" contenteditable="'+(mode==='edit')+'">'+esc(value??'')+'</'+(tag||'span')+'>';
  let mode='edit';
  const editor=createDirectoryRenderer({state:empty,mode:'edit',normalizeSearch:normalizeDirectoryQuery,esc,field});
  assert.match(editor.render('booths',0,wish),/data-oe-field="booths\.0\.name" contenteditable="true"/);
  assert.match(editor.render('products',0,wish),/directory-product-image empty[\s\S]*＋ 制品图片/);
  mode='preview';
  const preview=createDirectoryRenderer({state:empty,mode:'preview',normalizeSearch:normalizeDirectoryQuery,esc,field});
  assert.match(preview.render('booths',0,wish),/data-oe-field="booths\.0\.name" contenteditable="false"/);
  assert.match(preview.render('products',0,wish),/directory-product-image empty" aria-hidden="true"/);
});
