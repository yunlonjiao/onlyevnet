/* Street spotlight for booth-only events (template 03).
   Booths carry a free-text `street`; the street list, its booth range and its count are derived
   from the booths themselves, so organizers keep one source of truth. */

export function streetGroups(state){
  const booths=Array.isArray(state?.booths)?state.booths:[];
  const order=Array.isArray(state?.streetOrder)?state.streetOrder:[];
  const map=new Map();
  for(const b of booths){
    if(!b)continue;
    const rawStreet=String(b.street||'').trim();
    const letter=(String(b.no||'').trim().match(/^[A-Za-z]/)||[])[0];
    const name=rawStreet||(letter?letter.toUpperCase()+' 区':'未分街道');
    if(!map.has(name))map.set(name,{name,booths:[]});
    map.get(name).booths.push(b);
  }
  const list=[...map.values()].map(g=>{
    const nos=g.booths.map(b=>String(b.no||'').trim()).filter(Boolean)
      .sort((a,b)=>a.localeCompare(b,'zh-Hans-CN',{numeric:true}));
    return {name:g.name,booths:g.booths,count:g.booths.length,from:nos[0]||'',to:nos[nos.length-1]||''};
  });
  const rank=n=>{const i=order.indexOf(n);return i<0?999:i};
  list.sort((a,b)=>rank(a.name)-rank(b.name)||String(a.from).localeCompare(String(b.from),'zh-Hans-CN',{numeric:true}));
  return list;
}

export function mountStreetCard(root,state,{esc=v=>String(v??''),storageKey='oe-street-last'}={}){
  if(!root)return;
  const groups=streetGroups(state);
  if(!groups.length){root.innerHTML='';root.hidden=true;root.closest('.cm-market-grid')?.classList.add('no-street');return}
  root.closest('.cm-market-grid')?.classList.remove('no-street');
  root.hidden=false;
  let pick=groups[Math.floor(Math.random()*groups.length)];
  if(groups.length>1){
    try{
      const prev=sessionStorage.getItem(storageKey)||'';
      for(let i=0;i<6&&pick.name===prev;i++)pick=groups[Math.floor(Math.random()*groups.length)];
      sessionStorage.setItem(storageKey,pick.name);
    }catch(error){console.warn('[OnlyEvent]',error)}
  }
  const range=[pick.from,pick.to].filter(Boolean).join('–');
  const streetImg=(Array.isArray(state.streets)?state.streets:[]).find(s=>String(s.name||'')===pick.name)?.image||'';
  const chips=pick.booths.slice(0,3).map(b=>'<span class="cm-street-chip">'+esc(b.name||b.no||'社团')+'</span>').join('');
  const pickTwo=[pick,...groups.filter(g=>g.name!==pick.name).slice(0,1)];
  const cardHTML=g=>{
    const img=(Array.isArray(state.streets)?state.streets:[]).find(s=>String(s.name||'')===g.name)?.image||'';
    return '<a class="cm-street-card'+(img?' has-image':'')+'" href="#booths" data-street-jump="'+esc(g.name)+'" aria-label="'+esc(g.name)+' · '+g.count+' 个社团"'+(img?' style="background-image:linear-gradient(180deg,#00000000,#00000033),url(&quot;'+esc(img)+'&quot;)"':'')+'>'
      +(img?'':'<span class="cm-street-name">'+esc(g.name)+'</span>')
      +'</a>';
  };
  root.innerHTML=pickTwo.map((g,i)=>cardHTML(g).replace('class="cm-street-card','class="cm-street-card'+(i?' secondary':''))).join('');
    +(streetImg?'':'<span class="cm-street-name">'+esc(pick.name)+'</span>')
    +'</a>';
    +'<span class="cm-street-ey">随便逛逛 · 随机街道</span>'
    +'<b class="cm-street-name">'+esc(pick.name)+'</b>'
    +'<span class="cm-street-meta">'+esc(range?range+' · ':'')+pick.count+' 个社团</span>'
    +'<div class="cm-street-chips">'+chips+'</div>'
    +'<span class="cm-street-go">去逛这条街 →</span></a>';
}

export function mountStreetLegend(root,state,{esc=v=>String(v??'')}={}){
  if(!root)return;
  const groups=streetGroups(state);
  if(!groups.length){root.innerHTML='';root.hidden=true;root.closest('.cm-market-grid')?.classList.add('no-street');return}
  root.closest('.cm-market-grid')?.classList.remove('no-street');
  root.hidden=false;
  root.innerHTML=groups.map(g=>{
    const range=[g.from,g.to].filter(Boolean).join('–');
    return '<a class="cm-street-row" href="#booths" data-street-jump="'+esc(g.name)+'">'
      +'<b>'+esc(g.name)+'</b><span>'+esc(range)+'</span><em>'+g.count+' 个社团</em>'
      +'<i aria-hidden="true">→</i></a>';
  }).join('');
}

