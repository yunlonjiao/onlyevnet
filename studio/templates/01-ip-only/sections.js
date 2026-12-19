// 01 page/section headers. Keep the heading level and back-link contract here.

export function pageHead(eyebrow, title, extraClass = '') {
  const cls = ['head', extraClass].filter(Boolean).join(' ');
  return `<div class="${cls}"><div><span class="ey">${eyebrow}</span><h2>${title}</h2></div><a class="section-back" href="#top" data-page-link="home">← 返回首页</a></div>`;
}

export function sectionHead(eyebrow, title, sectionNo, extraClass = '') {
  const cls = ['head', extraClass].filter(Boolean).join(' ');
  return `<div class="${cls}"><div><span class="ey">${eyebrow}</span><h2>${title}</h2></div><span class="section-no">${sectionNo}</span></div>`;
}
