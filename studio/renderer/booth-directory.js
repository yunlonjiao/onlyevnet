import {paintDirectory} from './directory-view.js';
import {showBoothDetail} from './booth-detail.js';
import {boothMarkup,productMarkup} from './ip-only-component-adapters-lazy.js';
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
    const saved=wishlistForMode(),savedBooths=new Set(saved.booths),savedProducts=new Set(saved.products);
    const boothCards=(state.booths||[]).map((b,i)=>{
      const logo=b.logo?'<img class="booth-logo" loading="lazy" decoding="async" src="'+esc(b.logo)+'" alt="'+esc(b.name||'摊位')+' logo">':'<div class="booth-logo booth-logo-empty" aria-hidden="true">'+esc((b.no||'摊').slice(0,2))+'</div>';
      const fav=savedBooths.has(b.id),search=normalizeDirectorySearch([b.no,b.name,b.type,b.intro,...(b.products||[]).flatMap(p=>[p.name,p.tag])].filter(Boolean).join(' '));
      const productCount=(b.products||[]).length;
      const adapted=boothMarkup({state,b,i,field,esc,logo,fav,search,productCount});
      if(adapted)return adapted;
      return '<article class="booth-directory-card" id="booth-'+esc(b.id)+'" data-directory-card data-kind="booth" data-booth-id="'+esc(b.id)+'" data-street="'+esc(String(b.street||''))+'" data-search="'+esc(search)+'" data-oe-item="booths" data-oe-index="'+i+'"><div class="booth-card-head">'+logo+'<div>'+field('booths.'+i+'.no',b.no||'','span','booth-no')+field('booths.'+i+'.name',b.name||'','h3')+field('booths.'+i+'.type',b.type||'','small')+'</div></div>'+field('booths.'+i+'.intro',b.intro||'','p')+'<div class="booth-card-foot"><button class="booth-products-link" type="button" data-view-booth-products="'+esc(b.id)+'" data-booth-label="'+esc((b.no?b.no+' · ':'')+(b.name||'摊位'))+'">'+(productCount?productCount+' 件制品 ↗':'暂无制品')+'</button><button class="favorite-booth'+(fav?' active':'')+'" type="button" data-favorite-booth="'+esc(b.id)+'" aria-pressed="'+fav+'">'+(fav?'♥ 已收藏':'♡ 收藏社团')+'</button></div></article>';
    }).join('');
    const productCards=(state.booths||[]).flatMap((b,i)=>(b.products||[]).map((p,j)=>{
      const wished=savedProducts.has(p.id),search=normalizeDirectorySearch([p.name,p.tag].filter(Boolean).join(' '));
      const img=p.image?(state.presentationProfile?.productDirectoryLightbox===false?'<div class="directory-product-image" data-oe-image="booths.'+i+'.products.'+j+'.image"><img loading="lazy" decoding="async" src="'+esc(p.image)+'" alt="'+esc(p.name||'制品')+'"></div>':'<button class="directory-product-image" data-product-lightbox="'+esc(p.image)+'" data-oe-image="booths.'+i+'.products.'+j+'.image" type="button" aria-label="查看制品大图"><img loading="lazy" decoding="async" src="'+esc(p.image)+'" alt="'+esc(p.name||'制品')+'"><span class="product-image-zoom" data-product-zoom="'+esc(p.image)+'" role="button" tabindex="0" aria-label="放大查看制品图片">↗</span></button>'):(getMode()==='edit'?'<button class="directory-product-image empty" data-oe-image="booths.'+i+'.products.'+j+'.image" type="button">＋ 制品图片</button>':'<div class="directory-product-image empty" aria-hidden="true"></div>');
      const adapted=productMarkup({state,b,p,i,j,field,esc,img,wished,search});
      if(adapted)return adapted;
      return '<article class="directory-product-card" data-directory-card data-kind="product" data-product-id="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" data-product-edit-booth="'+i+'" data-product-edit-index="'+j+'" data-search="'+esc(search)+'">'+img+'<div class="directory-product-copy">'+field('booths.'+i+'.products.'+j+'.name',p.name||'','b')+field('booths.'+i+'.products.'+j+'.tag',p.tag||'','em','product-tag')+field('booths.'+i+'.products.'+j+'.price',p.price||'','span')+'<small>'+esc((b.no?b.no+' · ':'')+(b.name||''))+'</small></div><button class="wishlist-product'+(wished?' active':'')+'" type="button" data-wishlist-product="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" aria-pressed="'+wished+'">'+(wished?'★ 已加入':'☆ 心愿')+'</button></article>';
    })).join('');
    box.dataset.directoryView=previousView;box.dataset.directoryPage=previousPage;box.dataset.directorySaved=previousSaved;box.dataset.directoryBoothFilter=previousBoothFilter;box.dataset.directoryBoothLabel=previousBoothLabel;box.dataset.boothQuery=previousBoothQuery;box.dataset.productQuery=previousProductQuery;
    box.innerHTML='<div class="booth-directory-tools"><div class="directory-tabs" role="tablist" aria-label="摊位与制品"><button type="button" role="tab" aria-selected="'+(previousView==='booths'?'true':'false')+'" class="'+(previousView==='booths'?'active':'')+'" data-directory-view-btn="booths">摊位</button><button type="button" role="tab" aria-selected="'+(previousView==='products'?'true':'false')+'" class="'+(previousView==='products'?'active':'')+'" data-directory-view-btn="products">制品</button></div><div class="booth-search"><span class="booth-search-icon" aria-hidden="true"><svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/></svg></span><input type="search" data-directory-search value="'+esc(previousQuery)+'" placeholder="搜索社团，或制品名称 / Tag" aria-label="搜索摊位与制品"><button type="button" class="directory-search-clear" data-directory-search-clear aria-label="清除搜索" title="清除搜索"'+(previousQuery?'':' hidden')+'>×</button></div><button type="button" data-directory-saved class="'+(previousSaved==='1'?'active':'')+'">收藏社团 <b data-wishlist-count>'+saved.booths.length+'</b></button></div><div class="directory-context" data-directory-context hidden><span></span><button type="button" data-clear-booth-filter>查看全部制品 ×</button></div><div class="booth-directory-grid" role="tabpanel" data-directory-grid="booths">'+boothCards+'</div><div class="product-directory-grid" role="tabpanel" data-directory-grid="products" hidden>'+productCards+'</div><div class="booth-no-result" hidden><b>没有找到匹配内容</b><span>当前搜索或筛选条件下没有结果。</span><button type="button" data-directory-reset>清除搜索与筛选</button></div><nav class="directory-pagination" aria-label="分页"></nav>';
    if(!interactive){bindStreetFilter();return;}
    // The outer mount survives innerHTML replacement. Retire its old listeners.
    events?.abort();
    events=new AbortController();
    const {signal}=events;
    bindStreetFilter();
    const apply=()=>paintDirectory(box,wishlistForMode(),visibleDirectoryPage,normalizeDirectorySearch);
    box._applyDirectory=apply;
    const toggleDirectorySaved=(kind,id)=>{
      const wish=readWishlist(),key=kind==='booth'?'booths':'products',set=new Set(wish[key]);
      set.has(id)?set.delete(id):set.add(id);wish[key]=[...set];
      try{localStorage.setItem(wishlistKey(),JSON.stringify(wish))}catch(error){console.warn('[OnlyEvent]',error)}
      const boothSet=new Set(wish.booths),productSet=new Set(wish.products);
      box.querySelectorAll('[data-favorite-booth]').forEach(btn=>{const on=boothSet.has(btn.dataset.favoriteBooth);btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'♥ 已收藏':'♡ 收藏社团'});
      box.querySelectorAll('[data-wishlist-product]').forEach(btn=>{const on=productSet.has(btn.dataset.wishlistProduct);btn.classList.toggle('active',on);btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'★ 已加入':'☆ 心愿'});
      apply();
    };
    const searchInput=box.querySelector('[data-directory-search]');
    box.querySelectorAll('[data-favorite-booth]').forEach(btn=>btn.addEventListener('click',e=>{
      if(getMode()!=='preview')return;
      e.preventDefault();e.stopPropagation();
      toggleDirectorySaved('booth',btn.dataset.favoriteBooth);
    }));
    box.querySelectorAll('[data-wishlist-product]').forEach(btn=>btn.addEventListener('click',e=>{
      if(getMode()!=='preview')return;
      e.preventDefault();e.stopPropagation();
      toggleDirectorySaved('product',btn.dataset.wishlistProduct);
    }));
    box.querySelectorAll('[data-directory-view-btn]').forEach(btn=>btn.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      const next=btn.dataset.directoryViewBtn==='products'?'products':'booths';
      box.dataset.directoryView=next;box.dataset.directoryPage='1';box.dataset.directorySaved='0';box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';
      if(searchInput)searchInput.value=next==='products'?(box.dataset.productQuery||''):(box.dataset.boothQuery||'');
      box.querySelectorAll('[data-directory-view-btn]').forEach(x=>x.classList.toggle('active',x===btn));
      box.querySelector('[data-directory-saved]')?.classList.remove('active');apply();enhanceImages();
    }));
    box.querySelectorAll('[data-view-booth-products]').forEach(btn=>btn.addEventListener('click',e=>{
      if(btn.disabled)return;e.preventDefault();e.stopPropagation();
      box.dataset.directoryView='products';box.dataset.directoryPage='1';box.dataset.directorySaved='0';box.dataset.directoryBoothFilter=btn.dataset.viewBoothProducts;box.dataset.directoryBoothLabel=btn.dataset.boothLabel||'';box.dataset.productQuery='';
      if(searchInput)searchInput.value='';
      box.querySelectorAll('[data-directory-view-btn]').forEach(x=>x.classList.toggle('active',x.dataset.directoryViewBtn==='products'));
      box.querySelector('[data-directory-saved]')?.classList.remove('active');apply();enhanceImages();
    }));
    box.querySelector('[data-clear-booth-filter]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';box.dataset.directoryPage='1';apply()});
    box.querySelector('[data-directory-reset]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();box.dataset.directorySaved='0';box.dataset.directoryBoothFilter='';box.dataset.directoryBoothLabel='';box.dataset.directoryPage='1';if(box.dataset.directoryView==='products')box.dataset.productQuery='';else box.dataset.boothQuery='';if(searchInput)searchInput.value='';box.querySelector('[data-directory-saved]')?.classList.remove('active');apply()});
    box.querySelector('[data-directory-saved]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();box.dataset.directorySaved=box.dataset.directorySaved==='1'?'0':'1';box.dataset.directoryPage='1';e.currentTarget.classList.toggle('active',box.dataset.directorySaved==='1');apply()});
    box.addEventListener('click',e=>{
      const pageBtn=e.target.closest?.('button[data-directory-page]');
      if(pageBtn&&!pageBtn.disabled){e.preventDefault();e.stopPropagation();box.dataset.directoryPage=pageBtn.dataset.directoryPage;apply();return}
    },{signal});
    const onDirectorySearch=e=>{if(!e.target.matches('[data-directory-search]'))return;const view=box.dataset.directoryView==='products'?'products':'booths';if(view==='products')box.dataset.productQuery=e.target.value;else box.dataset.boothQuery=e.target.value;box.dataset.directoryPage='1';apply()};
    if(searchInput){searchInput.addEventListener('input',onDirectorySearch);searchInput.addEventListener('search',onDirectorySearch)}
    box.querySelector('[data-directory-search-clear]')?.addEventListener('click',e=>{
      e.preventDefault();e.stopPropagation();
      if(!searchInput)return;
      searchInput.value='';
      onDirectorySearch({target:searchInput});
      searchInput.focus({preventScroll:true});
    });
    // Treat the booth card itself as the editor selection target. Do not rely on
    // document-level delegation, which can be suppressed by directory guards.
    box.querySelectorAll('[data-oe-item="booths"]').forEach(card=>card.addEventListener('click',e=>{
      if(getMode()==='edit'){
        if(e.target.closest?.('[data-oe-field],[data-view-booth-products],[data-favorite-booth]'))return;
        e.preventDefault();e.stopPropagation();
        send?.({type:'OE_SELECT_ITEM',collection:'booths',index:Number(card.dataset.oeIndex)});
        return;
      }
      // A card body click opens the booth detail; buttons inside keep their own behavior.
      if(!e.target.closest?.('button,a,[data-oe-field],[data-product-lightbox]')){e.preventDefault();e.stopPropagation();showBoothDetail(card,getState(),esc,visitorBoothDetailHtml)}
    }));
    box.querySelectorAll('[data-product-edit-booth]').forEach(card=>card.addEventListener('click',e=>{
      if(getMode()!=='edit'||e.target.closest?.('[data-oe-field],[data-wishlist-product]'))return;
      e.preventDefault();e.stopPropagation();
      send?.({type:'OE_SELECT_PRODUCT',boothIndex:Number(card.dataset.productEditBooth),productIndex:Number(card.dataset.productEditIndex),focusImage:!!e.target.closest?.('[data-oe-image]')});
    }));
    box.addEventListener('click',e=>{
      const productCard=e.target.closest?.('[data-directory-card][data-kind="product"]');
      if(productCard&&getMode()!=='edit'&&!e.target.closest?.('button,a,[data-product-lightbox],[data-oe-field],[data-wishlist-product]')&&typeof window.__oeOpenProductDetail==='function'){
        const booth=state.booths?.[Number(productCard.dataset.productEditBooth)],product=booth?.products?.[Number(productCard.dataset.productEditIndex)];
        if(product){e.preventDefault();e.stopImmediatePropagation();window.__oeOpenProductDetail({id:String(product.id||''),name:String(product.name||''),price:String(product.price||''),image:String(product.image||''),tag:String(product.tag||''),note:String(product.note||''),boothId:String(booth.id||''),boothName:String(booth.name||''),boothNo:String(booth.no||'')});return}
      }
      const interactive=e.target.closest?.('[data-directory-view-btn],[data-directory-search],[data-directory-search-clear],button[data-directory-saved],[data-view-booth-products],[data-clear-booth-filter],[data-directory-reset],[data-directory-page],[data-product-lightbox],[data-oe-image],[data-wishlist-product],[data-favorite-booth],[data-oe-item],[data-product-edit-booth],[data-directory-card] [data-oe-field]');
      if(!interactive){e.preventDefault();e.stopImmediatePropagation()}
    },{capture:true,signal});
    apply();
  }
  return renderBooths;
}
