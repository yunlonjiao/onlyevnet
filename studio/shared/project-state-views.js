// 21C: adapters that make the four non-project runtime responsibilities
// explicit. They do not own or persist project JSON.

export function editorSessionView({projectId='',activePage='home',workspace='pages',preview=false,embedPreview=false,page=''}={}){
  return {projectId,activePage:activePage||page||'home',workspace,preview,embedPreview};
}

export function syncStateView({cloudAvailable=false,revision='',dirty=false,syncing=false,conflicted=false}={}){
  return {cloudAvailable,revision,dirty,syncing,conflicted};
}

export function publicationView(record={}){
  return record&&typeof record==='object'?{...record}:{};
}

/** @param {{wishlist?:{booths?:string[],products?:string[]}}} [input] */
export function visitorStateView({wishlist}={}){
  return {wishlist:{
    booths:Array.isArray(wishlist?.booths)?[...wishlist.booths]:[],
    products:Array.isArray(wishlist?.products)?[...wishlist.products]:[]
  }};
}

export function visitorWishlistStorageKey(state={}){
  return 'oe-wishlist:'+String(state?.eventName||'event').toLowerCase().replace(/\s+/g,'-');
}

export function visitorStateFromStorage(state={},storage=globalThis.localStorage){
  try{
    const raw=JSON.parse(storage?.getItem(visitorWishlistStorageKey(state))||'{}');
    return visitorStateView({wishlist:raw});
  }catch{
    return visitorStateView();
  }
}
