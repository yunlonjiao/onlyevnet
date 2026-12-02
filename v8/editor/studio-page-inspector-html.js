import {mediaFieldHtml} from './media-field-html.js';

export function bannerInspectorHtml(state,escapeHtml){
  const slot=(key)=>{const v=String(state[key]||'').trim();return mediaFieldHtml({label:'横幅',src:v,upload:'data-banner-image="'+key+'"',remove:'data-banner-remove="'+key+'"'});};
  const mobile=!!document.querySelector('#canvas')?.classList.contains('mobile');
  return '<div class="entry-animation-inspector">'+slot(mobile?'mobileHeroImage':'heroImage')+'</div>';
}

export function trafficInspectorHtml(state,escapeHtml){
  const img=String(state.venueMap?.transitImage||'');
  return '<div class="entry-animation-inspector">'+mediaFieldHtml({label:'交通路线图',src:img,upload:'data-traffic-image',remove:'data-traffic-image-remove'})+
    '<div class="item-fields"><label><span>地图导航链接</span><input id="trafficNavInput" value="'+escapeHtml(state.navigationUrl||'')+'" placeholder="https://uri.amap.com/..."></label></div>'+
    '<p class="inspector-note">交通文字内容在「规则与须知」里维护（交通到达那一条）。</p></div>';
}
