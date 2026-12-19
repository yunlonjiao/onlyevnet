export const head=(ey,title)=>'<div class="head"><div><span class="ey">'+ey+'</span><h2>'+title+'</h2></div></div>';
export const pageHead=(ey,title)=>'<div class="head"><div><span class="ey">'+ey+'</span><h2>'+title+'</h2></div><a class="section-back" href="#top" data-page-link="home">← 返回首页</a></div>';

export function moreLink(prefix, page, text, href = '#' + page) {
  return '<div class="'+prefix+'-more-row"><a class="'+prefix+'-more" href="'+href+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
}
