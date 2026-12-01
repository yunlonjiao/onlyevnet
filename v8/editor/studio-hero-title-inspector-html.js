export function heroTitleInspectorHtml(state,escapeHtml){
 const desktop=String(state.heroImage||'').trim(),mobile=String(state.mobileHeroImage||'').trim();
 const media=(path,label,src,emptyLabel)=>'<div class="item-media hero-media-field"><span>'+label+'</span><div class="item-media-row"><button type="button" class="item-media-thumb '+(src?'':'empty')+'" data-hero-image="'+path+'" aria-label="上传'+label+'">'+(src?'<img src="'+escapeHtml(src)+'" alt="">':'<b>'+emptyLabel+'</b>')+'</button>'+(src?'<button type="button" class="item-media-remove" data-hero-image-remove="'+path+'">移除</button>':'')+'</div></div>';
 const isTravel=state.templateId==='02-scrapbook';
  const heroDoc=/** @type {HTMLIFrameElement|null} */ (document.querySelector('#liveFrame'))?.contentDocument||null;
  const threeLine=heroDoc?!!heroDoc.querySelector('.hero-title-1'):state.templateId==='01-ip-only';
  const title=isTravel?'主标题与主图':(threeLine?'标题、图片与裁切':'主标题、图片与裁切');
  const onlyOneHero=state.templateId==='01-ip-only';
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const heroMedia=onlyOneHero?media('heroImage','主图',desktop,'＋ 上传'):(mobileCanvas?media('mobileHeroImage','主图',mobile,'＋ 上传'):media('heroImage','主图',desktop,'＋ 上传'));
  const titleFields = threeLine?
  '<div class="item-fields">'+
  '<label><span>第一行</span><input data-sync-path="heroTitle1" value="'+escapeHtml(state.heroTitle1||'')+'"></label>'+
  '<label><span>第二行</span><input data-sync-path="heroTitle2" value="'+escapeHtml(state.heroTitle2||'')+'"></label>'+
  '<label><span>第三行</span><input data-sync-path="heroTitle3" value="'+escapeHtml(state.heroTitle3||'')+'"></label>'+
  '</div>':
  '<div class="item-fields"><label><span>主标题</span><input data-sync-path="eventName" value="'+escapeHtml(state.eventName||'')+'"></label></div>';
  const html = titleFields + heroMedia;
  return {title,html};
}
