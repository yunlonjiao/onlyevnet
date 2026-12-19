/* Pure visitor behaviour shared by the live Studio preview (collections.js) and the
   standalone HTML runtime embedded by export.js. Functions here must stay
   self-contained: export.js serialises them with Function#toString. */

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

/**
 * Filter and paginate one directory view. `items` are plain records, so the same
 * calculation serves preview DOM cards and the exported page.
 * @param {Array<{boothId?: string, productId?: string, search?: string}>} items
 * @param {'booths'|'products'} view
 * @param {string} query
 * @param {boolean} savedOnly
 * @param {string} boothFilter
 * @param {{booths: string[], products: string[]}} wish
 * @param {number|string} page
 * @param {number} perPage
 * @returns {{pages: number, page: number, total: number, visible: number[]}}
 */
export function visibleDirectoryPage(items,view,query,savedOnly,boothFilter,wish,page,perPage){
  const q=String(query??'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
  const saved=view==='products'?new Set(wish.products):new Set(wish.booths);
  const matches=[];
  for(let index=0;index<items.length;index++){
    const item=items[index];
    if(boothFilter&&item.boothId!==boothFilter)continue;
    if(q&&!String(item.search||'').includes(q))continue;
    if(savedOnly&&!(view==='booths'?saved.has(item.boothId):saved.has(item.productId)))continue;
    matches.push(index);
  }
  const pages=Math.max(1,Math.ceil(matches.length/perPage));
  const current=Math.max(1,Math.min(pages,Number(page)||1));
  return {pages,page:current,total:matches.length,visible:matches.slice((current-1)*perPage,current*perPage)};
}
