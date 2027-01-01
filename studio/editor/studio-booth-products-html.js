const csvLabels={booths:'摊位',products:'制品'};

export function catalogCsvHtml(kind){
 const label=csvLabels[kind];
 return '<div class="sidebar-csv-actions"><button type="button" class="ghost" data-csv-import="'+kind+'">批量导入'+label+' CSV</button><button type="button" class="ghost" data-csv-template="'+kind+'">下载模板</button></div><input type="file" accept=".csv,text/csv" data-csv-file="'+kind+'" hidden>';
}

export function boothProductsHtml({booths,rows,selectedIndex=-1,boothId=''},escapeHtml){
 if(!booths.length)return '<div class="sidebar-content-head"><div><b>制品</b><span>0 项</span></div></div><div class="sidebar-content-empty">还没有摊位，请先到「摊位」添加摊位。</div>';
 const boothsById=new Map(booths.map(booth=>[booth.id,booth]));
 const current=boothsById.get(boothId)||booths[0];
 const boothLabel=booth=>(booth.no?booth.no+' · ':'')+(booth.name||'摊位');
 const options=booths.map(booth=>'<option value="'+escapeHtml(booth.id)+'"'+(booth.id===current.id?' selected':'')+'>'+escapeHtml(boothLabel(booth))+'</option>').join('');
 const list=rows.map((row,index)=>{
  const product=row.product,subtitle=boothLabel(row.booth);
  const search=[product.name,product.tag,row.booth.no,row.booth.name].filter(Boolean).join(' ').toLowerCase();
  return '<div class="product-manager-row" data-search="'+escapeHtml(search)+'"><button type="button" class="sidebar-content-row product-manager-name-row'+(index===selectedIndex?' active':'')+'" data-product-open="'+index+'" data-open-item="'+index+'" title="'+escapeHtml(product.name||'未命名制品')+'"><span class="sidebar-content-copy"><b>'+escapeHtml(product.name||'未命名制品')+'</b><small>'+escapeHtml(subtitle)+'</small></span></button><div class="product-manager-tools"><button type="button" data-product-move="'+row.boothIndex+':'+row.productIndex+'" data-dir="-1" '+(row.productIndex===0?'disabled':'')+' title="上移">↑</button><button type="button" data-product-move="'+row.boothIndex+':'+row.productIndex+'" data-dir="1" '+(row.productIndex===row.booth.products.length-1?'disabled':'')+' title="下移">↓</button></div></div>';
 }).join('');
 return '<div class="sidebar-content-head"><div><b>制品</b><span>'+rows.length+' 项</span></div></div>'+
  '<label class="sidebar-content-select"><span>所属摊位</span><select data-product-booth-select>'+options+'</select></label>'+
  (rows.length?'<div class="product-editor"><div class="sidebar-content-rows">'+list+'</div></div>':list||'<div class="sidebar-content-empty">还没有制品，点击“添加制品”开始。</div>')+
  '<button type="button" class="sidebar-content-add" data-product-add>＋ 添加制品</button>'+catalogCsvHtml('products');
}
