export function heroMediaStateHtml(state){
  const mobileCanvas=!!document.querySelector('#canvas')?.classList.contains('mobile');
  const desktop=String(state.heroImage||'').trim(),mobile=String(state.mobileHeroImage||'').trim();
  if(mobileCanvas){
    if(mobile)return '<div class="hero-media-state"><span>已设置手机独立主图</span><button type="button" data-restore-mobile-hero>恢复使用桌面主图</button></div>';
    return '<div class="hero-media-state"><span>当前使用桌面主图</span></div>';
  }
  if(mobile)return '<div class="hero-media-state"><span>已设置手机独立主图</span></div>';
  return '<div class="hero-media-state"><span>'+(desktop?'手机沿用桌面主图':'尚未设置主图')+'</span></div>';
}
