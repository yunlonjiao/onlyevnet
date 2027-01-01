import {fieldRow, itemHeadHtml, itemToolsHtml} from './primitives.js';
import {scheduleDayFallback} from '../../shared/schedule-day.js';

export function itemInspectorHeadHtml(index,count){
  return itemHeadHtml(index,count,itemToolsHtml('data-op="up"','data-op="down"',index===0,index===count-1));
}

export function itemFieldsHtml(fields,item,escapeHtml,isLong,collection='',index=0){
  return fields.map(([key,label])=>{
    const placeholder=key==='url'||key==='registrationUrl'?'https://...':collection==='schedule'&&key==='day'?'留空时自动显示 '+scheduleDayFallback(index):'';
    const control=isLong(key)?
      '<textarea data-key="'+key+'" rows="1">'+escapeHtml(item[key]||'')+'</textarea>':
      '<input data-key="'+key+'" value="'+escapeHtml(item[key]??'')+'"'+(placeholder?' placeholder="'+escapeHtml(placeholder)+'"':'')+' '+(key==='tone'?'type="color"':key==='publishAt'?'type="datetime-local"':'')+'>';
    return fieldRow(label,control);
  }).join('');
}

export function isItemLongField(key){return ['text','gift','note','detail','rules','requirements','signingRules','intro','works','appearance','setlist'].includes(key);}

export function itemActionsHtml(collection){
  return collection==='featuredActivities'?'':'<div class="item-actions'+(collection==='booths'?' product-item-actions':'')+'"><button data-op="add">＋ 添加</button><button data-op="delete" class="danger">删除</button></div>';
}
