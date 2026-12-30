import {templateAdapterOverride} from './template-extension.js';
// Per-template sponsor card adapters. Unknown variants keep the shared fallback.
export const sponsorMarkupRegistry=Object.freeze({
  '05-live-poster':({common,logo,name,level,action})=>'<article class="sponsor-card ls-sponsor"'+common+'>'+logo+name+level+action+'</article>',
  '06-band-live':({common,logo,name,level,action})=>'<article class="sponsor-card bl-sponsor"'+common+'>'+logo+name+level+action+'</article>',
  '07-tea-party':({common,logo,name,level,action})=>'<article class="sponsor-card tp-sponsor"'+common+'>'+logo+'<div>'+name+level+'</div>'+action+'<span class="tp-sponsor-mark">♡</span></article>',
  '08-birthday':({common,logo,name,level,action})=>'<article class="sponsor-card bd-sponsor"'+common+'>'+logo+name+'<div class="bd-sponsor-tag">'+level+'</div>'+action+'</article>',
  '03-creator-market':({common,logo,name,level,action})=>'<article class="sponsor-card cm-sponsor"'+common+'>'+logo+'<div>'+name+level+'</div>'+action+'</article>',
});

export function sponsorMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'sponsorMarkup');
  if(override)return override;
  return Object.hasOwn(sponsorMarkupRegistry,id)?sponsorMarkupRegistry[id]:null;
}
