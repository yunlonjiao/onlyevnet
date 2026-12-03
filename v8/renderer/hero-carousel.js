/* 03 creator market: an auto-rotating banner built only from images the organizer already supplied. */
export function heroCarouselItems(state){
  const out=[];
  const seen=new Set();
  const add=(image,label,kind)=>{const src=String(image||'').trim();if(!src||seen.has(src))return;seen.add(src);out.push({src,label:String(label||'').trim(),kind})};
  add(state?.heroImage||state?.mobileHeroImage,state?.eventName||'活动主视觉','主视觉');
  (state?.streets||[]).forEach(s=>add(s?.image,s?.name||'街道','街道'));
  (state?.booths||[]).forEach(b=>{
    add(b?.logo,b?.name||b?.no||'社团','社团');
    (b?.products||[]).forEach(p=>add(p?.image,p?.name?p.name+(b?.name?' · '+b.name:''):'制品','制品'));
  });
  (state?.participation||[]).forEach(p=>add(p?.image,p?.title||'活动','活动'));
  return out.slice(0,8);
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
