import {fieldRow, itemHeadHtml, itemToolsHtml} from './studio-inspector-primitives.js';

export function itemInspectorHeadHtml(meta,index,count,escapeHtml){
  return itemHeadHtml(index,count,itemToolsHtml('data-op="up"','data-op="down"',index===0,index===count-1));
}

export function itemFieldsHtml(fields,item,escapeHtml,isLong){
  return fields.map(([key,label])=>{
    const placeholder=key==='url'||key==='registrationUrl'?'https://...':'';
    const control=isLong(key)?
      '<textarea data-key="'+key+'" rows="1">'+escapeHtml(item[key]||'')+'</textarea>':
      '<input data-key="'+key+'" value="'+escapeHtml(item[key]??'')+'"'+(placeholder?' placeholder="'+escapeHtml(placeholder)+'"':'')+' '+(key==='tone'?'type="color"':key==='publishAt'?'type="datetime-local"':'')+'>';
    return fieldRow(label,control);
  }).join('');
}

export function isItemLongField(key){return ['text','gift','note','detail','rules','requirements','intro','works','appearance','setlist'].includes(key);}

export function itemActionsHtml(collection){
  return collection==='featuredActivities'?'':'<div class="item-actions'+(collection==='booths'?' product-item-actions':'')+'"><button data-op="add">＋ 添加</button><button data-op="delete" class="danger">删除</button></div>';
}
