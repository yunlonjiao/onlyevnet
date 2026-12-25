/* Pure visitor behaviour shared by the renderer helpers and the built visitor runtime. */
import {visibleDirectoryPage} from './directory-query.js';
export {visibleDirectoryPage};

export function visitorWishlistKey(state){
  return 'oe-wishlist:'+String(state?.eventName||'event').toLowerCase().replace(/\s+/g,'-');
}

export function normalizeVisitorWishlist(raw,state){
  const validBooths=new Set((state.booths||[]).map(x=>x.id));
  const validProducts=new Set((state.booths||[]).flatMap(b=>(b.products||[]).map(p=>p.id)));
  const boothList=Array.isArray(raw?.booths)?raw.booths:[];
  const productList=Array.isArray(raw?.products)?raw.products:[];
  const wish={
    booths:boothList.filter(id=>validBooths.has(id)),
    products:productList.filter(id=>validProducts.has(id))
  };
  return {wish,changed:wish.booths.length!==boothList.length||wish.products.length!==productList.length};
}

/** Search text shared by booth/product card data and directory queries. */
export function visitorDirectorySearch(value){
  return String(value??'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
}

/* Markup of the booth-detail dialog body, shared by preview and export. */
export function visitorBoothDetailHtml(booth,state,esc,hidePrice){
  const products=(booth.products||[]).filter(p=>p&&(p.name||p.image));
  return '<div class="oe-booth-detail-kicker">BOOTH DETAIL</div><div class="oe-booth-detail-head">'+
    (booth.logo?'<img src="'+esc(booth.logo)+'" alt="'+esc(booth.name||'')+'">':'<span class="oe-booth-detail-logo">'+esc(booth.no||'摊')+'</span>')+
    '<div><h2>'+esc(booth.name||'未命名摊位')+'</h2><p>'+esc([booth.no,booth.type].filter(Boolean).join(' · '))+'</p></div></div>'+
    (booth.intro?'<p class="oe-booth-detail-intro">'+esc(booth.intro)+'</p>':'')+
    '<ol class="oe-booth-detail-products">'+(products.length?products.map(p=>'<li>'+
      (p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name||'')+'">':'<span class="oe-booth-detail-noimg">NEW</span>')+
      '<div><b>'+esc(p.name||'未命名制品')+'</b><small>'+esc((hidePrice?[p.tag]:[p.price,p.tag]).filter(Boolean).join(' · '))+'</small></div></li>').join(''):
      '<li><div><b>暂未上传制品</b><small>可以联系摊主了解详情</small></div></li>')+'</ol>';
}
