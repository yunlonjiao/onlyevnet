import {templateAdapterOverride} from './template-extension.js';
// Per-template directory product card adapters.
export const productMarkupRegistry=Object.freeze({
  '03-creator-market':({common,img,name,bNo,bName,tag,price,wish,note})=>'<article class="cm-product"'+common+'><div class="cm-product-thumb">'+img+'<span class="cm-product-price">'+price+'</span></div><div class="cm-product-meta">'+name+'<small>'+bNo+' · '+bName+'</small>'+note+'<footer>'+tag+wish+'</footer></div></article>',
  '04-creator-catalogue':({common,img,name,bNo,bName,tag,price,wish,note})=>'<article class="cc-product"'+common+'><div class="cc-product-art">'+img+'<span class="cc-new">NEW!</span></div><div class="cc-product-info">'+name+'<small>'+bNo+' / '+bName+'</small>'+tag+note+'</div><footer>'+price+wish+'</footer></article>',
  '02-scrapbook':({common,img,name,bNo,bName,tag,price,wish,note})=>'<article class="scrap-product"'+common+'>'+img+'<div>'+tag+name+'<small>'+bNo+' / '+bName+'</small>'+note+'<footer>'+price+wish+'</footer></div></article>',
});

export function productMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'productMarkup');
  if(override)return override;
  return Object.hasOwn(productMarkupRegistry,id)?productMarkupRegistry[id]:null;
}
