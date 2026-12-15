/* 03 creator market: a single uploaded hero image. */
export function heroCarouselItems(state){
  const src=String(state?.heroImage||state?.mobileHeroImage||'').trim();
  return src?[{src,label:String(state?.eventName||'活动主视觉').trim(),kind:'主视觉'}]:[];
}
export function mountHeroCarousel(root,state,{autoplay=false,esc=v=>String(v??''),items=null}={}){
  if(!root)return;
  if(root._oeHeroTimer){clearInterval(root._oeHeroTimer);root._oeHeroTimer=0}
  const slidesData=items||heroCarouselItems(state);
  const carouselItems=slidesData;
  if(!carouselItems.length){
    root.innerHTML='<strong class="cm-kv-fallback" data-oe-field="eventName">'+esc(state?.eventName||'BILIBILI ONLY')+'</strong>';
    return;
  }
  root.innerHTML='<div class="cm-hero-slides"><div class="cm-hero-slide active" data-hero-slide="0" style="background-image:url(&quot;'+esc(carouselItems[0].src)+'&quot;)" aria-hidden="false"></div></div>';
  root.dataset.heroAutoplay=String(autoplay);root.dataset.heroSlides='1';
}
