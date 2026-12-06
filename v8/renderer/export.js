import {spotlightItems,mountProductSpotlight} from '/v8/renderer/product-spotlight.js';
import {streetGroups,mountStreetCard,mountStreetLegend,mountProductTiles,mountStreetBanners} from '/v8/renderer/street-spotlight.js';
import {mountHeroCarousel,heroCarouselItems} from '/v8/renderer/hero-carousel.js';
import {bindMapCarousels} from '/v8/renderer/map-carousel.js';
import {catalogueBookData,mountCatalogueBook} from '/v8/renderer/catalogue-book.js';
export function createStandaloneExporter({getState,previewStyle,runtimeExtraStyle='',escapeHtml:esc}){
  return function buildStandaloneHtml(){
    const state=getState(),clone=document.body.cloneNode(true);
    clone.querySelector('#giftLightbox')?.remove();
    // single-page templates (05/06) must not ship their hidden page views
    const oeTpl=document.documentElement.dataset.oeTemplate||'';
    if(oeTpl.startsWith('05')||oeTpl.startsWith('06')){clone.querySelectorAll('.oe-page-view,.mobile-dock,.ls-pills').forEach(n=>n.remove())}
    clone.querySelectorAll('.custom-page-empty,.guide-access-media-empty,.optional-page-image.empty,.social-image.empty,.sponsor-logo.empty').forEach(el=>el.remove());
    clone.querySelectorAll('.guest-image.empty,.directory-product-image.empty').forEach(el=>{el.textContent='';el.removeAttribute('data-oe-image');el.setAttribute('aria-hidden','true')});
    clone.querySelectorAll('.activity-feature-media-empty').forEach(el=>{el.closest('.activity-feature')?.classList.add('no-media');el.remove()});
    clone.querySelectorAll('[data-featured-empty="1"]').forEach(el=>el.remove());
    const featuredGrid=clone.querySelector('#participation .featured-activity-grid');
    if(featuredGrid&&!featuredGrid.children.length)featuredGrid.closest('section')?.setAttribute('hidden','');
    clone.querySelectorAll('.ticket-purchase-link[href="#"],.guide-venue-nav-empty').forEach(el=>el.remove());
    clone.querySelectorAll('[data-oe-field]').forEach(el=>{el.removeAttribute('data-oe-field');el.removeAttribute('contenteditable');el.removeAttribute('spellcheck')});
    clone.querySelectorAll('[data-oe-item]').forEach(el=>{el.removeAttribute('data-oe-item');el.removeAttribute('data-oe-index')});
    clone.querySelectorAll('[data-oe-image]').forEach(el=>el.removeAttribute('data-oe-image'));
    clone.querySelectorAll('[data-map-bound]').forEach(el=>el.removeAttribute('data-map-bound'));
    // Developer comments (version notes, design references) never ship to visitors.
    const comments=document.createTreeWalker(clone,NodeFilter.SHOW_COMMENT),stale=[];
    while(comments.nextNode())stale.push(comments.currentNode);
    stale.forEach(node=>node.remove());
    clone.querySelectorAll('[data-oe-custom-page],[data-oe-custom-index],[data-oe-custom-page-settings],[data-custom-page-root]').forEach(el=>{el.removeAttribute('data-oe-custom-page');el.removeAttribute('data-oe-custom-index');el.removeAttribute('data-oe-custom-page-settings');el.removeAttribute('data-custom-page-root')});
    clone.querySelectorAll('[data-favorite-booth]').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');el.textContent='♡ 收藏社团'});
    clone.querySelectorAll('[data-wishlist-product]').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');el.textContent='☆ 心愿'});
    clone.querySelectorAll('[data-wishlist-count]').forEach(el=>el.textContent='0');
    clone.querySelectorAll('img').forEach(img=>{
      if(!img.hasAttribute('loading'))img.setAttribute('loading','lazy');
      if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async');
      if(!img.hasAttribute('onerror'))img.setAttribute('onerror',"this.hidden=true;var p=this.parentElement;if(p)p.classList.add('image-failed')");
    });
    const lifecycleStatus=()=>{
      if(state.eventStatusMode==='manual')return ['upcoming','live','ended'].includes(state.eventStatus)?state.eventStatus:'upcoming';
      const now=Date.now(),start=Date.parse(state.eventStartDateTime||''),end=Date.parse(state.eventEndDateTime||'');
      if(Number.isFinite(end)&&now>end)return 'ended';
      if(Number.isFinite(start)&&now>=start&&(!Number.isFinite(end)||now<=end))return 'live';
      return 'upcoming';
    };
    const eventStatus=lifecycleStatus();
    if(eventStatus==='ended')clone.querySelectorAll('.ticket-purchase-link,.nav>.wrap>.btn').forEach(el=>el.remove());
    const directory=clone.querySelector('#booths .booth-directory-rich');if(directory){directory.dataset.directoryView='booths';directory.dataset.directoryPage='1';directory.dataset.directorySaved='0';directory.querySelectorAll('[data-directory-view-btn]').forEach(x=>x.classList.toggle('active',x.dataset.directoryViewBtn==='booths'));directory.querySelector('[data-directory-saved]')?.classList.remove('active');directory.querySelectorAll('[data-directory-card]').forEach(x=>x.hidden=false);}

    const stateJson=JSON.stringify(state).replace(/</g,'\\u003c');
    const runtime=`(()=>{
      const $=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)],S=${stateJson};
      const mods=S.modules||{},standalone=["booths","activities","guests","guide",...(S.customPages||[]).map(p=>"custom-"+p.id)],fixed=new Set(["tickets","map"]);
      const heroSrc=(matchMedia("(max-width:560px)").matches?(S.mobileHeroImage||S.heroImage):(S.heroImage||S.mobileHeroImage))||"";
      (${bindMapCarousels.toString()})(document);
      const catalogue=$('[data-oe-mount="catalogue-book"]');
      if(catalogue&&S.presentationProfile?.catalogueBook!==false)(${mountCatalogueBook.toString()})(catalogue,(${catalogueBookData.toString()})(S),{storageKey:'oe-catalogue:'+String(S.projectId||S.eventName||'event')});
      const spotlight=$('[data-oe-mount="product-spotlight"]');
      if(spotlight&&S.presentationProfile?.productSpotlight!==false)(${mountProductSpotlight.toString()})(spotlight,(${spotlightItems.toString()})(S),{autoplay:true,storageKey:'oe-spotlight:'+String(S.projectId||S.eventName||'event')});      const escV=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const heroCar=$('[data-oe-mount="hero-carousel"]');
      if(heroCar)(${mountHeroCarousel.toString()})(heroCar,S,{autoplay:true,esc:escV,items:(${heroCarouselItems.toString()})(S)});
      const streetGroups=(${streetGroups.toString()});
      const stCard=$('[data-oe-mount="street-card"]');
      if(stCard)(${mountStreetCard.toString()})(stCard,S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});
      const stBanners=$('[data-oe-mount="street-banners"]');
      if(stBanners)(${mountStreetBanners.toString()})(stBanners,S,{esc:escV});
      const stLegend=$('[data-oe-mount="street-legend"]');
      if(stLegend)(${mountStreetLegend.toString()})(stLegend,S,{esc:escV});
      const stTiles=$('[data-oe-mount="product-tiles"]');
      const mountTiles=()=>{if(stTiles)(${mountProductTiles.toString()})(stTiles,(${spotlightItems.toString()})(S),{esc:escV,count:6,storageKey:'oe-tiles:'+String(S.projectId||S.eventName||'event')});};
      mountTiles();
      const stAgain=$('[data-spotlight-shuffle]');
      if(stAgain)stAgain.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();(${mountStreetCard.toString()})(stCard||document.createElement('div'),S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});mountTiles();});
      if(heroSrc){const probe=new Image(),kv=$(".kv");probe.onload=()=>kv?.classList.remove("image-failed");probe.onerror=()=>kv?.classList.add("image-failed");probe.src=heroSrc;}
      const homeSections=[["tickets","tickets"],["map-home","map"],["participation","activities"],["schedule-home","activities"],["community","community"],["sponsors","sponsors"]];
      const hasContent=k=>k==="booths"?(S.booths||[]).length>0:k==="activities"?(S.participation||[]).length>0||(S.schedule||[]).length>0:k==="guests"?(S.guests||[]).length>0:k==="guide"?(S.guide?.items||[]).length>0:k==="community"?(S.socialLinks||[]).some(x=>String(x?.label||"").trim()||String(x?.note||"").trim()||String(x?.url||"").trim()||String(x?.image||"").trim()):k==="ribbon"?(S.ribbonItems||[]).some(x=>String(x?.text||"").trim()):k==="sponsors"?(S.sponsors||[]).some(x=>String(x?.name||"").trim()||String(x?.logo||"").trim()||String(x?.url||"").trim()):true;
      const on=k=>String(k).startsWith("custom-")?standalone.includes(k):fixed.has(k)?true:mods[k]!==false&&hasContent(k);
      const wishKey=()=>("oe-wishlist:"+String(S.eventName||"event").toLowerCase().replace(/\s+/g,"-"));
      const readWish=()=>{try{const x=JSON.parse(localStorage.getItem(wishKey())||"{}"),validBooths=new Set((S.booths||[]).map(b=>b.id)),validProducts=new Set((S.booths||[]).flatMap(b=>(b.products||[]).map(p=>p.id))),clean={booths:(Array.isArray(x.booths)?x.booths:[]).filter(id=>validBooths.has(id)),products:(Array.isArray(x.products)?x.products:[]).filter(id=>validProducts.has(id))};if(JSON.stringify(clean)!==JSON.stringify({booths:Array.isArray(x.booths)?x.booths:[],products:Array.isArray(x.products)?x.products:[]}))localStorage.setItem(wishKey(),JSON.stringify(clean));return clean}catch{return{booths:[],products:[]}}};
      const writeWish=x=>localStorage.setItem(wishKey(),JSON.stringify(x));
      function paintWish(){const x=readWish(),bs=new Set(x.booths),ps=new Set(x.products);qa("[data-favorite-booth]").forEach(b=>{const on=bs.has(b.dataset.favoriteBooth);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"♥ 已收藏":"♡ 收藏社团"});qa("[data-wishlist-product]").forEach(b=>{const on=ps.has(b.dataset.wishlistProduct);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"★ 已加入":"☆ 心愿"});qa("[data-wishlist-count]").forEach(el=>el.textContent=String(new Set([...x.booths,...x.products]).size))}
      function toggleWish(kind,id){const x=readWish(),key=kind==="booth"?"booths":"products",set=new Set(x[key]);set.has(id)?set.delete(id):set.add(id);x[key]=[...set];writeWish(x);paintWish();applyDirectory()}
      function applyActivityFilters(){
        const root=$("#activities");if(!root)return;
        const activeDay=root.querySelector(".activity-day-tabs [data-activity-day].active")?.dataset.activityDay||"";
        qa("#activities [data-activity-day]:not(.activity-day-tabs [data-activity-day])").forEach(row=>{row.hidden=!!activeDay&&row.dataset.activityDay!==activeDay});
      }
      function setActivityView(view){
        const root=$("#activities");if(!root)return;
        const next=view==="programs"?"programs":"timeline";
        qa("#activities [data-activity-view]").forEach(btn=>btn.classList.toggle("active",btn.dataset.activityView===next));
        qa("#activities [data-activity-panel]").forEach(panel=>panel.hidden=panel.dataset.activityPanel!==next);
      }
      function resetActivityFilters(){
        qa("#activities .activity-day-tabs [data-activity-day]").forEach((x,i)=>x.classList.toggle("active",i===0));
        applyActivityFilters();
      }
      function normalizeDirectorySearch(value){return String(value??"").normalize("NFKC").toLocaleLowerCase().replace(/\s+/g," ").trim()}
      function applyDirectory(){
        const box=$("#booths .booth-directory-rich");if(!box)return;
        const view=box.dataset.directoryView==="products"?"products":"booths";
        const input=box.querySelector("[data-directory-search]");
        const q=normalizeDirectorySearch(input?.value||"");
        const savedOnly=box.dataset.directorySaved==="1",wish=readWish(),bs=new Set(wish.booths),ps=new Set(wish.products),perPage=view==="booths"?16:20;
        const boothFilter=view==="products"?(box.dataset.directoryBoothFilter||""):"";
        if(view==="products")box.dataset.productQuery=input?.value||"";else box.dataset.boothQuery=input?.value||"";
        box.querySelectorAll("[data-directory-grid]").forEach(g=>g.hidden=g.dataset.directoryGrid!==view);
        box.querySelectorAll("[data-directory-view-btn]").forEach(x=>{const on=x.dataset.directoryViewBtn===view;x.classList.toggle("active",on);x.setAttribute("aria-selected",String(on))});
        const cards=[...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
        const matches=cards.filter(card=>{
          if(boothFilter&&card.dataset.boothId!==boothFilter)return false;
          if(q&&!String(card.dataset.search||"").includes(q))return false;
          if(!savedOnly)return true;
          return view==="booths"?bs.has(card.dataset.boothId):ps.has(card.dataset.productId);
        });
        const pages=Math.max(1,Math.ceil(matches.length/perPage));
        const page=Math.max(1,Math.min(pages,Number(box.dataset.directoryPage)||1));
        box.dataset.directoryPage=String(page);
        cards.forEach(c=>c.hidden=true);
        matches.slice((page-1)*perPage,page*perPage).forEach(c=>c.hidden=false);
        const pager=box.querySelector(".directory-pagination");
        if(pager)pager.innerHTML=matches.length>perPage?'<button type="button" data-directory-page="'+Math.max(1,page-1)+'" '+(page===1?"disabled":"")+'>←</button><span>'+page+' / '+pages+'</span><button type="button" data-directory-page="'+Math.min(pages,page+1)+'" '+(page===pages?"disabled":"")+'>→</button>':"";
        const empty=box.querySelector(".booth-no-result");if(empty)empty.hidden=matches.length>0||(!q&&!savedOnly&&!boothFilter);
        const context=box.querySelector("[data-directory-context]");if(context){context.hidden=!boothFilter;const label=context.querySelector("span");if(label)label.textContent=boothFilter?(box.dataset.directoryBoothLabel||"当前摊位")+" · 制品":""}
        const clear=box.querySelector("[data-directory-search-clear]");if(clear)clear.hidden=!(input?.value||"");
        const savedBtn=box.querySelector("[data-directory-saved]"),count=box.querySelector("[data-wishlist-count]");
        if(savedBtn)savedBtn.firstChild.nodeValue=view==="booths"?"收藏社团 ":"心愿制品 ";
        if(count)count.textContent=String(view==="booths"?wish.booths.length:wish.products.length);
      }
      function focusPoint(id){const pin=document.querySelector('.map-pin[data-point-id="'+CSS.escape(id)+'"]');if(!pin)return;qa(".map-pin.focused").forEach(x=>x.classList.remove("focused"));pin.classList.add("focused");paintMapPop($("#mapPop"),pin);setTimeout(()=>pin.classList.remove("focused"),1800)}


      function show(page){
        if(page!=="home"&&!standalone.includes(page))page="home";
        if(page!=="home"&&!on(page))page="home";
        [$(".hero"),$(".quick"),...qa(".oe-home-only")].filter(Boolean).forEach(el=>el.classList.toggle("oe-page-hidden",page!=="home"));
        $(".ribbon")?.classList.toggle("oe-page-hidden",page!=="home"||!on("ribbon"));
        homeSections.forEach(([id,key])=>$("#"+id)?.classList.toggle("oe-page-hidden",page!=="home"||!on(key)));
        standalone.forEach(id=>$("#"+id)?.classList.toggle("oe-page-hidden",page!==id||!on(id)));
        $(".footer")?.classList.remove("oe-page-hidden");
      }

      function goHomeSection(id){
        show("home");
        requestAnimationFrame(()=>$("#"+id)?.scrollIntoView({behavior:"smooth",block:"start"}));
      }

      document.addEventListener("change",e=>{if(e.target.closest("[data-activity-area-filter]"))applyActivityFilters()});
      document.addEventListener("input",e=>{const d=e.target.closest("[data-directory-search]");if(d){const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryPage="1";applyDirectory()}return}const booth=e.target.closest("[data-booth-search]");if(booth){const q=booth.value.trim().toLowerCase(),savedOnly=$('[data-booth-filter="saved"]')?.classList.contains("active"),fav=readWish(),bs=new Set(fav.booths),ps=new Set(fav.products);let shown=0;qa(".booth-rich").forEach(card=>{const matches=!q||String(card.dataset.search||"").includes(q),saved=bs.has(card.dataset.boothId)||[...card.querySelectorAll("[data-product-id]")].some(p=>ps.has(p.dataset.productId)),on=matches&&(!savedOnly||saved);card.hidden=!on;if(on)shown++});const empty=$(".booth-no-result");if(empty)empty.hidden=shown>0}const map=e.target.closest("[data-map-search-input]");if(map){const q=map.value.trim().toLowerCase();qa(".map-search-result").forEach(b=>b.hidden=!!q&&!String(b.dataset.mapSearch||"").includes(q))}});
      paintWish();applyDirectory();setActivityView("timeline");resetActivityFilters();
      const applyPublishSchedule=()=>qa("[data-publish-at]").forEach(el=>{const at=Date.parse(el.dataset.publishAt||"");el.hidden=Number.isFinite(at)&&at>Date.now()});
      applyPublishSchedule();setInterval(applyPublishSchedule,30000);
      const openBoothDetail=card=>{
        const booth=(S.booths||[]).find(b=>String(b.id)===String(card.dataset.boothId));if(!booth)return;
        let dlg=$("#oeBoothDetail");
        if(!dlg){dlg=document.createElement("dialog");dlg.id="oeBoothDetail";dlg.className="oe-booth-detail";dlg.innerHTML='<button type="button" class="oe-booth-detail-close" aria-label="关闭">×</button><div class="oe-booth-detail-body"></div>';document.body.appendChild(dlg);dlg.querySelector(".oe-booth-detail-close").onclick=()=>dlg.close();dlg.addEventListener("click",ev=>{if(ev.target===dlg)dlg.close()});}
        const products=(booth.products||[]).filter(p=>p&&(p.name||p.image));
        const head='<div class="oe-booth-detail-kicker">BOOTH DETAIL</div><div class="oe-booth-detail-head">'+(booth.logo?'<img src="'+escV(booth.logo)+'" alt="'+escV(booth.name||"")+'">':'<span class="oe-booth-detail-logo">'+escV(booth.no||"摊")+'</span>')+'<div><h2>'+escV(booth.name||"未命名摊位")+'</h2><p>'+escV([booth.no,booth.type].filter(Boolean).join(" · "))+'</p></div></div>'+(booth.intro?'<p class="oe-booth-detail-intro">'+escV(booth.intro)+'</p>':'')+'<ol class="oe-booth-detail-products">'+(products.length?products.map(p=>'<li>'+(p.image?'<img src="'+escV(p.image)+'" alt="'+escV(p.name||"")+'">':'<span class="oe-booth-detail-noimg">NEW</span>')+'<div><b>'+escV(p.name||"未命名制品")+'</b><small>'+escV([p.price,p.tag].filter(Boolean).join(" · "))+'</small></div></li>').join(""):'<li><div><b>暂未上传制品</b><small>可以联系摊主了解详情</small></div></li>')+'</ol>';
        dlg.querySelector(".oe-booth-detail-body").innerHTML=head;dlg.showModal();
      };
      document.addEventListener("click",e=>{
        const boothCard=e.target.closest("[data-directory-card][data-kind='booth']");
        if(boothCard&&!e.target.closest("button,a,[data-product-lightbox],[data-oe-field]")){e.preventDefault();openBoothDetail(boothCard);return}
        const activityView=e.target.closest("[data-activity-view]");if(activityView){e.preventDefault();setActivityView(activityView.dataset.activityView);return}
        const activityDay=e.target.closest("#activities .activity-day-tabs [data-activity-day]");if(activityDay){e.preventDefault();qa("#activities .activity-day-tabs [data-activity-day]").forEach(x=>x.classList.toggle("active",x===activityDay));applyActivityFilters();return}
        const v=e.target.closest("[data-directory-view-btn]");if(v){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){const next=v.dataset.directoryViewBtn==="products"?"products":"booths";box.dataset.directoryView=next;box.dataset.directoryPage="1";box.dataset.directorySaved="0";box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";const input=box.querySelector("[data-directory-search]");if(input)input.value=next==="products"?(box.dataset.productQuery||""):(box.dataset.boothQuery||"");box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const viewProducts=e.target.closest("[data-view-booth-products]");if(viewProducts){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryView="products";box.dataset.directoryPage="1";box.dataset.directorySaved="0";box.dataset.directoryBoothFilter=viewProducts.dataset.viewBoothProducts||"";box.dataset.directoryBoothLabel=viewProducts.dataset.boothLabel||"";box.dataset.productQuery="";const input=box.querySelector("[data-directory-search]");if(input)input.value="";box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const clearBooth=e.target.closest("[data-clear-booth-filter]");if(clearBooth){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";box.dataset.directoryPage="1";applyDirectory()}return}
        const resetDir=e.target.closest("[data-directory-reset]");if(resetDir){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directorySaved="0";box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";box.dataset.directoryPage="1";if(box.dataset.directoryView==="products")box.dataset.productQuery="";else box.dataset.boothQuery="";const input=box.querySelector("[data-directory-search]");if(input)input.value="";box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const clearSearch=e.target.closest("[data-directory-search-clear]");if(clearSearch){e.preventDefault();const box=$("#booths .booth-directory-rich"),input=box?.querySelector("[data-directory-search]");if(input){input.value="";box.dataset.directoryPage="1";applyDirectory();input.focus({preventScroll:true})}return}
        const s=e.target.closest("button[data-directory-saved]");if(s){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directorySaved=box.dataset.directorySaved==="1"?"0":"1";box.dataset.directoryPage="1";s.classList.toggle("active",box.dataset.directorySaved==="1");applyDirectory()}return}
        const p=e.target.closest("[data-directory-page]");if(p&&!p.disabled){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryPage=p.dataset.directoryPage;applyDirectory();box.scrollIntoView({behavior:"smooth",block:"start"})}return}
        const mapLocate=e.target.closest("[data-map-locate]");if(mapLocate&&mapLocate.dataset.mapLocate){e.preventDefault();goHomeSection("map-home");requestAnimationFrame(()=>focusPoint(mapLocate.dataset.mapLocate));return}
        const boothFav=e.target.closest("[data-favorite-booth]");if(boothFav){e.preventDefault();toggleWish("booth",boothFav.dataset.favoriteBooth);return}
        const productFav=e.target.closest("[data-wishlist-product]");if(productFav){e.preventDefault();toggleWish("product",productFav.dataset.wishlistProduct);return}
        const filter=e.target.closest("[data-booth-filter]");if(filter){e.preventDefault();qa("[data-booth-filter]").forEach(x=>x.classList.toggle("active",x===filter));$("[data-booth-search]")?.dispatchEvent(new Event("input",{bubbles:true}));return}
        const boothJump=e.target.closest('a[data-booth-id]');if(boothJump){e.preventDefault();show("booths");requestAnimationFrame(()=>$("#booth-"+CSS.escape(boothJump.dataset.boothId))?.scrollIntoView({behavior:"smooth",block:"start"}));return}
        const explore=e.target.closest("[data-explore-link]");
        if(explore){
          e.preventDefault();
          const page=explore.dataset.pageLink||"home",kind=explore.dataset.exploreKind||"page",id=explore.dataset.exploreId||"";
          show(page);
          if(page==="activities"&&kind==="participation")resetActivityFilters();
          if(kind!=="page"&&id)requestAnimationFrame(()=>{
            const selector=kind==="booth"?"#booth-"+CSS.escape(id):kind==="participation"?"#participation-"+CSS.escape(id):kind==="schedule"?"#schedule-"+CSS.escape(id):kind==="guest"?"#guest-"+CSS.escape(id):kind==="guide"?"#guide-"+CSS.escape(id):kind==="customitem"?"#customitem-"+CSS.escape(id):"";
            if(selector)document.querySelector(selector)?.scrollIntoView({behavior:"smooth",block:"start"});
          });
          return;
        }
        const guestJump=e.target.closest('a[data-guest-id]');
        if(guestJump){e.preventDefault();show("guests");requestAnimationFrame(()=>$("#guest-"+CSS.escape(guestJump.dataset.guestId))?.scrollIntoView({behavior:"smooth",block:"start"}));return}
        const rich=e.target.closest("[data-product-lightbox]");
        if(rich){
          e.preventDefault();
          let dlg=$("#oeImagePreview");
          const srcOf=n=>n.dataset.productLightbox||n.querySelector("img")?.currentSrc||n.querySelector("img")?.src;
          const srcs=[...document.querySelectorAll("[data-product-lightbox]")].filter(n=>n.getClientRects().length>0).map(srcOf).filter(Boolean);
          const richSrc=srcOf(rich);
          const list=srcs.length?srcs:[richSrc];
          let idx=Math.max(0,list.indexOf(rich.dataset.productLightbox));
          if(!dlg){dlg=document.createElement("dialog");dlg.id="oeImagePreview";dlg.className="gift-lightbox";dlg.innerHTML='<button type="button" class="gift-lightbox-close" aria-label="关闭">×</button><button type="button" class="gift-lightbox-nav prev" aria-label="上一张">‹</button><button type="button" class="gift-lightbox-nav next" aria-label="下一张">›</button><img alt="图片预览"><span class="gift-lightbox-count"></span>';dlg.style.position="fixed";dlg.style.inset="0";dlg.style.margin="auto";dlg.style.overflow="visible";const SS=(el,css)=>{if(el)el.style.cssText=css};SS(dlg.querySelector(".gift-lightbox-close"),"position:absolute;top:-8px;right:-8px;z-index:3;width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#1b1240;font-size:18px;line-height:1;cursor:pointer");SS(dlg.querySelector(".prev"),"position:absolute;top:50%;left:-58px;transform:translateY(-50%);z-index:3;width:46px;height:46px;border:0;border-radius:50%;background:#ffffffd9;color:#1b1240;font-size:26px;line-height:1;cursor:pointer;display:grid;place-items:center;box-shadow:0 6px 18px #0005");SS(dlg.querySelector(".next"),"position:absolute;top:50%;right:-58px;transform:translateY(-50%);z-index:3;width:46px;height:46px;border:0;border-radius:50%;background:#ffffffd9;color:#1b1240;font-size:26px;line-height:1;cursor:pointer;display:grid;place-items:center;box-shadow:0 6px 18px #0005");SS(dlg.querySelector(".gift-lightbox-count"),"position:absolute;bottom:-34px;left:50%;transform:translateX(-50%);color:#fff;font:800 12px/1 system-ui;letter-spacing:.12em;opacity:.85");document.body.appendChild(dlg);dlg.querySelector(".gift-lightbox-close").onclick=()=>dlg.close();dlg.addEventListener("click",ev=>{if(ev.target===dlg)dlg.close()});dlg.querySelector(".prev").onclick=ev=>{ev.stopPropagation();window.__oeStepLight(-1)};dlg.querySelector(".next").onclick=ev=>{ev.stopPropagation();window.__oeStepLight(1)};dlg.addEventListener("keydown",ev=>{if(ev.key==="ArrowLeft"){ev.preventDefault();window.__oeStepLight(-1)}if(ev.key==="ArrowRight"){ev.preventDefault();window.__oeStepLight(1)}})}
          window.__oeStepLight=d=>{idx=(idx+d+list.length)%list.length;paint()};
          const paint=()=>{dlg.querySelector("img").src=list[idx]||"";const c=dlg.querySelector(".gift-lightbox-count");if(c)c.textContent=(idx+1)+" / "+list.length;dlg.classList.toggle("single",list.length<2)};
          const pageY=window.scrollY;
          paint();dlg.showModal();
          requestAnimationFrame(()=>window.scrollTo(0,pageY));
          setTimeout(()=>window.scrollTo(0,pageY),0);
          return;
        }
        const pin=e.target.closest(".pin");
        if(pin){paintMapPop($("#mapPop"),pin);return}

        const a=e.target.closest('a[href^="#"]');
        if(!a)return;
        e.preventDefault();

        if(a.dataset.activityIndex!==undefined){
          show("activities");
          requestAnimationFrame(()=>document.querySelector('#activities [data-activity-index="'+Number(a.dataset.activityIndex)+'"]')?.scrollIntoView({behavior:"smooth",block:"start"}));
          return;
        }
        if(a.dataset.activityPlanId){
          show("activities");resetActivityFilters();
          requestAnimationFrame(()=>$("#participation-"+CSS.escape(a.dataset.activityPlanId))?.scrollIntoView({behavior:"smooth",block:"start"}));
          return;
        }

        const target=a.dataset.pageLink||a.getAttribute("href").slice(1)||"home";
        if(homeSections.some(([id])=>id===target))goHomeSection(target);
        else if(standalone.includes(target))show(target);
        else show("home");
      });

      const entry=S.entryAnimation||{},loader=$("#loader");
      if(loader){
        if(entry.enabled===false){loader.remove()}
        else{
          const key="oe-memorial-ticket:"+String(S.projectId||S.eventName||"default");
          let no="";
          try{no=localStorage.getItem(key)||""}catch(error){console.warn('[OnlyEvent]',error)}
          if(no.length!==6){
            no=String(Math.floor(Math.random()*1000000)).padStart(6,"0");
            try{localStorage.setItem(key,no)}catch(error){console.warn('[OnlyEvent]',error)}
          }
          const serial=$(".entry-serial");if(serial)serial.textContent=String(entry.ticketPrefix||"NO.")+" "+no;
          loader.classList.remove("hide","entry-playing");
          const play=()=>{
            if(loader.classList.contains("entry-playing"))return;
            void loader.offsetWidth;loader.classList.add("entry-playing");
            setTimeout(()=>{loader.classList.remove("entry-playing");loader.classList.add("hide")},Math.max(1100,Number(entry.duration)||1800)+500);
          };
          $(".gate")?.addEventListener("click",play);
          $(".gate")?.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play()}});
          const skip=$("#skip");if(skip){skip.hidden=entry.showSkip===false;skip.addEventListener("click",e=>{e.stopPropagation();loader.classList.add("hide")})}
        }
      }

      $(".brand")?.addEventListener("click",e=>{e.preventDefault();show("home")});
      const initial=(location.hash||"#home").slice(1);
      if(homeSections.some(([id])=>id===initial))goHomeSection(initial);
      else show(standalone.includes(initial)?initial:"home");
    })();`;

    const entryEnabled=state.entryAnimation?.enabled!==false;
    const extra=runtimeExtraStyle+'.oe-page-hidden{display:none!important}'+(entryEnabled?'.loader{display:grid!important}':'.loader{display:none!important}')+'.special:after{display:none!important}.kv:after{display:none!important}.ticket-top{display:grid;grid-template-columns:minmax(0,1fr) 104px;gap:14px;align-items:start}.ticket-gift-image{width:104px;height:104px;padding:0;border:2px solid var(--ink);border-radius:14px;background:#fff;overflow:hidden;cursor:zoom-in;box-shadow:4px 4px 0 var(--ink)}.ticket-gift-image img{width:100%;height:100%;object-fit:cover;display:block}';
    const seo=state.seo||{};
    const title=String(seo.pageTitle||state.eventName||'OnlyEvent').trim();
    const description=String(seo.metaDescription||state.tagline||'').trim();
    const canonical=String(seo.canonical||'').trim();
    const ogTitle=String(seo.ogTitle||title).trim();
    const ogDescription=String(seo.ogDescription||description).trim();
    const ogImage=String(seo.ogImage||state.heroImage||state.mobileHeroImage||'').trim();
    const meta=[
      '<title>'+esc(title)+'</title>',
      description?'<meta name="description" content="'+esc(description)+'">':'',
      canonical?'<link rel="canonical" href="'+esc(canonical)+'">':'',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="'+esc(ogTitle)+'">',
      ogDescription?'<meta property="og:description" content="'+esc(ogDescription)+'">':'',
      ogImage?'<meta property="og:image" content="'+esc(ogImage)+'">':'',
      canonical?'<meta property="og:url" content="'+esc(canonical)+'">':''
    ].join('');
    return '<!doctype html><html lang="zh-CN" class="event-status-'+eventStatus+'" data-oe-template="'+(state.templateId||'')+'" data-oe-guide-label="'+(document.documentElement.dataset.oeGuideLabel||'')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+meta+'<style>'+(previewStyle+extra).replace(/\/\*[\s\S]*?\*\//g,'')+'</style></head><body class="event-status-'+eventStatus+'">'+clone.innerHTML+'<script>'+runtime+'</script><script>'+"if('serviceWorker' in navigator&&location.protocol==='https:'&&/\\.onlyevent\\.cn$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));"+'</script></body></html>';
  }
}