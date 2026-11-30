export function coverKvHtml(state,escapeHtml){
  const v=String(state.heroImage||'').trim();
  return '<div class="entry-animation-inspector"><div class="item-media"><span>封面 KV（贴合书页 5:7）</span><div class="item-media-row">'+(v?'<img src="'+escapeHtml(v)+'" alt="">':'<div class="item-media-empty">＋</div>')+'<div><button type="button" data-cover-kv>选择 / 裁剪</button>'+(v?'<button type="button" class="ghost" data-cover-kv-remove>移除</button>':'')+'</div></div></div><p class="inspector-note">封面 KV 会铺在合上的书页上，比例贴合书本；不需要再区分桌面和手机。</p></div>';
}

export function entryAnimationHtml(state,escapeHtml){
  const enabled=(state.entryAnimation||{}).enabled!==false;
  const heroMedia=(key,label)=>{const v=String(((state.entryAnimation||{})[key])||'').trim();return '<div class="item-media"><span>'+label+'</span><div class="item-media-row">'+(v?'<img src="'+escapeHtml(v)+'" alt="">':'<div class="item-media-empty">＋</div>')+'<div><button type="button" data-kv-image="'+key+'">选择 / 裁剪</button>'+(v?'<button type="button" class="ghost" data-kv-image-remove="'+key+'">移除</button>':'')+'</div></div></div>';};
  const toggle='<div class="entry-enabled-row"><span>开启动画</span><label class="entry-switch" title="是否显示入场动画"><input type="checkbox" data-entry-enabled '+(enabled?'checked':'')+'><i></i></label></div>';
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const media=state.templateId==='02-scrapbook'?'':heroMedia(mobileCanvas?'kvMobile':'kvDesktop','主图');
  return '<div class="entry-animation-inspector">'+toggle+media+'</div>';
}
