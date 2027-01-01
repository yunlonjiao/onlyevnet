/* Exactly the Studio collection-list row structure, shared by all templates. */
/** @typedef {{escape:(value:any)=>string, selected?:number, item?:(value:any,i:number)=>[string,string], thumbnail?:(value:any,i:number)=>string, attribute?:string}} RowOptions */
/** @param {any[]} items @param {RowOptions} [options] */
export function renderStudioCollectionRows(items,{escape,selected=-1,item=(value,i)=>[value?.name||value?.title||String(i+1),''],thumbnail=()=>'',attribute='data-open-item'}=/** @type {RowOptions} */ ({})){
 return items.map((entry,index)=>{
  const [title,subtitle]=item(entry,index);
  return '<button type="button" class="sidebar-content-row '+(index===selected?'active':'')+'" '+attribute+'="'+index+'" title="'+escape(title)+'" data-search="'+escape((title+' '+subtitle).toLowerCase())+'">'+thumbnail(entry,index)+'<span class="sidebar-content-copy"><b>'+escape(title)+'</b>'+(subtitle?'<small>'+escape(subtitle)+'</small>':'')+'</span><i>›</i></button>';
 }).join('');
}
