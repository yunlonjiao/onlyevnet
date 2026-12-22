import {templateAdapterOverride} from './template-extension.js';
// Per-template venue-map link adapters. The shared dispatcher owns link/item
// attributes and falls back to the original kimetsu markup when unregistered.
export const mapLinkRegistry=Object.freeze({
  '03-creator-market':({common,label})=>'<a class="cm-map-tag"'+common+'><b>#</b>'+label+'</a>',
  '06-band-live':({common,n,label})=>'<a class="bl-route"'+common+'><span>'+n+'</span><b>'+label+'</b><i>GO</i></a>',
  '07-tea-party':({common,label,n})=>'<a class="tp-route"'+common+'><b>'+label+'</b><i></i><small>'+n+'</small></a>',
  '08-birthday':({common,label})=>'<a class="bd-route"'+common+'><b>'+label+'</b></a>',
  '05-live-poster':({common,n,label})=>'<a class="ls-route-stop"'+common+'><span>'+n+'</span><b>'+label+'</b></a>',
  '02-scrapbook':({common,n,label})=>'<a class="scrap-map-tag"'+common+'><b>'+n+'</b>'+label+'<i>↗</i></a>',
  '03-school-festival':({common,n,label})=>'<a class="school-map-sign"'+common+'><span>'+n+'</span><b>'+label+'</b><i>→</i></a>',
  '04-museum-editorial':({common,n,label})=>'<a class="museum-map-index"'+common+'><span>'+n+'</span><b>'+label+'</b><small>VIEW</small></a>',
  '06-expo-catalogue':({common,n,label})=>'<a class="expo-area-link"'+common+'><span>A-'+n+'</span><b>'+label+'</b><i>→</i></a>'
});

export function mapLinkAdapterFor(id){
  const override=templateAdapterOverride(id,'mapLink');
  if(override)return override;
  return Object.hasOwn(mapLinkRegistry,id)?mapLinkRegistry[id]:null;
}
