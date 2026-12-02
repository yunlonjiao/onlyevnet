export function itemInspectorHeadHtml(meta,index,count,escapeHtml){
  return '<div class="item-inspector-head"><div><span>'+escapeHtml(meta.title)+'</span><b>'+String(index+1).padStart(2,'0')+' / '+String(count).padStart(2,'0')+'</b></div><div class="item-tools"><button data-op="up" title="上移" aria-label="上移" '+(index===0?'disabled':'')+'>↑ 上移</button><button data-op="down" title="下移" aria-label="下移" '+(index===count-1?'disabled':'')+'>↓ 下移</button></div></div>';
}

export function itemFieldsHtml(fields,item,escapeHtml,isLong){
  return fields.map(([key,label])=>{
    const placeholder=key==='url'||key==='registrationUrl'?'https://...':'';
    return '<label><span>'+label+'</span>'+(isLong(key)?'<textarea data-key="'+key+'" rows="1">'+escapeHtml(item[key]||'')+'</textarea>':'<input data-key="'+key+'" value="'+escapeHtml(item[key]??'')+'"'+(placeholder?' placeholder="'+escapeHtml(placeholder)+'"':'')+' '+(key==='tone'?'type="color"':key==='publishAt'?'type="datetime-local"':'')+'>')+'</label>';
  }).join('');
}

export function isItemLongField(key){return ['text','gift','note','detail','rules','requirements','intro','works','appearance','setlist'].includes(key);}

export function itemActionsHtml(collection){
  return collection==='featuredActivities'?'':'<div class="item-actions'+(collection==='booths'?' product-item-actions':'')+'"><button data-op="add">＋ 添加</button><button data-op="delete" class="danger">删除</button></div>';
}
