import {mediaFieldHtml} from '../media-field-html.js';
import {fieldRow, fieldsBlock} from './primitives.js';
import {splitHeroTitleLines} from '../../shared/hero-title-lines.js';

export function heroTitleInspectorHtml(state,escapeHtml,template){
  const desktop=String(state.heroImage||'').trim(),mobile=String(state.mobileHeroImage||'').trim();
  const media=(path,label,src)=>mediaFieldHtml({label,src,extraClass:'hero-media-field',upload:'data-hero-image="'+path+'"',remove:'data-hero-image-remove="'+path+'"'});
  const editor=template?.editor||{};
  const isTravel=editor.heroTitleMode==='travel';
  const threeLine=editor.heroTitleMode==='three-line';
  const hasHeroTitle=true;
  const title=threeLine?'标题与主图':'活动名称、主标题与主图';
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const heroMedia=threeLine
    ?media('heroImage','主图',desktop)
    :(mobileCanvas?media('mobileHeroImage','主图',mobile):media('heroImage','主图',desktop));
  const activity=fieldRow('活动名称','<input data-sync-path="eventName" value="'+escapeHtml(state.eventName||'')+'">');
  let titleFields;
  if(threeLine){
    const lines=splitHeroTitleLines(state.eventName,3);
    titleFields=fieldsBlock([activity,
      fieldRow('第一行','<input data-sync-path="heroTitle1" value="'+escapeHtml(state.heroTitle1||'')+'" placeholder="'+escapeHtml(lines[0])+'">'),
      fieldRow('第二行','<input data-sync-path="heroTitle2" value="'+escapeHtml(state.heroTitle2||'')+'" placeholder="'+escapeHtml(lines[1])+'">'),
      fieldRow('第三行','<input data-sync-path="heroTitle3" value="'+escapeHtml(state.heroTitle3||'')+'" placeholder="'+escapeHtml(lines[2])+'">')
    ]);
  }else if(hasHeroTitle){
    titleFields=fieldsBlock([activity,fieldRow('主视觉标题','<input data-sync-path="heroTitle" value="'+escapeHtml(state.heroTitle||'')+'" placeholder="留空使用活动名称">')]);
  }else{
    titleFields=fieldsBlock([activity]);
  }
  const reset=hasHeroTitle?'<div class="nav-open-row"><button type="button" data-reset-hero-title>恢复使用活动名称</button></div>':'';
  return {title,html:reset+titleFields+heroMedia};
}
