import {visitorWishlistKey,normalizeVisitorWishlist} from '../renderer/visitor-state.js';

// 24A: visitor-owned favourites state and painting, separate from entry wiring.
export function createVisitorWishlist({doc,S,onChange}){
  const qa=selector=>[...doc.querySelectorAll(selector)];
  const key=()=>visitorWishlistKey(S);
  const read=()=>{
    try{
      const raw=JSON.parse(localStorage.getItem(key())||'{}');
      const result=normalizeVisitorWishlist(raw,S);
      if(result.changed)localStorage.setItem(key(),JSON.stringify(result.wish));
      return result.wish;
    }catch{
      return {booths:[],products:[]};
    }
  };
  const write=wish=>localStorage.setItem(key(),JSON.stringify(wish));
  const paint=()=>{
    const wish=read(),booths=new Set(wish.booths),products=new Set(wish.products);
    qa('[data-favorite-booth]').forEach(button=>{
      const active=booths.has(button.dataset.favoriteBooth);
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?'♥ 已收藏':'♡ 收藏社团';
    });
    qa('[data-wishlist-product]').forEach(button=>{
      const active=products.has(button.dataset.wishlistProduct);
      button.classList.toggle('active',active);
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?'★ 已加入':'☆ 心愿';
    });
    qa('[data-wishlist-count]').forEach(element=>element.textContent=String(new Set([...wish.booths,...wish.products]).size));
  };
  const toggle=(kind,id)=>{
    const wish=read(),field=kind==='booth'?'booths':'products',set=new Set(wish[field]);
    set.has(id)?set.delete(id):set.add(id);
    wish[field]=[...set];
    write(wish);
    paint();
    onChange?.();
  };
  return {read,paint,toggle};
}
