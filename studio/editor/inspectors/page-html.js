import {mediaFieldHtml} from '../media-field-html.js';
import {fieldRow, fieldsBlock} from './primitives.js';
import {heroMediaStateHtml} from './hero-media-state-html.js';

export function bannerInspectorHtml(state,escapeHtml){
  const slot=(key)=>{const v=String(state[key]||'').trim();return mediaFieldHtml({label:'横幅',src:v,upload:'data-banner-image="'+key+'"',remove:'data-banner-remove="'+key+'"'});};
  const mobile=!!document.querySelector('#canvas')?.classList.contains('mobile');
  return '<div class="entry-animation-inspector">'+heroMediaStateHtml(state)+slot(mobile?'mobileHeroImage':'heroImage')+'</div>';
}

export function trafficInspectorHtml(state,escapeHtml){
  const img=String(state.venueMap?.transitImage||'');
  const link=fieldsBlock([fieldRow('地图导航链接','<input id="trafficNavInput" value="'+escapeHtml(state.navigationUrl||'')+'" placeholder="https://uri.amap.com/...">')]);
  const is03=state.templateId==='03-creator-market';
  const text=is03?fieldsBlock([fieldRow('交通文字内容','<textarea id="trafficTransitText" rows="6" placeholder="填写交通路线、停车与入场指引">'+escapeHtml(state.venueMap?.transitText||'')+'</textarea>')]):'';
  const note=is03?'<p class="inspector-note">首页「交通到达」板块的文字、路线图和导航链接在这里维护。</p>':'<p class="inspector-note">交通文字内容在「规则与须知」里维护（交通到达那一条）。</p>';
  return '<div class="entry-animation-inspector">'+
    mediaFieldHtml({label:'交通路线图',src:img,upload:'data-traffic-image',remove:'data-traffic-image-remove'})+
    text+link+note+'</div>';
}
