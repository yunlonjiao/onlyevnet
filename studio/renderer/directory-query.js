/*
 * Pure directory filtering and pagination.
 *
 * Filtering scans the complete record list once and returns matching indexes.
 * Rendering a page and locating an item then operate on that same result, so a
 * cross-page reveal never rescans the complete directory for every candidate
 * page.
 */

/** @param {unknown} value */
export function normalizeDirectoryQuery(value){
  return String(value??'').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
}

/**
 * @param {Array<{boothId?: string, productId?: string, search?: string, street?: string}>} items
 * @param {'booths'|'products'} view
 * @param {string} query
 * @param {boolean} savedOnly
 * @param {string} boothFilter
 * @param {{booths: string[], products: string[]}} wish
 * @param {string} [streetFilter]
 * @returns {number[]} matching indexes in the full item list
 */
export function directoryMatches(items,view,query,savedOnly,boothFilter,wish,streetFilter=''){
  const q=normalizeDirectoryQuery(query);
  const saved=view==='products'?new Set(wish?.products||[]):new Set(wish?.booths||[]);
  const matches=[];
  for(let index=0;index<items.length;index++){
    const item=items[index];
    if(boothFilter&&item.boothId!==boothFilter)continue;
    if(streetFilter&&String(item.street||'')!==String(streetFilter))continue;
    if(q&&!String(item.search||'').includes(q))continue;
    if(savedOnly&&!(view==='booths'?saved.has(item.boothId):saved.has(item.productId)))continue;
    matches.push(index);
  }
  return matches;
}

/**
 * Slice an already-filtered index list into the current page.
 * @param {number[]} matches
 * @param {number|string} page
 * @param {number} perPage
 * @returns {{pages: number, page: number, total: number, visible: number[]}}
 */
export function directoryPageFromMatches(matches,page,perPage){
  const pages=Math.max(1,Math.ceil(matches.length/perPage));
  const current=Math.max(1,Math.min(pages,Number(page)||1));
  return {pages,page:current,total:matches.length,visible:matches.slice((current-1)*perPage,current*perPage)};
}

/**
 * The shared single-pass page calculation used by preview, export and tests.
 * @param {Array<{boothId?: string, productId?: string, search?: string, street?: string}>} items
 * @param {'booths'|'products'} view
 * @param {string} query
 * @param {boolean} savedOnly
 * @param {string} boothFilter
 * @param {{booths: string[], products: string[]}} wish
 * @param {number|string} page
 * @param {number} perPage
 * @param {string} [streetFilter]
 */
export function visibleDirectoryPage(items,view,query,savedOnly,boothFilter,wish,page,perPage,streetFilter=''){
  return directoryPageFromMatches(directoryMatches(items,view,query,savedOnly,boothFilter,wish,streetFilter),page,perPage);
}

/**
 * Locate one model index with a single full filter pass, then calculate its
 * page directly: floor(position / perPage) + 1.
 * @param {Array<{boothId?: string, productId?: string, search?: string, street?: string}>} items
 * @param {'booths'|'products'} view
 * @param {string} query
 * @param {boolean} savedOnly
 * @param {string} boothFilter
 * @param {{booths: string[], products: string[]}} wish
 * @param {number} targetIndex
 * @param {number} perPage
 * @param {string} [streetFilter]
 * @returns {{found: boolean, pages: number, page: number, total: number, visible: number[], matches: number[]}}
 */
export function locateDirectoryPage(items,view,query,savedOnly,boothFilter,wish,targetIndex,perPage,streetFilter=''){
  const matches=directoryMatches(items,view,query,savedOnly,boothFilter,wish,streetFilter);
  const position=targetIndex>=0?matches.indexOf(targetIndex):-1;
  if(position<0)return {found:false,pages:Math.max(1,Math.ceil(matches.length/perPage)),page:0,total:matches.length,visible:[],matches};
  return {found:true,...directoryPageFromMatches(matches,Math.floor(position/perPage)+1,perPage),matches};
}
