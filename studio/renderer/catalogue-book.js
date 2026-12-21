import {resolveLifecycleStatus} from './lifecycle.js';
/* Shared "web catalogue" (電子場刊): a page-flip pamphlet built from the shared core data —
   cover, contents, rules, venue maps, circle cuts, works and a stamp-rally back cover.
   Enabled per template with presentationProfile.catalogueBook. mountCatalogueBook is
   self-contained because the exporter inlines it via toString(). */
export function catalogueBookData(state,status=resolveLifecycleStatus(state)){
  const booths=(state?.booths||[]).map((b,boothIndex)=>({...b,boothIndex})).filter(b=>b.name||b.no);
  booths.sort((a,b)=>String(a.no||'').localeCompare(String(b.no||''),'zh-CN',{numeric:true}));
  const first=String(state?.venueMap?.image||'').trim();
  const maps=[...(first?[{image:first,title:String(state?.venueMap?.imageTitle||'')}]:[]),...(Array.isArray(state?.venueMap?.more)?state.venueMap.more:[]).filter(m=>String(m?.image||'').trim()).map(m=>({image:String(m.image),title:String(m.title||'')}))];
  return {
    eventName:String(state?.eventName||''),date:String(state?.date||''),location:String(state?.location||''),venue:String(state?.edition||''),
    tagline:String(state?.tagline||''),cover:String(state?.heroImage||state?.mobileHeroImage||''),
    rules:(state?.guide?.items||[]).filter(g=>g.preset!=='traffic').slice(0,6).map(g=>({title:String(g.title||''),text:String(g.text||'').split('\n').filter(Boolean).slice(0,4).join('\n')})),
    traffic:(state?.guide?.items||[]).filter(g=>g.preset==='traffic').map(g=>({title:String(g.title||'交通到达'),text:String(g.text||'')}))[0]||null,
    transitImage:String(state?.venueMap?.transitImage||''),
    memo:String(state?.bookMemo||''),
    status:({upcoming:'活动未开始',live:'活动进行中',ended:'活动已结束'})[status]||'',
    navUrl:/^https?:\/\//i.test(String(state?.navigationUrl||'').trim())?String(state.navigationUrl).trim():'',
    maps,
    circles:booths.map(b=>({no:String(b.no||''),name:String(b.name||''),type:String(b.type||''),cut:String(b.logo||b.products?.find(p=>p.image)?.image||''),boothIndex:b.boothIndex})),
    news:(state?.updates||[]).map((u,i)=>({i,publishAt:u.publishAt,title:String(u?.title||''),date:String(u?.date||''),target:String(u?.target||'')})).filter(u=>u.title.trim()),
    tickets:(state?.tickets||[]).map((t,i)=>({i,name:String(t?.name||''),price:String(t?.price||''),gift:String(t?.gift||''),note:String(t?.note||''),image:String(t?.image||'')})).filter(t=>t.name.trim()),
    ended:status==='ended',
    ticketHref:/^https?:\/\//i.test(String(state?.ticketUrl||'').trim())?String(state.ticketUrl).trim():'',
    ticketLabel:String(state?.ticketLinkLabel||'').trim()||'前往官方售票平台',
    social:(state?.socialLinks||[]).map((x,i)=>({i,label:String(x?.label||''),note:String(x?.note||''),image:String(x?.image||''),url:/^https?:\/\//i.test(String(x?.url||'').trim())?String(x.url).trim():''})).filter(x=>x.label.trim()||x.note.trim()||x.image||x.url),
    sponsors:(state?.sponsors||[]).map((x,i)=>({i,name:String(x?.name||''),level:String(x?.level||''),logo:String(x?.logo||''),url:/^https?:\/\//i.test(String(x?.url||'').trim())?String(x.url).trim():''})).filter(x=>x.name.trim()||x.logo||x.url),
    works:booths.flatMap(b=>(b.products||[]).map((p,productIndex)=>({name:String(p.name||''),price:String(p.price||''),image:String(p.image||''),tag:String(p.tag||''),note:String(p.note||''),no:String(b.no||''),circle:String(b.name||''),boothIndex:b.boothIndex,productIndex}))).filter(w=>w.name)
  };
}

export function mountCatalogueBook(root,data,{storageKey='oe-catalogue-page'}={}){
  if(!root)return;
  const controller=new AbortController();
  const timers=new Set();
  const after=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id};
  const listen=(target,type,fn,opts)=>{if(!target)return;const options=typeof opts==='boolean'?{capture:opts,signal:controller.signal}:{...(opts||{}),signal:controller.signal};target.addEventListener(type,fn,options)};
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Only the editor gets editable fields; the exported page carries plain text (the attribute name is split so the exported script itself never contains it)
  const fld=(path,v,tag)=>'<'+(tag||'span')+(data.editable?' data-oe-field="'+path+'" content'+'editable="true" spellcheck="false"':'')+'>'+esc(v)+'</'+(tag||'span')+'>';
  const chunk=(list,n)=>{const out=[];for(let i=0;i<list.length;i+=n)out.push(list.slice(i,i+n));return out};
  const head=(jp,zh)=>'<header class="cb-page-head"><small>'+jp+'</small><b>'+zh+'</b></header>';
  const visibleNews=()=>{
    const now=Date.now();
    return data.news.filter(item=>data.editable||!(Date.parse(item.publishAt)>now));
  };
  function buildPages(news){
    /** @type {Array<{kind:string,html:string,kinds?:string[],h?:number}>} */
    const pages=[];
    pages.push({kind:'cover',html:'<div class="cb-cover'+(data.cover?' has-art':'')+'"'+(data.editable?' data-oe-image="heroImage"':'')+(data.cover?' style="background-image:url(&quot;'+esc(data.cover)+'&quot;)"':'')+'><span class="cb-cover-badge">WEB CATALOGUE</span><span class="cb-cover-vol">电子场刊 VOL.01</span>'+fld('eventName',data.eventName||'STARDUST ONLY','h1')+'<p>'+esc([data.date,data.location].filter(Boolean).join(' · '))+'</p><i class="cb-cover-star">✦</i></div>'});
    const sections=[...(news.length?[['news','NEWS','最新公告']]:[]),...(data.tickets.length?[['tickets','ADMISSION','入场票']]:[]),['venue','VENUE MAP','场地图'],...(data.circles.length?[['circles','CIRCLE LIST','参展社团']]:[]),...(data.works.length?[['works','NEW WORKS','新刊与制品']]:[]),...(data.traffic?[['traffic','ACCESS','交通到达']]:[]),...(data.rules.length?[['rules','RULES','入场与须知']]:[]),...(data.social.length?[['community','COMMUNITY','社群']]:[]),...(data.sponsors.length?[['sponsors','SPONSORS','合作伙伴']]:[])];
    const contentsProbe=root.clientWidth||1024;
    const contentsSectionCount=sections.filter(([k])=>k==='venue'||(k==='news'&&news.length)||(k==='tickets'&&data.tickets.length)||(k==='circles'&&data.circles.length)||(k==='works'&&data.works.length)||(k==='traffic'&&data.traffic)||(k==='rules'&&data.rules.length)||(k==='community'&&data.social.length)||(k==='sponsors'&&data.sponsors.length)).length;
    const contentsPerPage=99;
    const contentsPageCount=Math.max(1,Math.ceil(contentsSectionCount/contentsPerPage));
    const contentsAt=pages.length;
    for(let i=0;i<contentsPageCount;i++)pages.push({kind:'contents',html:''});
    const starts={cover:0};

    const attr=(kind,i)=>' data-oe-item="'+kind+'" data-oe-index="'+i+'"';
      if(news.length){starts.news=pages.length;chunk(news,5).forEach((group,gi)=>pages.push({kind:'news',html:head('NEWS','最新公告')+'<ol class="cb-news">'+group.map((u,k)=>{
      const t=({passport:'activities','guide-home':'guide','schedule-home':'activities'}[u.target]||u.target||'');
      const inner='<span class="cb-news-no">'+String(gi*5+k+1).padStart(2,'0')+'</span><time>'+esc(u.date)+'</time>'+fld('updates.'+u.i+'.title',u.title,'b')+'<i aria-hidden="true">›</i>';
          const openMap={tickets:'tickets',booths:'circles','map-home':'venue',guide:'rules',community:'community',top:'cover'};const open=openMap[t]||'';const link=open?'<a class="cb-news-item" href="#'+open+'" data-catalogue-open="'+open+'"'+attr('updates',u.i)+'>':'<div class="cb-news-item"'+attr('updates',u.i)+'>';
      return '<li>'+link+inner+(link.startsWith('<a')?'</a>':'</div>')+'</li>';
    }).join('')+'</ol>'}))}
    if(data.tickets.length){starts.tickets=pages.length;const groups=chunk(data.tickets,4);groups.forEach((group,gi)=>pages.push({kind:'tickets',html:head('ADMISSION','入场票')+'<div class="cb-tickets">'+group.map((t,k)=>'<article class="cb-ticket"'+attr('tickets',t.i)+'><div class="cb-ticket-main"><small>ADMISSION TICKET · 入场券</small>'+fld('tickets.'+t.i+'.name',t.name,'b')+(t.gift||data.editable?fld('tickets.'+t.i+'.gift',t.gift,'p'):'')+(t.note||data.editable?fld('tickets.'+t.i+'.note',t.note,'em'):'')+'</div><div class="cb-ticket-stub'+(t.image?' has-art':'')+'">'+(t.image?'<div class="cb-ticket-art" data-oe-image="tickets.'+t.i+'.image" data-product-lightbox="'+esc(t.image)+'"><img src="'+esc(t.image)+'" alt="'+esc(t.name||'票务图片')+'" loading="lazy"></div>':'')+'<span>No.'+String(gi*4+k+1).padStart(2,'0')+'</span>'+fld('tickets.'+t.i+'.price',t.price,'strong')+'</div></article>').join('')+'</div>'+(gi===groups.length-1?(data.ended?'':data.ticketHref?'<a class="cb-buy ticket-purchase-link" href="'+esc(data.ticketHref)+'" target="_blank" rel="noopener">'+esc(data.ticketLabel)+' ↗</a>':(data.editable?'<button type="button" class="cb-buy cb-buy-empty" data-ticket-settings>设置购票链接 ↗</button>':'')):'')}))}
    starts.venue=pages.length;
    if(data.maps.length)data.maps.forEach((m,i)=>pages.push({kind:'map',html:head('VENUE MAP','会场配置图'+(data.maps.length>1?' '+(i+1)+' / '+data.maps.length:''))+'<button type="button" class="cb-map" data-product-lightbox="'+esc(m.image)+'"><img src="'+esc(m.image)+'" alt="'+esc(m.title||'会场配置图')+'"></button>'+(m.title?'<p class="cb-map-title">'+esc(m.title)+'</p>':'')}));
    else pages.push({kind:'map',html:head('VENUE MAP','会场配置图')+'<div class="cb-map cb-map-empty"><b>场地图</b><span>主办方暂未上传场地图</span></div>'});
      if(data.circles.length){starts.circles=pages.length;chunk(data.circles,9).forEach(group=>pages.push({kind:'circles',html:head('CIRCLE LIST','参展社团')+'<div class="cb-cuts">'+group.map(c=>'<div class="cb-cut" data-catalogue-booth="'+c.boothIndex+'"><span class="cb-space">'+esc(c.no||'—')+'</span><span class="cb-cut-art">'+(c.cut?'<img src="'+esc(c.cut)+'" alt="'+esc(c.name)+'" loading="lazy">':'<em>'+esc((c.name||'?').slice(0,2))+'</em>')+'</span><b>'+esc(c.name)+'</b><small>'+esc(c.type)+'</small></div>').join('')+'</div>'}))}
    if(data.works.length){starts.works=pages.length;chunk(data.works,16).forEach(group=>pages.push({kind:'works',html:head('NEW WORKS','新刊与制品')+'<div class="cb-works">'+group.map(w=>'<div class="cb-work" data-catalogue-product="'+w.boothIndex+':'+w.productIndex+'"><span class="cb-work-art">'+(w.image?'<img src="'+esc(w.image)+'" alt="'+esc(w.name)+'" loading="lazy">':'<em>NEW</em>')+'</span><b>'+esc(w.name)+'</b>'+(w.no||w.circle?'<small class="cb-work-meta">'+esc([w.no,w.circle].filter(Boolean).join(' · '))+'</small>':'')+(w.price?'<span class="cb-work-price">'+esc(w.price)+'</span>':'')+'</div>').join('')+'</div>'}))}
    if(data.traffic){starts.traffic=pages.length;pages.push({kind:'traffic',html:head('ACCESS','交通到达')+(data.transitImage?'<button type="button" class="cb-map cb-transit" data-product-lightbox="'+esc(data.transitImage)+'"><img src="'+esc(data.transitImage)+'" alt="交通路线图"></button>':'<div class="cb-transit-empty"><b>交通路线图</b><span>主办方暂未上传路线图</span></div>')+'<p class="cb-traffic-copy">'+esc(data.traffic.text)+'</p>'+(data.navUrl?'<a class="cb-buy cb-nav" href="'+esc(data.navUrl)+'" target="_blank" rel="noopener">导航到场馆 ↗</a>':'')})}
    if(data.rules.length){starts.rules=pages.length;chunk(data.rules,2).forEach((group,gi)=>pages.push({kind:'rules',html:head('RULES','入场与须知')+'<div class="cb-rules cb-rules-full">'+group.map((r,i)=>'<article><b>'+String(gi*2+i+1).padStart(2,'0')+' '+esc(r.title)+'</b><p>'+esc(r.text)+'</p></article>').join('')+'</div>'}))}
    if(data.social.length){starts.community=pages.length;chunk(data.social,4).forEach(group=>pages.push({kind:'community',html:head('COMMUNITY','社群')+'<div class="cb-socials">'+group.map(x=>'<article class="cb-social"'+attr('socialLinks',x.i)+'><span class="cb-social-art"'+(x.image?' data-product-lightbox="'+esc(x.image)+'"':'')+'>'+(x.image?'<img src="'+esc(x.image)+'" alt="'+esc(x.label)+'" loading="lazy">':'<em>'+esc((x.label||'群').slice(0,2))+'</em>')+'</span>'+fld('socialLinks.'+x.i+'.label',x.label,'b')+(x.note||data.editable?fld('socialLinks.'+x.i+'.note',x.note,'p'):'')+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">进入 ↗</a>':'')+'</article>').join('')+'</div>'}))}
    if(data.sponsors.length){starts.sponsors=pages.length;chunk(data.sponsors,8).forEach(group=>pages.push({kind:'sponsors',html:head('SPECIAL THANKS','合作伙伴')+'<div class="cb-thanks">'+group.map(x=>{const logo=x.logo?'<span class="cb-sponsor-logo"><img src="'+esc(x.logo)+'" alt="'+esc(x.name)+'" loading="lazy" data-product-lightbox="'+esc(x.logo)+'"></span>':'<span class="cb-sponsor-logo empty" aria-hidden="true">'+(data.editable?'＋':'')+'</span>';const inner=logo+fld('sponsors.'+x.i+'.name',x.name,'b')+(x.level||data.editable?fld('sponsors.'+x.i+'.level',x.level,'small'):'');return (x.url?'<a class="cb-sponsor" href="'+esc(x.url)+'" target="_blank" rel="noopener"'+attr('sponsors',x.i)+'>':'<div class="cb-sponsor"'+attr('sponsors',x.i)+'>')+inner+(x.url?'</a>':'</div>')}).join('')+'</div>'}))}
    pages.push({kind:'backcover',html:'<div class="cb-backcover"><span class="cb-backcover-mark">✦</span><b>'+esc(data.eventName||'STARDUST ONLY')+'</b><p>'+esc([data.date,data.location].filter(Boolean).join(' · '))+'</p><small>电子场刊 · 感谢翻阅</small></div>'});
    // Short sections share a page, so one announcement or two tickets do not leave a page mostly empty.
    const tally=(pg,re)=>(pg.html.match(re)||[]).length;
    const est=pg=>pg.kind==='news'?70+tally(pg,/class="cb-news-item/g)*66:pg.kind==='tickets'?70+tally(pg,/class="cb-ticket"/g)*139+(pg.html.includes('cb-buy')?50:0):pg.kind==='community'?70+Math.ceil(tally(pg,/class="cb-social"/g)/2)*282:pg.kind==='sponsors'?70+Math.ceil(tally(pg,/class="cb-sponsor"/g)/3)*52:0;
    const joinable=['news','community','sponsors'];
    const packed=[];
    pages.forEach(pg=>{
      const prev=packed[packed.length-1];pg.kinds=[pg.kind];
      const h=est(pg);
      if(root.clientWidth>=760&&prev&&joinable.includes(pg.kind)&&prev.kinds.every(k=>joinable.includes(k))&&prev.h+h<=600){prev.html+=pg.html;prev.kinds.push(pg.kind);prev.h+=h;prev.kind='multi'}
      else{pg.h=h;packed.push(pg)}
    });
    pages.length=0;packed.forEach(pg=>pages.push(pg));
    const secOf={news:'news',tickets:'tickets',map:'venue',circles:'circles',works:'works',traffic:'traffic',rules:'rules',community:'community',sponsors:'sponsors',};
    Object.keys(starts).forEach(k=>delete starts[k]);
    pages.forEach((pg,i)=>pg.kinds.forEach(k=>{if(secOf[k]&&starts[secOf[k]]===undefined)starts[secOf[k]]=i}));
    if(root.clientWidth>=760&&pages.length%2)pages.splice(pages.length-1,0,{kind:'blank',html:'<div class="cb-blank-note">此页留白 ✦</div>'});
    const contentItems=sections.filter(([k])=>starts[k]!==undefined).map(([k,jp,zh])=>'<li><button type="button" data-catalogue-goto="'+starts[k]+'"><span>'+jp+'</span><b>'+zh+'</b><i>P.'+String(starts[k]+1).padStart(2,'0')+'</i></button></li>');
    const perPage=Math.max(1,Math.ceil(contentItems.length/contentsPageCount));
    for(let i=0;i<contentsPageCount;i++){
      pages[contentsAt+i].html=head('CONTENTS',contentsPageCount>1?'目录 '+(i+1)+' / '+contentsPageCount:'目录')+'<ol class="cb-contents">'+contentItems.slice(i*perPage,i*perPage+perPage).join('')+'</ol>';
    }
    return {pages,starts};
  }
  let news=visibleNews();
  let {pages,starts}=buildPages(news);
  let total=pages.length;
  const page=(i,side)=>i<0||i>=total?'<div class="cb-page cb-blank '+side+'"></div>':'<div class="cb-page cb-kind-'+pages[i].kind+' '+side+'" data-catalogue-page="'+i+'">'+pages[i].html+(i>0&&pages[i].kind!=='backcover'?'<span class="cb-folio">'+String(i+1).padStart(2,'0')+'</span>':'')+'</div>';
  root.classList.toggle('is-editing',!!data.editable);
  root.innerHTML='<div class="cb-infobar">'+[data.status,data.date,data.location,data.venue].filter(Boolean).map(v=>'<span>'+esc(v)+'</span>').join('<i>·</i>')+'</div><div class="cb-stage"><div class="cb-book" data-catalogue-book></div><span class="cb-ribbon" aria-hidden="true"></span></div><div class="cb-controls"><button type="button" data-catalogue-step="-1" aria-label="上一页">‹</button><span data-catalogue-count></span><button type="button" data-catalogue-step="1" aria-label="下一页">›</button><input class="cb-jump" type="number" min="1" inputmode="numeric" aria-label="输入页码跳转" placeholder="页码"></div>';
  root.insertAdjacentHTML('beforeend','<div class="cb-detail" hidden><div class="cb-detail-card" role="dialog" aria-modal="true" aria-labelledby="cb-detail-title"><button type="button" class="cb-detail-close" data-cb-detail-close aria-label="关闭">×</button><div class="cb-detail-media" data-cb-detail-media></div><div class="cb-detail-body"><small class="cb-detail-kicker">PRODUCT DETAIL</small><h3 id="cb-detail-title" data-cb-detail-title></h3><p class="cb-detail-meta" data-cb-detail-meta></p><p class="cb-detail-price" data-cb-detail-price></p><p class="cb-detail-tag" data-cb-detail-tag></p><p class="cb-detail-note" data-cb-detail-note></p></div></div></div>');
  const book=root.querySelector('[data-catalogue-book]'),count=root.querySelector('[data-catalogue-count]');
  const applyBookReadable=()=>{try{window.__oeApplyReadableType?.()}catch(error){console.warn('[OnlyEvent]',error)}};
  const zones='<div class="cb-turn-zone left" data-catalogue-side="-1" aria-hidden="true"></div><div class="cb-turn-zone right" data-catalogue-side="1" aria-hidden="true"></div>';
  const withZones=html=>html+zones;
  const single=()=>root.clientWidth<760;
  // Desktop shows spreads [i-1,i] where i is even (the cover sits alone on the right).
  let at=0;try{at=Math.max(0,Math.min(total-1,Number(sessionStorage.getItem(storageKey))||0))}catch(error){console.warn('[OnlyEvent]',error)}
  let selectedPage=pages[at].kind==='blank'?at-1:at;
  const spreadOf=i=>single()?i:(i%2?i+1:i);
  const render=()=>{
    at=spreadOf(selectedPage);
    book.classList.toggle('is-single',single());book.classList.toggle('is-cover',at===0);book.classList.toggle('is-closed',!single()&&at===0);book.classList.toggle('is-end',!single()&&at>=total);root.classList.toggle('oe-book-closed',!single()&&at===0);
    book.innerHTML=withZones(single()?page(at,'solo'):page(at-1,'left')+page(at,'right'));
    applyBookReadable();
    requestAnimationFrame(()=>{book.querySelectorAll('.cb-page').forEach(p=>p.classList.toggle('has-scroll',p.scrollHeight>p.clientHeight+4))});
    count.textContent=single()?(at+1)+' / '+total:(at===0?'封面':at>=total?'封底':at+'-'+(at+1))+' / '+total;
    try{sessionStorage.setItem(storageKey,String(selectedPage))}catch(error){console.warn('[OnlyEvent]',error)}
  };
  let busy=false;
  const go=next=>{
    next=Math.max(0,Math.min(single()?total-1:total-(total%2?1:0),next));
    if(busy)return;
    selectedPage=Math.min(next,total-1);
    if(pages[selectedPage].kind==='blank')selectedPage+=single()&&next>at?1:-1;
    if(spreadOf(selectedPage)===at)return;
    next=spreadOf(selectedPage);
    const forward=next>at,reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce){render();return}
    busy=true;if(!single())book.classList.remove('is-closed','is-end');
    const leaf=document.createElement('div');
    leaf.className='cb-leaf '+(single()?'solo':forward?'right':'left')+(forward?' forward':' back');
    const frontIndex=single()?at:(forward?at:at-1),backIndex=single()?next:(forward?at+1:at-2);
    leaf.innerHTML='<div class="cb-leaf-face front">'+page(frontIndex,'face')+'</div><div class="cb-leaf-face back">'+page(backIndex,'face')+'</div>';
    // Underneath, the pages that the turning leaf reveals.
    if(!single()){const keep=forward?page(at-1,'left'):page(at,'right'),reveal=forward?page(next,'right'):page(next-1,'left');book.innerHTML=withZones(forward?keep+reveal:reveal+keep)}
    else book.innerHTML=withZones(page(next,'solo'));
    book.appendChild(leaf);
    applyBookReadable();
    requestAnimationFrame(()=>requestAnimationFrame(()=>leaf.classList.add('turning')));
    after(()=>{busy=false;render();if(pendingPublication)updateNews()},620);
  };
  root.querySelectorAll('[data-catalogue-step]').forEach(b=>listen(b,'click',e=>{e.preventDefault();e.stopPropagation();go(at+Number(b.dataset.catalogueStep)*(single()?1:2))}));
  const jump=root.querySelector('.cb-jump');if(jump)jump.max=String(total);
  let pendingPublication=false;
  const updateNews=()=>{
    if(data.editable||news.length===data.news.length)return;
    if(busy){pendingPublication=true;return}
    pendingPublication=false;
    const next=visibleNews();
    if(next.length===news.length)return;
    // Navigation keys differ from page kinds (map/venue), and covers have no menu entry.
    const anchor=selectedPage;
    const kind=pages[anchor].kinds[0];
    const offset=anchor-pages.findIndex(pg=>pg.kinds?.includes(kind));
    news=next;
    ({pages,starts}=buildPages(news));
    total=pages.length;
    if(jump)jump.max=String(total);
    const first=pages.findIndex(pg=>pg.kinds?.includes(kind));
    selectedPage=first+offset;
    render();
  };
  listen(book,'oe-publication',updateNews);
  const doJump=()=>{const n=Math.round(Number(jump.value));if(!n)return;go(Math.max(0,Math.min(total-1,n-1)));jump.blur()};
  listen(jump,'keydown',e=>{if(e.key==='Enter'){e.preventDefault();doJump()}});
  listen(jump,'change',doJump);
  if(document.__oeBookOpen)document.removeEventListener('click',document.__oeBookOpen,true);
  document.__oeBookOpen=e=>{
    const o=e.target instanceof Element && e.target.closest('[data-catalogue-open]');if(!(o instanceof HTMLElement))return;
    const at2=o.dataset.catalogueOpen==='cover'?0:starts[o.dataset.catalogueOpen];if(at2===undefined)return;
    e.preventDefault();e.stopPropagation();go(at2);root.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const openHandler=document.__oeBookOpen;
  listen(document,'click',openHandler,true);
  listen(root,'click',e=>{const g=e.target.closest('[data-catalogue-goto]');if(g){e.preventDefault();e.stopPropagation();go(Number(g.dataset.catalogueGoto))}});
  let startX=null,startY=null,startT=0;
  const openOnClick=()=>{
    if(single()&&at===0){go(1);return true}
    if(book.classList.contains('is-closed')&&!single()){go(1);return true}
    return false;
  };
  listen(book,'click',e=>{
    if(e.target.closest?.('[data-oe-field]'))return;
    // In the editor the cover is the hero image control; let its click reach OE_SELECT_IMAGE.
    if(e.target.closest?.('[data-oe-image]')&&e.target.closest?.('.cb-cover')?.querySelector?.('[data-oe-field]')&&!e.target.closest?.('.cb-cover-badge'))return;
    if(openOnClick()){e.preventDefault();e.stopPropagation();return}
    if(e.target.closest?.('button,a,input,select,textarea,[data-catalogue-product-detail],[data-oe-item],[data-oe-image]'))return;
    const bounds=book.getBoundingClientRect();
    const fraction=(e.clientX-bounds.left)/bounds.width;
    const side=Number(e.target.closest?.('[data-catalogue-side]')?.dataset.catalogueSide)
      || (fraction<0.22?-1:fraction>0.78?1:0);
    if(side){
      e.preventDefault();
      e.stopPropagation();
      go(at+side*(single()?1:2));
    }
  });
  let swipeLock=0;
  const swipeTo=dx=>{
    if(Date.now()-swipeLock<350)return;
    swipeLock=Date.now();book._oeSwiped=true;
    go(at+(dx<0?1:-1)*(single()?1:2));
  };
  listen(book,'pointerdown',e=>{startX=e.clientX;startY=e.clientY;startT=Date.now()});
  listen(book,'pointerup',e=>{
    if(startX===null)return;
    const dx=e.clientX-startX,dy=e.clientY-startY,dt=Date.now()-startT;startX=null;startY=null;
    if(Math.abs(dx)>=55&&Math.abs(dx)>=Math.abs(dy)*1.2&&dt<=900){swipeTo(dx);return}
  });
  let touchX=null,touchY=0,touchT=0;
  listen(book,'touchstart',e=>{if(e.touches.length!==1)return;touchX=e.touches[0].clientX;touchY=e.touches[0].clientY;touchT=Date.now()},{passive:true});
  listen(book,'touchend',e=>{
    if(touchX===null)return;
    const t=e.changedTouches[0],dx=t.clientX-touchX,dy=t.clientY-touchY,dt=Date.now()-touchT;
    touchX=null;
    if(Math.abs(dx)>=55&&Math.abs(dx)>=Math.abs(dy)*1.2&&dt<=900){swipeTo(dx);return}
    if(Math.abs(dx)<12&&Math.abs(dy)<12)openOnClick();
  },{passive:true});
  listen(book,'click',e=>{if(book._oeSwiped){e.preventDefault();e.stopPropagation();book._oeSwiped=false}},true);

  const detail=root.querySelector('.cb-detail');
  const findWork=(key)=>{const [b,p]=String(key||'').split(':').map(Number);return {b,p,work:data.works.find(w=>w.boothIndex===b&&w.productIndex===p)}};
  const openDetail=(key)=>{const {work}=findWork(key);if(!work||!detail)return;detail.querySelector('[data-cb-detail-media]').innerHTML=work.image?'<img src="'+esc(work.image)+'" alt="'+esc(work.name)+'">':'<em>NEW</em>';detail.querySelector('[data-cb-detail-title]').textContent=work.name||'未命名制品';detail.querySelector('[data-cb-detail-meta]').textContent=[work.no,work.circle].filter(Boolean).join(' · ');const price=detail.querySelector('[data-cb-detail-price]');price.textContent=work.price||'';price.hidden=!work.price;const tag=detail.querySelector('[data-cb-detail-tag]');tag.textContent=work.tag||'';tag.hidden=!work.tag;detail.querySelector('[data-cb-detail-note]').textContent=work.note||'暂无说明';detail.hidden=false};
  const closeDetail=()=>{if(detail)detail.hidden=true};
  listen(book,'click',e=>{const trigger=e.target.closest?.('[data-catalogue-product-detail]');if(trigger){e.preventDefault();e.stopImmediatePropagation();openDetail(trigger.dataset.catalogueProductDetail);return}if(root.classList.contains('is-editing'))return;const work=e.target.closest?.('[data-catalogue-product]');if(!work)return;e.preventDefault();e.stopImmediatePropagation();openDetail(work.dataset.catalogueProduct)},true);
  listen(detail,'click',e=>{if(e.target===detail||e.target.closest?.('[data-cb-detail-close]')){e.preventDefault();closeDetail()}});
  listen(root,'keydown',e=>{if(e.key==='Escape'&&detail&&!detail.hidden){e.preventDefault();e.stopPropagation();closeDetail()}});
  root.tabIndex=0;
  listen(root,'keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(at+(single()?1:2))}if(e.key==='ArrowLeft'){e.preventDefault();go(at-(single()?1:2))}});
  book._oeCatalogueGoKind=(kind)=>{
    const target=kind==='cover'?0:starts[kind];
    if(target==null)return false;
    go(target);
    return true;
  };
  let resizeObserver=null;
  if(typeof ResizeObserver==='function'){let wasSingle=single();resizeObserver=new ResizeObserver(()=>{if(single()!==wasSingle&&!busy){wasSingle=single();render()}});resizeObserver.observe(root)}
  render();
  // Generic pagination: measure list pages and push whatever overflows to continuation pages.
  try{
    window.__oeCatalogueReplay=()=>{
      busy=false;selectedPage=0;render();
      try{root.scrollIntoView({block:'start'})}catch(error){console.warn('[OnlyEvent]',error)}
      after(()=>{if(!busy)go(1)},260);
    };
  }catch(error){console.warn('[OnlyEvent]',error)}
  const replay=window.__oeCatalogueReplay;
  return ()=>{
    controller.abort();
    for(const id of timers)clearTimeout(id);timers.clear();
    resizeObserver?.disconnect();
    if(document.__oeBookOpen===openHandler){try{delete document.__oeBookOpen}catch(error){console.warn('[OnlyEvent]',error)}}
    if(window.__oeCatalogueReplay===replay){try{delete window.__oeCatalogueReplay}catch(error){console.warn('[OnlyEvent]',error)}}
  };
}

export const catalogueBookStyle=`
.cb-cuts{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);grid-template-rows:none}
.cb-works{grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);grid-template-rows:none}
.cb-jump{width:64px;height:30px;padding:0 6px;text-align:center;font:800 12px/1 inherit;color:inherit;background:#fff8;border:1px solid currentColor;border-radius:8px}
.cb-jump::-webkit-outer-spin-button,.cb-jump::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
.cb-buy-empty{display:none;padding:8px 14px;font-size:12px;font-weight:800;border:1px dashed currentColor;border-radius:8px;opacity:.6}
@media(min-width:821px){html.oe-edit .cb-buy-empty{display:inline-block}}
.cb-traffic-copy{margin:0;font-size:13px;line-height:1.8;white-space:pre-line}
.cb-backcover{position:absolute;inset:0;border-radius:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:32px;text-align:center;background:linear-gradient(160deg,#9a3a28,#6e2418);color:#fbf6ea}
.cb-backcover-mark{font-size:26px;opacity:.85}
.cb-backcover b{font-size:clamp(22px,2.4vw,30px);letter-spacing:.02em}
.cb-backcover p{margin:0;font-size:13px;opacity:.9}
.cb-backcover small{font-size:11px;letter-spacing:.22em;opacity:.7}
.cb-stage{container-type:inline-size;position:relative;perspective:2200px;max-width:1100px;margin:0 auto}
.cb-book{position:relative;display:grid;grid-template-columns:1fr 1fr;min-height:max(420px,calc(100cqw / 1.42));touch-action:pan-y;user-select:none}
.cb-book.is-single{grid-template-columns:1fr;aspect-ratio:auto;min-height:560px;max-width:520px;margin:0 auto}
.cb-turn-zone{display:none}
@media(max-width:759px){.cb-turn-zone{display:block;position:absolute;top:0;bottom:0;width:22%;z-index:8;background:transparent}.cb-turn-zone.left{left:0}.cb-turn-zone.right{right:0}.cb-book.is-cover .cb-turn-zone{display:none}}
.cb-page{position:relative;overflow:visible;padding:clamp(16px,3vw,34px) clamp(16px,3vw,34px) clamp(40px,5vw,54px);display:flex;flex-direction:column;gap:14px;min-width:0}
.cb-page.left{border-radius:14px 0 0 14px}.cb-page.right{border-radius:0 14px 14px 0}.cb-page.solo{border-radius:14px}
.cb-folio{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:900;letter-spacing:.1em}
.cb-leaf{position:absolute;top:0;bottom:0;width:50%;transform-style:preserve-3d;transition:transform .6s cubic-bezier(.3,.7,.2,1);z-index:5;pointer-events:none}
.cb-leaf.right{left:50%;transform-origin:left center}.cb-leaf.left{left:0;transform-origin:right center}
.cb-leaf.solo{left:0;width:100%;transform-origin:left center}
.cb-leaf.right.turning{transform:rotateY(-180deg)}.cb-leaf.left.turning{transform:rotateY(180deg)}
.cb-leaf.solo.forward.turning{transform:rotateY(-180deg)}.cb-leaf.solo.back.turning{transform:rotateY(180deg)}
.cb-leaf-face{position:absolute;inset:0;backface-visibility:hidden;display:grid}
.cb-leaf-face.back{transform:rotateY(180deg)}
.cb-leaf-face>.cb-page{border-radius:inherit;height:100%}
.cb-controls{display:flex;align-items:center;justify-content:center;gap:14px;margin-top:18px}
.cb-controls button{width:42px;height:42px;border-radius:50%;cursor:pointer;font-size:24px;line-height:1}
.cb-controls span{min-width:110px;text-align:center;font-weight:900;font-size:13px;letter-spacing:.08em}
@media(max-width:760px){.is-editing .cb-controls{display:none}}
.cb-page-head{display:flex;flex-direction:column;gap:2px}
.cb-page-head small{font-size:10px;font-weight:900;letter-spacing:.2em}
.cb-page-head b{font-size:clamp(18px,2.2vw,26px);font-weight:1000}
.cb-cover{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(18px,3vw,36px);background-size:cover;background-position:center}
.cb-cover h1{margin:6px 0;font-size:clamp(30px,4.6vw,62px);line-height:1;font-weight:1000}
.cb-cover p{margin:0;font-weight:800}
@media(min-aspect-ratio:3/5){.cb-book.is-single .cb-cover{padding-bottom:76px}}
.cb-cuts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:10px;flex:1;min-height:0}
.cb-cut{position:relative;display:flex;flex-direction:column;gap:4px;min-width:0;min-height:0;padding:8px}
.cb-cut-art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cb-cut-art img,.cb-work-art img{width:100%;height:100%;object-fit:cover}
.cb-cut b,.cb-work b{font-size:13px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb-cut small,.cb-work small{font-size:11px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb-space{position:absolute;top:0;left:0;padding:3px 8px;font-size:11px;font-weight:1000;z-index:1}
.cb-works{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:10px;flex:1;min-height:0}
.cb-work{display:flex;flex-direction:column;gap:3px;min-width:0;min-height:0}
.cb-work-art{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cb-map{flex:1;min-height:0;border:0;padding:0;background:none;cursor:zoom-in;display:flex}
.cb-map img{width:100%;height:100%;object-fit:cover}
.cb-news{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.cb-news-item{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;align-items:center;gap:10px;padding:12px 14px;text-decoration:none;color:inherit;font-size:14px}
.cb-news-item b{min-width:0;overflow-wrap:anywhere}.cb-news-item time{font-size:12px;opacity:.7}
.cb-tickets{display:grid;gap:14px}
.cb-ticket{display:grid;grid-template-columns:minmax(0,1fr) auto;min-width:0}
.cb-ticket-art{width:68px;height:68px;margin:0 auto 4px;padding:0;border:0;border-radius:4px;display:block;overflow:hidden}
.cb-ticket-art img{display:block;width:100%;height:100%;object-fit:cover;border-radius:4px}
.cb-ticket-main{display:flex;flex-direction:column;gap:3px;padding:12px 16px;min-width:0}
.cb-ticket-main small{font-size:10px;font-weight:900;letter-spacing:.12em}.cb-ticket-main b{font-size:20px}.cb-ticket-main p,.cb-ticket-main em{margin:0;font-size:12px;font-style:normal;line-height:1.5}
.cb-ticket-stub{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;padding:10px 16px;min-width:88px;color:#201a14}
.cb-ticket-stub.has-art{position:relative;justify-content:flex-end}
.cb-ticket-stub.has-art .cb-ticket-art{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);margin:0}
.cb-ticket-stub span{font-size:11px;font-weight:900}.cb-ticket-stub strong{font-size:22px}
.cb-buy{align-self:flex-end;padding:10px 18px;font-weight:900;text-decoration:none;margin-top:auto}

.cb-map-empty{flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:160px;opacity:.7;cursor:default}
.cb-socials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cb-social{display:flex;flex-direction:column;gap:6px;padding:10px;min-width:0}
.cb-social-art{aspect-ratio:1;display:flex;align-items:center;justify-content:center;overflow:hidden}.cb-social-art img{width:100%;height:100%;object-fit:cover}.cb-social-art em{font-style:normal;font-weight:1000;font-size:22px}
.cb-social b{font-size:14px}.cb-social p{margin:0;font-size:12px;line-height:1.5}.cb-social a{font-size:12px;font-weight:900}
.cb-thanks{display:flex;flex-wrap:wrap;gap:12px}
.cb-sponsor{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:8px 14px;text-decoration:none;color:inherit}.cb-sponsor img{max-height:30px;width:auto}.cb-sponsor small{opacity:.7;font-size:11px}
.cb-contents{list-style:none;margin:0;padding:0;display:grid;gap:10px}
@media(max-width:760px){.cb-contents{gap:2px}.cb-contents button{padding:4px 0}.cb-contents b{font-size:15px}.cb-contents span{font-size:10px}.cb-contents i{font-size:12px}}
.cb-contents button{width:100%;display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:12px;border:0;background:none;padding:10px 0;cursor:pointer;font:inherit;color:inherit;text-align:left}
.cb-contents span{font-size:11px;font-weight:900;letter-spacing:.1em}.cb-contents b{font-size:18px}
.cb-bubble{display:flex;gap:12px;align-items:flex-start}
.cb-bubble p{margin:0;padding:14px 16px;border-radius:18px;position:relative;line-height:1.7;font-size:14px}
.cb-avatar{flex:0 0 46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:22px}
.cb-rules{display:grid;gap:10px}.cb-rules p{margin:4px 0 0;font-size:12px;line-height:1.6;white-space:pre-line}
@media(max-width:760px){.cb-socials{grid-template-columns:1fr 1fr}.cb-cuts{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr))}.cb-works{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.cb-leaf{transition:none}}










/* Product detail modal for 04 catalogue works. */
.cb-work{position:relative;cursor:pointer}
.cb-detail{position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:20px;background:#1b1240cc}
.cb-detail[hidden]{display:none}
.cb-detail-card{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);width:min(760px,92vw);max-height:84vh;overflow:auto;background:var(--cc-cream);color:var(--cc-ink);border:3px solid var(--cc-ink);border-radius:18px;box-shadow:0 24px 70px #0008}
.cb-detail-media{background:#efe4cd;min-height:220px;display:grid;place-items:center;overflow:hidden}
.cb-detail-media img{width:100%;height:100%;object-fit:cover}
.cb-detail-media em{font-style:normal;font-size:40px;font-weight:1000;color:var(--cc-pink);transform:rotate(-8deg)}
.cb-detail-body{padding:28px;display:flex;flex-direction:column;gap:8px;align-content:start}
.cb-detail-kicker{font-size:10px;letter-spacing:.2em;font-weight:900;color:var(--cc-pink)}
.cb-detail-body h3{margin:0;font-size:clamp(22px,2.4vw,30px);line-height:1.15}
.cb-detail-meta,.cb-detail-tag,.cb-detail-note{margin:0;font-size:13px;line-height:1.7}
.cb-detail-meta{font-weight:900;color:#2f5d62}
.cb-detail-tag{font-weight:800;color:#8a5a3a}
.cb-detail-note{white-space:pre-line}
.cb-detail-close{position:absolute;top:10px;right:12px;z-index:2;width:32px;height:32px;border:0;border-radius:50%;background:#fff;color:var(--cc-ink);font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px #0002}
@media(max-width:760px){.cb-detail-card{grid-template-columns:1fr}.cb-detail-media{min-height:180px;max-height:36vh}.cb-detail-body{padding:20px}}

.cb-ticket-art[data-product-lightbox],.cb-social-art[data-product-lightbox],.cb-sponsor img[data-product-lightbox]{cursor:zoom-in}

.cb-work-meta{font-size:11px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cb-work-price{font-size:12px;font-weight:900;color:#2f5d62;white-space:nowrap}
.cb-detail-price{margin:0;font-size:15px;font-weight:900;color:#2f5d62}

.cb-sponsor-logo{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;flex:0 0 30px;overflow:hidden;color:var(--cc-cyan);font-weight:900}
.cb-sponsor-logo img{width:100%;height:100%;object-fit:contain}
`;
