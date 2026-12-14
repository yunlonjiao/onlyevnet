/* 03 creator market: an auto-rotating banner built only from images the organizer already supplied. */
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
  root.innerHTML='<div class="cm-hero-slides">'+carouselItems.map((s,i)=>'<div class="cm-hero-slide'+(i===0?' active':'')+'" data-hero-slide="'+i+'" style="background-image:url(&quot;'+esc(s.src)+'&quot;)" aria-hidden="'+(i===0?'false':'true')+'"></div>').join('')+'</div>'
    +'<span class="cm-hero-label" data-hero-label>'+esc(carouselItems[0].label)+'</span>'
    +(carouselItems.length>1?'<div class="cm-hero-nav"><button type="button" data-hero-prev aria-label="上一张">‹</button><span data-hero-count>1 / '+carouselItems.length+'</span><button type="button" data-hero-next aria-label="下一张">›</button></div>':'');
  const slides=[...root.querySelectorAll('[data-hero-slide]')],label=root.querySelector('[data-hero-label]'),count=root.querySelector('[data-hero-count]');
  let at=0;
  const show=n=>{
    at=(n+slides.length)%slides.length;
    slides.forEach((slide,i)=>{slide.classList.toggle('active',i===at);slide.setAttribute('aria-hidden',i===at?'false':'true')});
    if(label)label.textContent=carouselItems[at].label;
    if(count)count.textContent=(at+1)+' / '+carouselItems.length;
  };
  const stop=()=>{if(root._oeHeroTimer){clearInterval(root._oeHeroTimer);root._oeHeroTimer=0}};
  const start=()=>{stop();if(autoplay&&slides.length>1)root._oeHeroTimer=setInterval(()=>show(at+1),5000)};
  root.querySelector('[data-hero-prev]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();show(at-1);start()});
  root.querySelector('[data-hero-next]')?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();show(at+1);start()});
  root.dataset.heroAutoplay=String(autoplay);root.dataset.heroSlides=String(slides.length);
  start();
}
