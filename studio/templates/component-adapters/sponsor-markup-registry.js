import {templateAdapterOverride} from './template-extension.js';
// Per-template sponsor card adapters. Unknown variants keep the shared fallback.
export const sponsorMarkupRegistry=Object.freeze({
  '05-live-poster':({common,logo,name,action})=>'<article class="sponsor-card ls-sponsor"'+common+'>'+logo+name+action+'</article>',
  '06-band-live':({common,logo,name,level,action})=>'<article class="sponsor-card bl-sponsor"'+common+'>'+logo+name+level+action+'</article>',
  '07-tea-party':({common,logo,name,level,action})=>'<article class="sponsor-card tp-sponsor"'+common+'>'+logo+'<div>'+name+level+'</div>'+action+'<span class="tp-sponsor-mark">♡</span></article>',
  '08-birthday':({common,logo,name,level,action})=>'<article class="sponsor-card bd-sponsor"'+common+'>'+logo+name+'<div class="bd-sponsor-tag">'+level+'</div>'+action+'</article>',
  '03-creator-market':({common,logo,name,level,action})=>'<article class="sponsor-card cm-sponsor"'+common+'>'+logo+'<div>'+name+level+'</div>'+action+'</article>',
  '04-museum-editorial':({common,logo,name,level,action})=>'<article class="sponsor-card museum-sponsor"'+common+'><span>'+level+'</span>'+logo+'<div>'+name+action+'</div></article>',
  '06-expo-catalogue':({common,n,logo,name,level,action})=>'<article class="sponsor-card expo-sponsor"'+common+'><span>S-'+n+'</span>'+logo+'<div>'+name+level+'</div>'+action+'</article>',
  '07-immersive-character':({common,logo,name,level,action})=>'<article class="sponsor-card kimetsu-sponsor"'+common+'>'+logo+'<div>'+level+name+'</div>'+action+'</article>'
});

export function sponsorMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'sponsorMarkup');
  if(override)return override;
  return Object.hasOwn(sponsorMarkupRegistry,id)?sponsorMarkupRegistry[id]:null;
}
