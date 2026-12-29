import {templateAdapterOverride} from './template-extension.js';
// Per-template booth directory card adapters.
export const boothMarkupRegistry=Object.freeze({
  '03-creator-market':({common,logo,name,no,type,intro,buttons})=>'<article class="cm-booth"'+common+'><div class="cm-booth-face">'+logo+'</div><div class="cm-booth-body"><div class="cm-booth-top">'+name+no+'</div>'+type+intro+'<footer>'+buttons+'</footer></div></article>',
  '04-creator-catalogue':({common,logo,name,no,type,intro,buttons})=>'<article class="cc-booth"'+common+'><span class="cc-booth-space">'+no+'</span><div class="cc-booth-cut">'+logo+'</div><div class="cc-booth-info">'+name+type+intro+'</div><footer>'+buttons+'</footer></article>',
  '02-scrapbook':({common,logo,name,no,type,intro,buttons})=>'<article class="scrap-booth"'+common+'><div class="scrap-booth-pin">'+no+'</div>'+logo+'<div>'+type+name+intro+'<footer>'+buttons+'</footer></div></article>',
});

export function boothMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'boothMarkup');
  if(override)return override;
  return Object.hasOwn(boothMarkupRegistry,id)?boothMarkupRegistry[id]:null;
}
