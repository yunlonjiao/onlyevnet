import {templateAdapterOverride} from './template-extension.js';
// Per-template quick-access adapters. The shared dispatcher provides the
// common link attributes and only asks this registry for a template renderer.
export const quickMarkupRegistry=Object.freeze({
  '06-band-live':({common,n,esc,label,hint})=>'<a class="bl-index"'+common+'><span>'+n+'</span><b>'+esc(label)+'</b><i>'+esc(hint)+'</i></a>',
  '07-tea-party':({common,esc,label,hint})=>'<a class="tp-menu-link"'+common+'><b>'+esc(label)+'</b><em>'+esc(hint)+'</em></a>',
  '08-birthday':({common,n,esc,label,hint})=>'<a class="bd-page-link"'+common+'><span>'+n+'</span><b>'+esc(label)+'</b><em>'+esc(hint)+'</em></a>',
  '02-scrapbook':({common,n,esc,label,hint})=>'<a class="scrap-index-card"'+common+'><span>'+n+'</span><div><small>MEMORY FILE</small><b>'+esc(label)+'</b><em>'+esc(hint)+'</em></div><i>↗</i></a>',
  '03-school-festival':({common,n,esc,label,hint})=>'<a class="school-wayfinding-card"'+common+'><span>'+n+'</span><div><small>FESTIVAL GUIDE</small><b>'+esc(label)+'</b><em>'+esc(hint)+'</em></div><i>→</i></a>',
  '04-museum-editorial':({common,n,esc,label,hint})=>'<a class="museum-index-link"'+common+'><span>'+n+'</span><div><b>'+esc(label)+'</b><small>'+esc(hint)+'</small></div><i>VIEW</i></a>',
  '05-live-poster':({common,n,esc,label,hint})=>'<a class="live-menu-tile"'+common+'><span>'+n+'</span><div><small>CONTENTS</small><b>'+esc(label)+'</b></div><i>'+esc(hint)+'</i></a>',
  '06-expo-catalogue':({common,n,esc,label,hint})=>'<a class="expo-index-row"'+common+'><span>I-'+n+'</span><b>'+esc(label)+'</b><small>'+esc(hint)+'</small><i>→</i></a>'
});

export function quickMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'quickMarkup');
  if(override)return override;
  return Object.hasOwn(quickMarkupRegistry,id)?quickMarkupRegistry[id]:null;
}
