/* Shared "product spotlight": a featured carousel plus six random products, reshuffled on
   every visit. Enabled per template with presentationProfile.productSpotlight.
   mountProductSpotlight must stay self-contained: the exporter inlines it via toString(). */
export function spotlightItems(state){
  return (state?.booths||[]).flatMap((b,boothIndex)=>(b.products||[]).map((p,productIndex)=>({
    id:String(p.id||''),name:String(p.name||''),price:String(p.price||''),image:String(p.image||''),tag:String(p.tag||''),note:String(p.note||''),
    boothId:String(b.id||''),boothName:String(b.name||''),boothNo:String(b.no||''),boothIndex,productIndex
  }))).filter(p=>p.name||p.image);
}

export function mountProductSpotlight(root,items,{autoplay=true,storageKey='oe-spotlight-last'}={}){
  if(!root)return;
  const controller=new AbortController();
  const cleanup=()=>{controller.abort();clearInterval(root._oeSpotlightTimer)};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const art=p=>p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" loading="lazy" decoding="async">':'<span class="spotlight-placeholder">'+esc(p.name)+'</span>';
  const meta=p=>[p.boothNo,p.boothName].filter(Boolean).map(esc).join(' · ');
  const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let order=shuffle(items);
  // Avoid repeating the previous visit's order when another order is possible.
  try{
    const previous=sessionStorage.getItem(storageKey)||'',sig=()=>order.map(p=>p.id).join('|');
    for(let n=0;n<8&&order.length>1&&sig()===previous;n++)order=shuffle(items);
    if(order.length>1&&sig()===previous)order.push(order.shift());
    sessionStorage.setItem(storageKey,sig());
  }catch(error){console.warn('[OnlyEvent]',error)}
  clearInterval(root._oeSpotlightTimer);
  if(!order.length){root.innerHTML='<p class="spotlight-empty">暂无可推荐制品。</p>';return cleanup}
  // Editor clicks use data-product-edit-* to open the product; visitors follow the booth link.
  const link=p=>' href="#booths" data-target-mode="page" data-page-link="booths" data-spotlight-booth="'+esc(p.boothId)+'" data-spotlight-product="'+esc(p.id)+'" data-spotlight-product-name="'+esc(p.name)+'" data-product-edit-booth="'+p.boothIndex+'" data-product-edit-index="'+p.productIndex+'"';
  const tiles=()=>'<div class="spotlight-six">'+order.slice(0,6).map(p=>'<a class="spotlight-tile"'+link(p)+'><span class="spotlight-tile-art">'+art(p)+'</span><b>'+esc(p.name)+'</b><small>'+meta(p)+'</small></a>').join('')+'</div>';
  root.innerHTML='<div class="spotlight-feature"><a class="spotlight-feature-art"'+link(order[0])+'></a><div class="spotlight-feature-info"><small class="spotlight-count"></small><h3 class="spotlight-title"></h3><p class="spotlight-meta"></p></div><div class="spotlight-controls"><button type="button" data-spotlight-step="-1" aria-label="上一件制品">←</button><button type="button" data-spotlight-step="1" aria-label="下一件制品">→</button></div></div>'+
   tiles();
  const pdHost=(root.closest('.cm-site')||document.body);
  let pdDetail=document.querySelector('.pd-detail');
  if(pdDetail&&pdDetail.parentElement!==pdHost)pdHost.appendChild(pdDetail);
  if(!pdDetail){pdHost.insertAdjacentHTML('beforeend','<div class="pd-detail" hidden><div class="pd-detail-card" role="dialog" aria-modal="true" aria-labelledby="pd-detail-title"><button type="button" class="pd-detail-close" data-pd-close aria-label="关闭">×</button><div class="pd-detail-media" data-pd-media></div><div class="pd-detail-body"><small class="pd-detail-kicker">PRODUCT DETAIL</small><h3 id="pd-detail-title" data-pd-title></h3><p class="pd-detail-meta" data-pd-meta></p><p class="pd-detail-price" data-pd-price></p><p class="pd-detail-tag" data-pd-tag></p><p class="pd-detail-note" data-pd-note></p></div></div></div>');pdDetail=document.querySelector('.pd-detail');}
  const openPd=(p)=>{if(!pdDetail||!p)return;pdDetail.querySelector('[data-pd-media]').innerHTML=p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name||'')+'">':'<em>NEW</em>';pdDetail.querySelector('[data-pd-title]').textContent=p.name||'未命名制品';pdDetail.querySelector('[data-pd-meta]').textContent=[p.boothNo,p.boothName].filter(Boolean).join(' · ');const price=pdDetail.querySelector('[data-pd-price]');price.textContent=p.price||'';price.hidden=!p.price;const tag=pdDetail.querySelector('[data-pd-tag]');tag.textContent=p.tag||'';tag.hidden=!p.tag;pdDetail.querySelector('[data-pd-note]').textContent=p.note||'暂无说明';pdDetail.hidden=false};
  window.__oeOpenProductDetail=openPd;
  pdDetail?.addEventListener('click',e=>{if(e.target===pdDetail||e.target.closest?.('[data-pd-close]')){e.preventDefault();pdDetail.hidden=true}},{signal:controller.signal});
  const closeOnEsc=e=>{if(e.key==='Escape'&&pdDetail&&!pdDetail.hidden){pdDetail.hidden=true}};document.addEventListener('keydown',closeOnEsc,{signal:controller.signal});
  let index=0;
  const feature=root.querySelector('.spotlight-feature-art');
  const draw=()=>{const p=order[index];feature.innerHTML=art(p);feature.dataset.spotlightBooth=p.boothId;feature.dataset.spotlightProduct=p.id;feature.dataset.spotlightProductName=p.name;feature.dataset.productEditBooth=p.boothIndex;feature.dataset.productEditIndex=p.productIndex;root.querySelector('.spotlight-title').textContent=p.name;root.querySelector('.spotlight-meta').textContent=[p.boothNo,p.boothName].filter(Boolean).join(' · ');root.querySelector('.spotlight-count').textContent=(index+1)+' / '+order.length};
  const step=d=>{index=(index+d+order.length)%order.length;draw()};
  root.querySelectorAll('[data-spotlight-step]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();step(Number(b.dataset.spotlightStep))},{signal:controller.signal}));
  let startX=null;
  feature.addEventListener('pointerdown',e=>{startX=e.clientX},{signal:controller.signal});
  feature.addEventListener('pointerup',e=>{if(startX===null)return;const dx=e.clientX-startX;startX=null;if(Math.abs(dx)>45&&order.length>1){feature._oeSwiped=true;step(dx<0?1:-1)}},{signal:controller.signal});
  // A swipe on the featured link changes the slide; it must not also open the booth page.
  feature.addEventListener('click',e=>{if(feature._oeSwiped){e.preventDefault();e.stopPropagation();feature._oeSwiped=false}},{signal:controller.signal,capture:true});
  draw();
  root.addEventListener('click',e=>{
    const a=e.target.closest?.('a[data-spotlight-product]');if(!a)return;
    const item=items.find(p=>String(p.id)===String(a.dataset.spotlightProduct)&&String(p.boothId)===String(a.dataset.spotlightBooth));
    if(!item)return;e.preventDefault();e.stopPropagation();openPd(item);
  },{signal:controller.signal});
  const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play=()=>{clearInterval(root._oeSpotlightTimer);if(autoplay&&!reduce&&order.length>1)root._oeSpotlightTimer=setInterval(()=>{if(!document.hidden&&root.isConnected)step(1)},5500)};
  play();
  // Optional "换一换" button anywhere in the same section: new random order, back to the first slide.
  const again=root.closest('section')?.querySelector('[data-spotlight-shuffle]');
  if(again)again.addEventListener('click',e=>{
    e.preventDefault();e.stopPropagation();
    const before=order.map(p=>p.id).join('|');
    for(let n=0;n<8&&order.length>1;n++){order=shuffle(items);if(order.map(p=>p.id).join('|')!==before)break}
    index=0;root.querySelector('.spotlight-six').outerHTML=tiles();draw();play();
  },{signal:controller.signal});
  return cleanup;
}
