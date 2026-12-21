import {communityEntries} from '../shared/community-links.js';

// Keep the original draft index even when preceding links are hidden.
export function communityHtml(state,{esc,field,externalHref,communityMarkup}){
    return communityEntries(state).map(({link:x,index:i})=>{
      const img=x.image?'<button class="social-image" data-product-lightbox="'+esc(x.image)+'" data-oe-image="socialLinks.'+i+'.image" type="button"><img src="'+esc(x.image)+'" alt="'+esc(x.label||'社群')+'"></button>':'';
      const href=externalHref(x.url),action=href?'<a class="social-action" href="'+esc(href)+'" target="_blank" rel="noopener">进入 ↗</a>':'<span class="social-action muted">未设置链接</span>';
      const adapted=communityMarkup({state,x,i,field,esc,img,action});
      return adapted||'<article data-oe-item="socialLinks" data-oe-index="'+i+'">'+field('socialLinks.'+i+'.label',x.label,'b')+field('socialLinks.'+i+'.note',x.note||'','p')+img+action+'</article>';
    }).join('');
}
