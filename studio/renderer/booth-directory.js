import {paintDirectory} from './directory-view.js';
import * as directoryQuery from './directory-query.js';
import {createDirectoryRenderer} from './directory-cards.js';
import {showBoothDetail} from './booth-detail.js';
import {visitorWishlistKey,normalizeVisitorWishlist,visibleDirectoryPage,visitorBoothDetailHtml,visitorDirectorySearch} from './visitor-state.js';

export function createBoothDirectory({getState,getMode,mount,field,esc,send,enhanceImages,bindStreetFilter,interactive=true}){
  let events;
  function wishlistKey(){
    return visitorWishlistKey(getState());
  }
  function wishlistForMode(){return getMode()==='edit'?{booths:[],products:[]}:readWishlist()}
  function readWishlist(){
    try{
      const raw=JSON.parse(localStorage.getItem(wishlistKey())||'{}'),result=normalizeVisitorWishlist(raw,getState());
      if(result.changed)localStorage.setItem(wishlistKey(),JSON.stringify(result.wish));
      return result.wish;
    }catch{return {booths:[],products:[]}}
  }
  const normalizeDirectorySearch=visitorDirectorySearch;

  function renderBooths(){
    const state=getState(),box=mount('booths','#booths .booth-directory-rich');if(!box)return;
    // Opt-in gate used by probes/tests to measure a page-only first paint. It is
    // never set by default; production markup still has to opt in explicitly.
    if(box.dataset.directoryPageOnly!=='1'){
      try{if(typeof location!=='undefined'&&new URLSearchParams(location.search).get('oeDirectoryPageOnly')==='1')box.dataset.directoryPageOnly='1'}catch{}
    }
    const pageOnly=box.dataset.directoryPageOnly==='1';
    const previousView=box.dataset.directoryView==='products'?'products':'booths';
    const previousPage=box.dataset.directoryPage||'1';
    const previousSaved=innerWidth<=820?'0':(box.dataset.directorySaved||'0');
    const previousBoothFilter=box.dataset.directoryBoothFilter||'';
    const previousBoothLabel=box.dataset.directoryBoothLabel||'';
    const liveQuery=box.querySelector('[data-directory-search]')?.value;
    if(liveQuery!==undefined){
      if(previousView==='products')box.dataset.productQuery=liveQuery;
      else box.dataset.boothQuery=liveQuery;
    }
    const previousBoothQuery=box.dataset.boothQuery||'';
    const previousProductQuery=box.dataset.productQuery||'';
    const previousQuery=previousView==='products'?previousProductQuery:previousBoothQuery;
    const saved=wishlistForMode();
    const renderer=createDirectoryRenderer({state,mode:getMode(),normalizeSearch:normalizeDirectorySearch,esc,field});
    const {model,render:renderCard}=renderer;
    // In gated mode no full card markup is materialised: paintDirectory renders
    // just the current page from the plain-data model and project state.
    const boothCards=pageOnly?'':model.booths.map(record=>renderCard('booths',record.index,saved)).join('');
    const productCards=pageOnly?'':model.products.map(record=>renderCard('products',record.index,saved)).join('');
    box.dataset.directoryView=previousView;box.dataset.directoryPage=previousPage;box.dataset.directorySaved=previousSaved;box.dataset.directoryBoothFilter=previousBoothFilter;box.dataset.directoryBoothLabel=previousBoothLabel;box.dataset.boothQuery=previousBoothQuery;box.dataset.productQuery=previousProductQuery;
    box.innerHTML='<div class="booth-directory-tools"><div class="directory-tabs" role="tablist" aria-label="摊位与制品"><button type="button" role="tab" aria-selected="'+(previousView==='booths'?'true':'false')+'" class="'+(previousView==='booths'?'active':'')+'" data-directory-view-btn="booths">摊位</button><button type="button" role="tab" aria-selected="'+(previousView==='products'?'true':'false')+'" class="'+(previousView==='products'?'active':'')+'" data-directory-view-btn="products">制品</button></div><div class="booth-search"><span class="booth-search-icon" aria-hidden="true"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg></span><input type="search" data-directory-search value="'+esc(previousQuery)+'" placeholder="搜索社团，或制品名称 / Tag" aria-label="搜索摊位与制品"><button type="button" class="directory-search-clear" data-directory-search-clear aria-label="清除搜索" title="清除搜索"'+(previousQuery?'':' hidden')+'>×</button></div><button type="button" data-directory-saved class="'+(previousSaved==='1'?'active':'')+'">收藏社团 <b data-wishlist-count>'+saved.booths.length+'</b></button></div><div class="directory-context" data-directory-context hidden><span></span><button type="button" data-clear-booth-filter>查看全部制品 ×</button></div><div class="booth-directory-grid" role="tabpanel" data-directory-grid="booths">'+boothCards+'</div><div class="product-directory-grid" role="tabpanel" data-directory-grid="products" hidden>'+productCards+'</div><div class="booth-no-result" hidden><b>没有找到匹配内容</b><span>当前搜索或筛选条件下没有结果。</span><button type="button" data-directory-reset>清除搜索与筛选</button></div><nav class="directory-pagination" aria-label="分页"></nav>';
    // The source is a plain model plus a render callback. No detached card nodes
    // or per-card HTML snapshots are retained by the interactive directory.
    box.__oeDirectorySource={model,render:renderCard,grids:{booths:box.querySelector('[data-directory-grid="booths"]'),products:box.querySelector('[data-directory-grid="products"]')},afterRender:bindStreetFilter};
    if(!interactive){bindStreetFilter();return;}
    // The outer mount survives innerHTML replacement. Retire its old listeners.
    events?.abort();
    events=new AbortController();
    const {signal}=events;
    bindStreetFilter();
    const apply=()=>{paintDirectory(box,wishlistForMode(),visibleDirectoryPage,normalizeDirectorySearch,directoryQuery);enhanceImages()};
    box._applyDirectory=apply;
    const toggleDirectorySaved=(kind,id)=>{
      const wish=readWishlist(),key=kind==='booth'?'booths':'products',set=new Set(wish[key]);
      set.has(id)?set.delete(id):set.add(id);wish[key]=[...set];
      try{localStorage.setItem(wishlistKey(),JSON.stringify(wish))}catch(error){console.warn('[OnlyEvent]',error)}
      apply();
    };
    const searchInput=box.querySelector('[data-directory-search]');
    // Initial full-render cards keep direct handlers (also used by the DOM-free
    // renderer unit fixture); page-only cards rely on the delegated box handler.
    box.querySelectorAll('[data-oe-item="booths"]').forEach(card=>card.addEventListener('click',e=>{
      if(getMode()==='edit'){
        if(e.target.closest?.('[data-oe-field],[data-view-booth-products],[data-favorite-booth]'))return;
        e.preventDefault();e.stopPropagation();
        send?.({type:'OE_SELECT_ITEM',collection:'booths',index:Number(card.dataset.oeIndex)});
        return;
      }
      if(!e.target.closest?.('button,a,[data-oe-field],[data-product-lightbox]')){e.preventDefault();e.stopPropagation();showBoothDetail(card,getState(),esc,visitorBoothDetailHtml)}
    },{signal}));
    box.querySelectorAll('[data-product-edit-booth]').forEach(card=>card.addEventListener('click',e=>{
      if(getMode()!=='edit'||e.target.closest?.('[data-oe-field],[data-wishlist-product]'))return;
      e.preventDefault();e.stopPropagation();
      send?.({type:'OE_SELECT_PRODUCT',boothIndex:Number(card.dataset.productEditBooth),productIndex:Number(card.dataset.productEditIndex),focusImage:!!e.target.closest?.('[data-oe-image]')});
    },{signal}));
    box.querySelector('[data-directory-search-clear]')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      if(!searchInput)return;
      searchInput.value='';
      onDirectorySearch({target:searchInput});
      searchInput.focus({preventScroll:true});
    },{signal});
    box.addEventListener('click',e=>{
      const favorite=e.target.closest?.('[data-favorite-booth]');
      if(favorite){
        if(getMode()!=='preview')return;
        e.preventDefault();e.stopPropagation();toggleDirectorySaved('booth',favorite.dataset.favoriteBooth);return;
      }
      const wishlistButton=e.target.closest?.('[data-wishlist-product]');
      if(wishlistButton){
        if(getMode()!=='preview')return;
        e.preventDefault();e.stopPropagation();toggleDirectorySaved('product',wishlistButton.dataset.wishlistProduct);return;
      }
      const viewButton=e.target.closest?.('[data-directory-view-btn]');
      if(viewButton){
        e.preventDefault();e.stopPropagation();
        const next=viewButton.dataset.directoryViewBtn==='products'?'products':'booths';
        box.dataset.directoryView=next;box.dataset.directoryPage='1';box.dataset.directorySaved='0';box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';
        if(searchInput)searchInput.value=next==='products'?(box.dataset.productQuery||''):(box.dataset.boothQuery||'');
        apply();return;
      }
      const productsButton=e.target.closest?.('[data-view-booth-products]');
      if(productsButton){
        if(productsButton.disabled)return;e.preventDefault();e.stopPropagation();
        box.dataset.directoryView='products';box.dataset.directoryPage='1';box.dataset.directorySaved='0';box.dataset.directoryBoothFilter=productsButton.dataset.viewBoothProducts;box.dataset.directoryBoothLabel=productsButton.dataset.boothLabel||'';box.dataset.productQuery='';
        if(searchInput)searchInput.value='';
        apply();return;
      }
      if(e.target.closest?.('[data-clear-booth-filter]')){e.preventDefault();e.stopPropagation();box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';box.dataset.directoryPage='1';apply();return}
      if(e.target.closest?.('[data-directory-reset]')){
        e.preventDefault();e.stopPropagation();box.dataset.directorySaved='0';box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';box.dataset.directoryPage='1';
        box.dataset.directoryStreetFilter='';
        const streetBar=document.querySelector('[data-oe-mount="street-filter"]');
        if(streetBar){streetBar.dataset.street='';streetBar.querySelectorAll('[data-street-pick]').forEach(button=>button.classList.toggle('active',!button.dataset.streetPick))}
        if(box.dataset.directoryView==='products')box.dataset.productQuery='';else box.dataset.boothQuery='';
        if(searchInput)searchInput.value='';apply();return;
      }
      const savedButton=e.target.closest?.('button[data-directory-saved]');
      if(savedButton){
        e.preventDefault();e.stopPropagation();box.dataset.directorySaved=box.dataset.directorySaved==='1'?'0':'1';box.dataset.directoryPage='1';apply();return;
      }
      const pageBtn=e.target.closest?.('button[data-directory-page]');
      if(pageBtn&&!pageBtn.disabled){e.preventDefault();e.stopPropagation();box.dataset.directoryPage=pageBtn.dataset.directoryPage;apply();return}
      // Product detail is a visitor interaction. In edit mode the delegated
      // card handler below opens the product inspector instead.
      const productCard=e.target.closest?.('[data-directory-card][data-kind="product"]');
      if(productCard&&getMode()!=='edit'&&!e.target.closest?.('button,a,[data-product-lightbox],[data-oe-field],[data-wishlist-product]')&&typeof window.__oeOpenProductDetail==='function'){
        const booth=state.booths?.[Number(productCard.dataset.productEditBooth)],product=booth?.products?.[Number(productCard.dataset.productEditIndex)];
        if(product){e.preventDefault();e.stopImmediatePropagation();window.__oeOpenProductDetail({id:String(product.id||''),name:String(product.name||''),price:String(product.price||''),image:String(product.image||''),tag:String(product.tag||''),note:String(product.note||''),boothId:String(booth.id||''),boothName:String(booth.name||''),boothNo:String(booth.no||'')});return}
      }
      const boothCard=e.target.closest?.('[data-oe-item="booths"]');
      if(boothCard){
        if(getMode()==='edit'){
          if(e.target.closest?.('[data-oe-field],[data-view-booth-products],[data-favorite-booth]'))return;
          e.preventDefault();e.stopPropagation();
          send?.({type:'OE_SELECT_ITEM',collection:'booths',index:Number(boothCard.dataset.oeIndex)});
          return;
        }
        if(!e.target.closest?.('button,a,[data-oe-field],[data-product-lightbox]')){e.preventDefault();e.stopPropagation();showBoothDetail(boothCard,getState(),esc,visitorBoothDetailHtml)}
        return;
      }
      const productEditCard=e.target.closest?.('[data-product-edit-booth]');
      if(productEditCard&&getMode()==='edit'&&!e.target.closest?.('[data-oe-field],[data-wishlist-product]')){
        e.preventDefault();e.stopPropagation();
        send?.({type:'OE_SELECT_PRODUCT',boothIndex:Number(productEditCard.dataset.productEditBooth),productIndex:Number(productEditCard.dataset.productEditIndex),focusImage:!!e.target.closest?.('[data-oe-image]')});
      }
    },{signal});
    const onDirectorySearch=e=>{
      if(!e.target.matches('[data-directory-search]'))return;
      const view=box.dataset.directoryView==='products'?'products':'booths';
      if(view==='products')box.dataset.productQuery=e.target.value;else box.dataset.boothQuery=e.target.value;
      box.dataset.directoryPage='1';apply();
    };
    if(searchInput){searchInput.addEventListener('input',onDirectorySearch,{signal});searchInput.addEventListener('search',onDirectorySearch,{signal})}
    // Keep one guard on the outer mount so clicks in the gaps of re-rendered
    // grids cannot escape to document-level visitors.
    box.addEventListener('click',e=>{
      const interactiveTarget=e.target.closest?.('[data-directory-view-btn],[data-directory-search],[data-directory-search-clear],button[data-directory-saved],[data-view-booth-products],[data-clear-booth-filter],[data-directory-reset],[data-directory-page],[data-product-lightbox],[data-oe-image],[data-wishlist-product],[data-favorite-booth],[data-oe-item],[data-product-edit-booth],[data-directory-card] [data-oe-field]');
      if(!interactiveTarget){e.preventDefault();e.stopImmediatePropagation()}
    },{capture:true,signal});
    apply();
  }
  return renderBooths;
}