export function mountProductTiles(root,items,{count=6,esc=v=>String(v??''),storageKey='oe-tiles-last'}={}){
  if(!root)return;
  const controller=new AbortController();
  let ownedOpenPd=null;
  const cleanup=()=>{controller.abort();if(ownedOpenPd&&window.__oeOpenProductDetail===ownedOpenPd)window.__oeOpenProductDetail=undefined;};
  const pool=Array.isArray(items)?items.filter(p=>p&&(p.name||p.image)):[];
  if(!pool.length){root.innerHTML='';root.hidden=true;return cleanup}
  root.hidden=false;
  const shuffle=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let order=shuffle(pool);
  if(pool.length>count){
    try{
      const prev=sessionStorage.getItem(storageKey)||'',sig=()=>order.slice(0,count).map(p=>p.id).join('|');
      for(let n=0;n<8&&sig()===prev;n++)order=shuffle(pool);
      sessionStorage.setItem(storageKey,sig());
    }catch(error){console.warn('[OnlyEvent]',error)}
  }
  const art=p=>p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'" loading="lazy" decoding="async">':'<span class="cm-tile-ph" aria-hidden="true">'+(p.tag?esc(p.tag):'')+'</span>';
  root.innerHTML=order.slice(0,count).map(p=>'<a class="cm-tile" href="#booths" data-target-mode="page" data-page-link="booths" data-spotlight-booth="'+esc(p.boothId)+'" data-spotlight-product="'+esc(p.id)+'" data-spotlight-product-name="'+esc(p.name)+'" data-product-edit-booth="'+p.boothIndex+'" data-product-edit-index="'+p.productIndex+'">'
    +'<span class="cm-tile-art">'+art(p)+'</span>'
    +'<b>'+esc(p.name||'')+'</b></a>').join('');
  const pdHost=(root.closest('.cm-site')||document.body);
  let pdDetail=/** @type {HTMLElement} */ (document.querySelector('.pd-detail'));
  if(pdDetail&&pdDetail.parentElement!==pdHost)pdHost.appendChild(pdDetail);
  if(!pdDetail){pdHost.insertAdjacentHTML('beforeend','<div class="pd-detail" hidden><div class="pd-detail-card" role="dialog" aria-modal="true" aria-labelledby="pd-detail-title"><button type="button" class="pd-detail-close" data-pd-close aria-label="关闭">×</button><div class="pd-detail-media" data-pd-media></div><div class="pd-detail-body"><small class="pd-detail-kicker">PRODUCT DETAIL</small><h3 id="pd-detail-title" data-pd-title></h3><p class="pd-detail-meta" data-pd-meta></p><p class="pd-detail-price" data-pd-price></p><p class="pd-detail-tag" data-pd-tag></p><p class="pd-detail-note" data-pd-note></p></div></div></div>');pdDetail=/** @type {HTMLElement} */ (document.querySelector('.pd-detail'));}
  const openPd=(p)=>{if(!pdDetail||!p)return;pdDetail.querySelector('[data-pd-media]').innerHTML=p.image?'<img src="'+esc(p.image)+'" alt="'+esc(p.name||'')+'">':'<em>NEW</em>';pdDetail.querySelector('[data-pd-title]').textContent=p.name||'未命名制品';pdDetail.querySelector('[data-pd-meta]').textContent=[p.boothNo,p.boothName].filter(Boolean).join(' · ');const price=/** @type {HTMLElement} */ (pdDetail.querySelector('[data-pd-price]'));price.textContent=p.price||'';price.hidden=!p.price;const tag=/** @type {HTMLElement} */ (pdDetail.querySelector('[data-pd-tag]'));tag.textContent=p.tag||'';tag.hidden=!p.tag;pdDetail.querySelector('[data-pd-note]').textContent=p.note||'暂无说明';pdDetail.hidden=false};
  window.__oeOpenProductDetail=openPd;
  ownedOpenPd=openPd;
  pdDetail?.addEventListener('click',e=>{if(e.target===pdDetail||/** @type {Element} */ (e.target).closest?.('[data-pd-close]')){e.preventDefault();pdDetail.hidden=true}},{signal:controller.signal});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pdDetail&&!pdDetail.hidden)pdDetail.hidden=true},{signal:controller.signal});
  return cleanup;
}

export function mountStreetBanners(root,state,{esc=v=>String(v??'')}={}){
  if(!root)return;
  const groups=streetGroups(state);
  if(!groups.length){root.innerHTML='';root.hidden=true;root.closest('.cm-market-grid')?.classList.add('no-street');return}
  root.closest('.cm-market-grid')?.classList.remove('no-street');
  root.hidden=false;
  const imgs=new Map((Array.isArray(state.streets)?state.streets:[]).map(s=>[String(s.name||''),String(s.image||'')]));
  root.innerHTML=groups.map(g=>{
    const img=imgs.get(g.name)||'',range=[g.from,g.to].filter(Boolean).join('–');
    return '<a class="cm-street-banner" href="#booths" data-street-jump="'+esc(g.name)+'">'
      +'<span class="cm-street-banner-art'+(img?'':' empty')+'"'+(img?' style="background-image:url(&quot;'+esc(img)+'&quot;)"':'')+'></span>'
      +'<b>'+esc(g.name)+'</b><small>'+esc(range)+' · '+g.count+' 个社团</small></a>';
  }).join('');
}
