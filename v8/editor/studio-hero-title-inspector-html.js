import {mediaFieldHtml} from './media-field-html.js';

export function heroTitleInspectorHtml(state,escapeHtml){
 const desktop=String(state.heroImage||'').trim(),mobile=String(state.mobileHeroImage||'').trim();
 const media=(path,label,src)=>mediaFieldHtml({label,src,extraClass:'hero-media-field',upload:'data-hero-image="'+path+'"',remove:'data-hero-image-remove="'+path+'"'});
 const isTravel=state.templateId==='02-scrapbook';
  const threeLine=String(state.templateId||'').startsWith('01');
  const title=isTravel?'主标题与主图':(threeLine?'标题与主图':'主标题、图片与裁切');
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const heroMedia=threeLine
    ?media('heroImage','主图',desktop)
    :(mobileCanvas?media('mobileHeroImage','主图',mobile):media('heroImage','主图',desktop));
  const titleFields = threeLine?
  '<div class="item-fields">'+
  '<label><span>第一行</span><input data-sync-path="heroTitle1" value="'+escapeHtml(state.heroTitle1||'')+'"></label>'+
  '<label><span>第二行</span><input data-sync-path="heroTitle2" value="'+escapeHtml(state.heroTitle2||'')+'"></label>'+
  '<label><span>第三行</span><input data-sync-path="heroTitle3" value="'+escapeHtml(state.heroTitle3||'')+'"></label>'+
  '</div>':
  '<div class="item-fields"><label><span>主标题</span><input data-sync-path="eventName" value="'+escapeHtml(state.eventName||'')+'"></label></div>';
  const html = titleFields + heroMedia;
  return {title,html};
}
