import {mediaFieldHtml} from './media-field-html.js';
import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';
import {editorContractFor} from './studio-template-editor.js';

export function heroTitleInspectorHtml(state,escapeHtml,template){
  const desktop=String(state.heroImage||'').trim(),mobile=String(state.mobileHeroImage||'').trim();
  const media=(path,label,src)=>mediaFieldHtml({label,src,extraClass:'hero-media-field',upload:'data-hero-image="'+path+'"',remove:'data-hero-image-remove="'+path+'"'});
  const editor=editorContractFor(template || state.templateId);
  const isTravel=editor.heroTitleMode==='travel';
  const threeLine=editor.heroTitleMode==='three-line';
  const title=isTravel?'主标题与主图':(threeLine?'标题与主图':'主标题、图片与裁切');
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const heroMedia=threeLine
    ?media('heroImage','主图',desktop)
    :(mobileCanvas?media('mobileHeroImage','主图',mobile):media('heroImage','主图',desktop));
  const titleFields=threeLine
    ?fieldsBlock([
      fieldRow('第一行','<input data-sync-path="heroTitle1" value="'+escapeHtml(state.heroTitle1||'')+'">'),
      fieldRow('第二行','<input data-sync-path="heroTitle2" value="'+escapeHtml(state.heroTitle2||'')+'">'),
      fieldRow('第三行','<input data-sync-path="heroTitle3" value="'+escapeHtml(state.heroTitle3||'')+'">')
    ])
    :fieldsBlock([fieldRow('主标题','<input data-sync-path="eventName" value="'+escapeHtml(state.eventName||'')+'">')]);
  return {title,html:titleFields+heroMedia};
}
