import {mediaFieldHtml} from './media-field-html.js';

export function customPageItemInspectorHtml(page,item,index,preset,escapeHtml){
  return '<div class="item-inspector-head"><div><span>'+escapeHtml(page.title)+'</span><b>'+String(index+1).padStart(2,'0')+' / '+String(page.items.length).padStart(2,'0')+'</b></div><div class="item-tools"><button data-custom-item-op="up" title="上移" aria-label="上移" '+(index===0?'disabled':'')+'>↑ 上移</button><button data-custom-item-op="down" title="下移" aria-label="下移" '+(index===page.items.length-1?'disabled':'')+'>↓ 下移</button></div></div>'+
   '<div class="item-fields">'+
   '<label><span>'+escapeHtml(preset.titleLabel)+'</span><input data-custom-item-field="title" value="'+escapeHtml(item.title||'')+'"></label>'+
   '<label><span>'+escapeHtml(preset.metaLabel)+'</span><input data-custom-item-field="meta" value="'+escapeHtml(item.meta||'')+'"></label>'+
   '<label><span>'+escapeHtml(preset.textLabel)+'</span><textarea data-custom-item-field="text" rows="4">'+escapeHtml(item.text||'')+'</textarea></label>'+
   '<label><span>外部链接（可选）</span><input data-custom-item-field="url" value="'+escapeHtml(item.url||'')+'"></label>'+
   '</div>'+mediaFieldHtml({label:'展示图片',src:item.image,upload:'data-custom-item-image',remove:'data-custom-item-image-remove'})+
   '<div class="item-actions"><button data-custom-item-op="add">＋ 添加</button><button data-custom-item-op="delete" class="danger">删除</button></div>';
}
