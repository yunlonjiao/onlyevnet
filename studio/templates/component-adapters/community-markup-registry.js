import {templateAdapterOverride} from './template-extension.js';
// Per-template community/social card adapters.
export const communityMarkupRegistry=Object.freeze({
  '03-creator-market':({common,img,label,note,action})=>'<article class="cm-social"'+common+'><div class="cm-social-avatar">'+img+'</div><div class="cm-social-text">'+label+note+'</div>'+action+'</article>',
  '06-band-live':({common,n,img,label,note,action})=>'<article class="bl-follow"'+common+'><span class="bl-follow-no">'+n+'</span><div class="bl-follow-text">'+label+note+'</div><div class="bl-follow-qr">'+img+'</div>'+action+'</article>',
  '07-tea-party':({common,img,label,note,action})=>'<article class="tp-seat"'+common+'><div class="tp-seat-face">'+img+'</div>'+label+note+action+'</article>',
  '08-birthday':({common,img,label,note,action})=>'<article class="bd-bubble"'+common+'><div class="bd-bubble-text">'+label+note+'</div><div class="bd-bubble-face">'+img+'</div>'+action+'</article>',
  '02-scrapbook':({common,img,label,note,action})=>'<article class="scrap-social"'+common+'><div class="scrap-social-face">'+img+'</div><div class="scrap-social-caption">'+label+note+action+'</div></article>',
  '05-live-poster':({common,img,label,note,action})=>'<article class="live-social'+(img?' has-image':'')+'"'+common+'>'+img+'<div><span>FOLLOW / JOIN</span>'+label+note+action+'</div></article>',
});

export function communityMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'communityMarkup');
  if(override)return override;
  return Object.hasOwn(communityMarkupRegistry,id)?communityMarkupRegistry[id]:null;
}
