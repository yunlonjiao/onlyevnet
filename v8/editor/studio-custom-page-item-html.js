import {mediaFieldHtml} from './media-field-html.js';
import {fieldRow, fieldsBlock, itemHeadHtml, itemToolsHtml} from './studio-inspector-primitives.js';

export function customPageItemInspectorHtml(page,item,index,preset,escapeHtml){
  const head=itemHeadHtml(index,page.items.length,itemToolsHtml('data-custom-item-op="up"','data-custom-item-op="down"',index===0,index===page.items.length-1));
  const fields=fieldsBlock([
    fieldRow(escapeHtml(preset.titleLabel),'<input data-custom-item-field="title" value="'+escapeHtml(item.title||'')+'">'),
    fieldRow(escapeHtml(preset.metaLabel),'<input data-custom-item-field="meta" value="'+escapeHtml(item.meta||'')+'">'),
    fieldRow(escapeHtml(preset.textLabel),'<textarea data-custom-item-field="text" rows="4">'+escapeHtml(item.text||'')+'</textarea>'),
    fieldRow('外部链接（可选）','<input data-custom-item-field="url" value="'+escapeHtml(item.url||'')+'">')
  ]);
  return head+fields+
    mediaFieldHtml({label:'展示图片',src:item.image,upload:'data-custom-item-image',remove:'data-custom-item-image-remove'})+
    '<div class="item-actions"><button data-custom-item-op="add">＋ 添加</button><button data-custom-item-op="delete" class="danger">删除</button></div>';
}
