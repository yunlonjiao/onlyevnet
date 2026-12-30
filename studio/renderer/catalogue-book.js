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
    rules:(state?.guide?.items||[]).filter(g=>g.preset!=='traffic').slice(0,6).map(g=>({label:String(g.label||''),title:String(g.title||''),text:String(g.text||'').split('\n').filter(Boolean).slice(0,4).join('\n')})),
    traffic:(state?.guide?.items||[]).filter(g=>g.preset==='traffic').map(g=>({title:String(g.title||'交通到达'),text:String(g.text||'')}))[0]||null,
    transitImage:String(state?.venueMap?.transitImage||''),
    memo:String(state?.bookMemo||''),
    status:({upcoming:'活动未开始',live:'活动进行中',ended:'活动已结束'})[status]||'',
    navUrl:/^https?:\/\//i.test(String(state?.navigationUrl||'').trim())?String(state.navigationUrl).trim():'',
    maps,
    circles:booths.map(b=>({no:String(b.no||''),name:String(b.name||''),type:String(b.type||''),intro:String(b.intro||''),cut:String(b.logo||b.products?.find(p=>p.image)?.image||''),boothIndex:b.boothIndex})),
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
    if(data.tickets.length){starts.tickets=pages.length;const groups=chunk(data.tickets,2);groups.forEach((group,gi)=>pages.push({kind:'tickets',html:head('ADMISSION','入场票')+'<div class="cb-tickets">'+group.map((t,k)=>'<article class="cb-ticket"'+attr('tickets',t.i)+'><div class="cb-ticket-main"><small>ADMISSION TICKET · 入场券</small>'+fld('tickets.'+t.i+'.name',t.name,'b')+(t.gift||data.editable?fld('tickets.'+t.i+'.gift',t.gift,'p'):'')+(t.note||data.editable?fld('tickets.'+t.i+'.note',t.note,'em'):'')+'</div><div class="cb-ticket-stub'+(t.image?' has-art':'')+'"><div class="cb-ticket-stub-top"><span>No.'+String(gi*2+k+1).padStart(2,'0')+'</span><small>ADMIT ONE</small></div>'+(t.image?'<div class="cb-ticket-art" data-oe-image="tickets.'+t.i+'.image" data-product-lightbox="'+esc(t.image)+'"><img src="'+esc(t.image)+'" alt="'+esc(t.name||'票务图片')+'" loading="lazy"></div>':'<div class="cb-ticket-seal" aria-hidden="true"><span>✦</span><b>ADMIT ONE</b><small>凭票入场</small></div>')+fld('tickets.'+t.i+'.price',t.price,'strong')+'</div></article>').join('')+'</div>'+(gi===groups.length-1?(data.ended?'':data.ticketHref?'<a class="cb-buy ticket-purchase-link" href="'+esc(data.ticketHref)+'" target="_blank" rel="noopener">'+esc(data.ticketLabel)+' ↗</a>':(data.editable?'<button type="button" class="cb-buy cb-buy-empty" data-ticket-settings>设置购票链接 ↗</button>':'')):'')}))}
    starts.venue=pages.length;
    if(data.maps.length)data.maps.forEach((m,i)=>pages.push({kind:'map',html:head('VENUE MAP','会场配置图'+(data.maps.length>1?' '+(i+1)+' / '+data.maps.length:''))+'<button type="button" class="cb-map" data-product-lightbox="'+esc(m.image)+'"><img src="'+esc(m.image)+'" alt="'+esc(m.title||'会场配置图')+'"></button>'+(m.title?'<p class="cb-map-title">'+esc(m.title)+'</p>':'')}));
    else pages.push({kind:'map',html:head('VENUE MAP','会场配置图')+'<div class="cb-map cb-map-empty"><b>场地图</b><span>主办方暂未上传场地图</span></div>'});
      if(data.circles.length){starts.circles=pages.length;chunk(data.circles,9).forEach(group=>pages.push({kind:'circles',html:head('CIRCLE LIST','参展社团')+'<div class="cb-cuts">'+group.map(c=>'<div class="cb-cut" data-catalogue-booth="'+c.boothIndex+'"><span class="cb-space">'+esc(c.no||'—')+'</span><span class="cb-cut-art">'+(c.cut?'<img src="'+esc(c.cut)+'" alt="'+esc(c.name)+'" loading="lazy">':'<em>'+esc((c.name||'?').slice(0,2))+'</em>')+'</span><b>'+esc(c.name)+'</b><small>'+esc(c.type)+'</small>'+(c.intro?'<p class="cb-cut-intro">'+esc(c.intro)+'</p>':'')+'</div>').join('')+'</div>'}))}
    if(data.works.length){starts.works=pages.length;chunk(data.works,16).forEach(group=>pages.push({kind:'works',html:head('NEW WORKS','新刊与制品')+'<div class="cb-works">'+group.map(w=>'<div class="cb-work" data-catalogue-product="'+w.boothIndex+':'+w.productIndex+'"><span class="cb-work-art">'+(w.image?'<img src="'+esc(w.image)+'" alt="'+esc(w.name)+'" loading="lazy">':'<em>NEW</em>')+'</span><b>'+esc(w.name)+'</b>'+(w.tag?'<em class="cb-work-tag">'+esc(w.tag)+'</em>':'')+(w.no||w.circle?'<small class="cb-work-meta">'+esc([w.no,w.circle].filter(Boolean).join(' · '))+'</small>':'')+(w.note?'<p class="cb-work-note">'+esc(w.note)+'</p>':'')+(w.price?'<span class="cb-work-price">'+esc(w.price)+'</span>':'')+'</div>').join('')+'</div>'}))}
    if(data.traffic){starts.traffic=pages.length;pages.push({kind:'traffic',html:head('ACCESS','交通到达')+(data.transitImage?'<button type="button" class="cb-map cb-transit" data-product-lightbox="'+esc(data.transitImage)+'"><img src="'+esc(data.transitImage)+'" alt="交通路线图"></button>':'<div class="cb-transit-empty"><b>交通路线图</b><span>主办方暂未上传路线图</span></div>')+'<p class="cb-traffic-copy">'+esc(data.traffic.text)+'</p>'+(data.navUrl?'<a class="cb-buy cb-nav" href="'+esc(data.navUrl)+'" target="_blank" rel="noopener">导航到场馆 ↗</a>':'')})}
    if(data.rules.length){starts.rules=pages.length;chunk(data.rules,2).forEach((group,gi)=>pages.push({kind:'rules',html:head('RULES','入场与须知')+'<div class="cb-rules cb-rules-full">'+group.map((r,i)=>'<article><small class="cb-rule-label">'+esc(r.label)+'</small><b>'+String(gi*2+i+1).padStart(2,'0')+' '+esc(r.title)+'</b><p>'+esc(r.text)+'</p></article>').join('')+'</div>'}))}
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

export {catalogueBookStyle} from './runtime-style/generated/cascade-defaults.js';
