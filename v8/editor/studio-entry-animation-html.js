import {mediaFieldHtml} from './media-field-html.js';
import {editorContractFor} from './studio-template-editor.js';
export function coverKvHtml(state,escapeHtml){
  const v=String(state.heroImage||'').trim();
  return '<div class="entry-animation-inspector">'+mediaFieldHtml({label:'封面 KV（贴合书页 5:7）',src:v,upload:'data-cover-kv',remove:'data-cover-kv-remove'})+'<p class="inspector-note">封面 KV 会铺在合上的书页上，比例贴合书本；不需要再区分桌面和手机。</p></div>';
}


export function entryAnimationHtml(state,escapeHtml){
  const enabled=(state.entryAnimation||{}).enabled!==false;
  const heroMedia=(key,label)=>{const v=String(((state.entryAnimation||{})[key])||'').trim();return mediaFieldHtml({label,src:v,upload:'data-kv-image="'+key+'"',remove:'data-kv-image-remove="'+key+'"'});};
  const toggle='<div class="entry-enabled-row"><span>开启动画</span><label class="entry-switch" title="是否显示入场动画"><input type="checkbox" data-entry-enabled '+(enabled?'checked':'')+'><i></i></label></div>';
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const editor=editorContractFor(state.templateId);
  const media=editor.entryAnimationMedia===false?'':heroMedia(mobileCanvas?'kvMobile':'kvDesktop','主图');
  return '<div class="entry-animation-inspector">'+toggle+media+'</div>';
}
