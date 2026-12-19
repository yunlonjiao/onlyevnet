export function pageNavHtml(items,escapeHtml){
  return items.map(x=>{
    const count=x.collection||(x.tool==='streets'?'streets':'');
    const badge=count?'<b data-content-count="'+count+'">0</b>':'';
    return x.collection
      ?'<button type="button" data-page-content-manager="'+x.collection+'"><span>'+escapeHtml(x.label)+'</span>'+badge+'</button>'
      :'<button type="button" data-page-tool="'+x.tool+'"><span>'+escapeHtml(x.label)+'</span>'+badge+'</button>';
  }).join('');
}
