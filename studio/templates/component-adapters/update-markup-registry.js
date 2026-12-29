import {templateAdapterOverride} from './template-extension.js';
// Per-template update/announcement row adapters.
export const updateMarkupRegistry=Object.freeze({
  '03-creator-market':({common,date,title})=>'<a class="cm-update"'+common+'><span class="cm-update-tag">公告</span>'+title+'<time>'+date+'</time></a>',
  '06-band-live':({common,date,title})=>'<a class="bl-update"'+common+'><time>'+date+'</time>'+title+'<i aria-hidden="true">→</i></a>',
  '08-birthday':({common,date,title})=>'<a class="bd-update"'+common+'><span class="bd-update-star" aria-hidden="true">★</span><time>'+date+'</time>'+title+'</a>',
  '07-tea-party':({common,date,title})=>'<a class="tp-update"'+common+'><span class="tp-update-heart" aria-hidden="true">♡</span><time>'+date+'</time>'+title+'</a>',
  '02-scrapbook':({common,date,title})=>'<a class="scrap-update"'+common+'><time class="scrap-update-date">'+date+'</time><span class="scrap-update-type">INFO</span>'+title+'<span class="scrap-update-arrow" aria-hidden="true">↗</span></a>',
  '05-live-poster':({common,n,date,title})=>'<a class="live-update"'+common+'><span>'+n+'</span><time>'+date+'</time>'+title+'<i>↗</i></a>',
});

export function updateMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'updateMarkup');
  if(override)return override;
  return Object.hasOwn(updateMarkupRegistry,id)?updateMarkupRegistry[id]:null;
}
