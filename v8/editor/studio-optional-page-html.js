import {mediaFieldHtml} from './media-field-html.js';
import {fieldRow, fieldsBlock} from './studio-inspector-primitives.js';

export function optionalPageHtml(key,page,escapeHtml){
  const label=key==='freewalk'?'COS自由行':'痛车展示';
  const fields=fieldsBlock([
    fieldRow('页面标题','<input data-optional-field="title" value="'+escapeHtml(page.title||label)+'">'),
    fieldRow('正文','<textarea data-optional-field="text" rows="6">'+escapeHtml(page.text||'')+'</textarea>')
  ]);
  return fields+
    mediaFieldHtml({label:'页面图片',src:page.image,upload:'data-optional-image',remove:'data-optional-image-remove'});
}
