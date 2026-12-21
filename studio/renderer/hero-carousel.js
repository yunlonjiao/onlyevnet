// These functions are also serialized into the standalone visitor page.
export function heroCarouselItems(state) {
  const src = String(state?.heroImage || state?.mobileHeroImage || '').trim();
  if (!src) return [];
  const items = [{src,label:String(state.eventName || '活动主视觉'),kind:'主视觉'}];
  const seen = new Set([src]);
  function add(image, label, kind) {
    if (!image || seen.has(image)) return;
    seen.add(image);
    items.push({src:image,label:label || kind,kind});
  }
  for (const booth of state.booths || []) {
    add(booth.logo,booth.name,'社团');
    for (const product of booth.products || []) add(product.image,product.name,'制品');
  }
  return items;
}

export function mountHeroCarousel(root,state,{autoplay=false,esc=v=>String(v??''),items=null}={}) {
  if (!root) return;
  clearInterval(root._oeHeroTimer);
  const cleanup=()=>clearInterval(root._oeHeroTimer);
  const slides = items || heroCarouselItems(state);
  root.dataset.heroSlides = String(slides.length);
  root.dataset.heroAutoplay = String(autoplay);
  if (!slides.length) {
    root.innerHTML = '<strong class="cm-kv-fallback" data-oe-field="eventName">'+esc(state.eventName || 'BILIBILI ONLY')+'</strong>';
    return cleanup;
  }
  root.innerHTML = '<div class="cm-hero-slides"></div>';
  const strip = root.firstElementChild;
  const nodes = slides.map(({src,label},i)=>{
    const slide = document.createElement('div');
    slide.className = 'cm-hero-slide';
    slide.dataset.heroSlide = String(i);
    slide.setAttribute('role','img');
    slide.setAttribute('aria-label',label);
    slide.style.backgroundImage = 'url("'+src.replace(/"/g,'%22')+'")';
    strip.appendChild(slide);
    return slide;
  });
  let index = 0;
  const show = next=>{
    index = (next+nodes.length)%nodes.length;
    nodes.forEach((slide,i)=>{
      slide.classList.toggle('active',i===index);
      slide.setAttribute('aria-hidden',String(i!==index));
    });
    const count = root.querySelector('[data-hero-count]');
    if (count) count.textContent = (index+1)+' / '+nodes.length;
  };
  if (nodes.length>1) {
    root.insertAdjacentHTML('beforeend','<div class="cm-hero-controls"><button type="button" data-hero-prev aria-label="上一张">‹</button><span data-hero-count></span><button type="button" data-hero-next aria-label="下一张">›</button></div>');
    for (const step of [-1,1]) {
      root.querySelector(step<0?'[data-hero-prev]':'[data-hero-next]').onclick = event=>{
        event.stopPropagation();
        show(index+step);
      };
    }
    if (autoplay) root._oeHeroTimer = setInterval(()=>{
      if (!root.isConnected) clearInterval(root._oeHeroTimer);
      else show(index+1);
    },5000);
  }
  show(0);
  return cleanup;
}
