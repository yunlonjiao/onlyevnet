import {templateAdapterOverride} from './template-extension.js';
// Per-template guest adapters.
export const guestMarkupRegistry=Object.freeze({
  "06-band-live":({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num})=>'<article class="bl-band guest-type-'+guestType+'"'+common+'><div class="bl-band-no">'+num(i)+'</div><div class="bl-band-photo">'+img+'</div><div class="bl-band-copy">'+role+name+worksBlock+introBlock+social+related+'</div></article>',
  "08-birthday":({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num})=>'<article class="bd-guest guest-type-'+guestType+'"'+common+'><div class="bd-guest-photo">'+img+'</div><div class="bd-guest-copy">'+role+name+worksBlock+introBlock+social+related+'</div></article>',
  "07-tea-party":({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num})=>'<article class="tp-guest guest-type-'+guestType+'"'+common+'><div class="tp-guest-photo">'+img+'</div><div class="tp-guest-copy">'+role+name+worksBlock+introBlock+social+related+'</div></article>',
  "02-scrapbook":({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num})=>'<article class="scrap-guest guest-type-'+guestType+'"'+common+'><div class="scrap-polaroid">'+img+'<span>MEMORY '+num(i)+'</span></div><div class="scrap-guest-note"><div class="scrap-guest-identity"><small>'+role+'</small>'+name+worksBlock+'</div><div class="scrap-guest-detail">'+introBlock+social+related+'</div></div></article>',
  "05-live-poster":({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num})=>'<article class="live-performer guest-type-'+guestType+'"'+common+'><div class="live-performer-no">'+num(i)+'</div>'+img+'<div class="live-performer-copy">'+role+name+worksBlock+introBlock+social+related+'</div></article>',
});

export function guestMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'guestMarkup');
  if(override)return override;
  return Object.hasOwn(guestMarkupRegistry,id)?guestMarkupRegistry[id]:null;
}
