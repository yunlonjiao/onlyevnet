import {mediaFieldHtml} from './media-field-html.js';

export function optionalPageHtml(key,page,escapeHtml){
  const label=key==='freewalk'?'COS自由行':'痛车展示';
  return '<div class="item-fields">'+
   '<label><span>页面标题</span><input data-optional-field="title" value="'+escapeHtml(page.title||label)+'"></label>'+
   '<label><span>正文</span><textarea data-optional-field="text" rows="6">'+escapeHtml(page.text||'')+'</textarea></label>'+
   '</div>'+
   mediaFieldHtml({label:'页面图片',src:page.image,upload:'data-optional-image',remove:'data-optional-image-remove'});
}
