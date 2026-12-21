import {paintDirectory} from '../renderer/directory-view.js';
import {showBoothDetail} from '../renderer/booth-detail.js';
import {applyReadableType,watchReadableType} from '../renderer/readable-type.js';
import {refreshPublication} from '../renderer/publication.js';
import {applyActivityFilters,setActivityView} from '../renderer/activity-filters.js';
import {resolveLifecycleStatus} from '../renderer/lifecycle.js';
import {spotlightItems,mountProductSpotlight} from '../renderer/product-spotlight.js';
import {streetGroups,mountStreetCard,mountStreetLegend,mountProductTiles,mountStreetBanners} from '../renderer/street-spotlight.js';
import {mountHeroCarousel,heroCarouselItems} from '../renderer/hero-carousel.js';
import {bindMapCarousels} from '../renderer/map-carousel.js';
import {catalogueBookData,mountCatalogueBook} from '../renderer/catalogue-book.js';
import {createImageLightbox} from '../renderer/image-lightbox.js';
import {paintMapPop} from '../renderer/runtime.js';
import {visitorWishlistKey,normalizeVisitorWishlist,visibleDirectoryPage,visitorBoothDetailHtml,visitorDirectorySearch} from '../renderer/visitor-state.js';

// Visitor runtime for exported pages and independent previews. Built by
// cloud/scripts/build-visitor-runtime.mjs; never serialise functions into HTML.
export function mountVisitor(options={}){
  const state=options.document||{};
  const root=options.root||globalThis.document;
  const doc=root?.ownerDocument||root||globalThis.document;
  const eventStatus=options.eventStatus||resolveLifecycleStatus(state);
  const cleanups=[];
  let destroyed=false;
  const listen=(type,fn,opts)=>{doc.addEventListener(type,fn,opts);cleanups.push(()=>doc.removeEventListener(type,fn,opts));};
  const addListener=(target,type,fn,opts)=>{if(!target)return;target.addEventListener(type,fn,opts);cleanups.push(()=>target.removeEventListener(type,fn,opts));};
      const $=s=>doc.querySelector(s),qa=s=>[...doc.querySelectorAll(s)],S=state;
      const visitWishlistKey=visitorWishlistKey;
      const normaliseWish=normalizeVisitorWishlist;
      const visibleDirectory=visibleDirectoryPage;
      const boothDetailHtml=visitorBoothDetailHtml;
      const searchText=visitorDirectorySearch;
      const imageLightbox=(createImageLightbox)({id:'oeImagePreview'});
      cleanups.push(()=>imageLightbox.destroy());
      const mods=S.modules||{},standalone=["booths","activities","guests","guide",...(S.customPages||[]).map(p=>"custom-"+p.id)],fixed=new Set(["tickets","map"]);
      const heroSrc=(matchMedia("(max-width:560px)").matches?(S.mobileHeroImage||S.heroImage):(S.heroImage||S.mobileHeroImage))||"";
      const cleanupMaps=bindMapCarousels(doc);
      if(typeof cleanupMaps==='function')cleanups.push(cleanupMaps);
      const measureType=(applyReadableType);
      const stopReadable=watchReadableType(measureType);
      cleanups.push(()=>stopReadable.dispose?.());
      const catalogue=$('[data-oe-mount="catalogue-book"]');
      if(catalogue&&S.presentationProfile?.catalogueBook!==false){
        const cleanupCatalogue=(mountCatalogueBook)(catalogue,(catalogueBookData)(S,eventStatus),{storageKey:'oe-catalogue:'+String(S.projectId||S.eventName||'event')});
        if(typeof cleanupCatalogue==='function')cleanups.push(cleanupCatalogue);
      }
      const spotlight=$('[data-oe-mount="product-spotlight"]');
      if(spotlight&&S.presentationProfile?.productSpotlight!==false){
        const stopSpotlight=(mountProductSpotlight)(spotlight,(spotlightItems)(S),{autoplay:true,storageKey:'oe-spotlight:'+String(S.projectId||S.eventName||'event')});
        if(typeof stopSpotlight==='function')cleanups.push(stopSpotlight);
      }      const escV=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
      const heroCar=$('[data-oe-mount="hero-carousel"]');
      const stopHero=heroCar?(mountHeroCarousel)(heroCar,S,{autoplay:true,esc:escV,items:(heroCarouselItems)(S)}):null;
      if(typeof stopHero==='function')cleanups.push(stopHero);
      const stCard=$('[data-oe-mount="street-card"]');
      if(stCard)(mountStreetCard)(stCard,S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});
      const stBanners=$('[data-oe-mount="street-banners"]');
      if(stBanners)(mountStreetBanners)(stBanners,S,{esc:escV});
      const stLegend=$('[data-oe-mount="street-legend"]');
      if(stLegend)(mountStreetLegend)(stLegend,S,{esc:escV});
      const stTiles=$('[data-oe-mount="product-tiles"]');
      let stopTiles=null;
      const mountTiles=()=>{stopTiles?.();stopTiles=stTiles?(mountProductTiles)(stTiles,(spotlightItems)(S),{esc:escV,count:6,storageKey:'oe-tiles:'+String(S.projectId||S.eventName||'event')}):null;};
      mountTiles();
      cleanups.push(()=>stopTiles?.());
      const stAgain=$('[data-spotlight-shuffle]');
      if(stAgain)addListener(stAgain,'click',e=>{e.preventDefault();e.stopPropagation();(mountStreetCard)(stCard||doc.createElement('div'),S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});mountTiles();});
      if(heroSrc){const probe=new Image(),kv=$(".kv");probe.onload=()=>kv?.classList.remove("image-failed");probe.onerror=()=>kv?.classList.add("image-failed");probe.src=heroSrc;}
      const homeSections=[["tickets","tickets"],["map-home","map"],["participation","activities"],["schedule-home","activities"],["community","community"],["sponsors","sponsors"]];
      if(["05-live-poster","06-band-live"].includes(doc.documentElement.dataset.oeTemplate)){
        standalone.splice(standalone.indexOf("activities"),1);
        homeSections.push(["activities","activities"]);
      }
      const hasContent=k=>k==="booths"?(S.booths||[]).length>0:k==="activities"?(S.participation||[]).length>0||(S.schedule||[]).length>0:k==="guests"?(S.guests||[]).length>0:k==="guide"?(S.guide?.items||[]).length>0:k==="community"?(S.socialLinks||[]).some(x=>String(x?.label||"").trim()||String(x?.note||"").trim()||String(x?.url||"").trim()||String(x?.image||"").trim()):k==="ribbon"?(S.ribbonItems||[]).some(x=>String(x?.text||"").trim()):k==="sponsors"?(S.sponsors||[]).some(x=>String(x?.name||"").trim()||String(x?.logo||"").trim()||String(x?.url||"").trim()):true;
      const on=k=>String(k).startsWith("custom-")?standalone.includes(k):fixed.has(k)?true:mods[k]!==false&&hasContent(k);
      const wishKey=()=>visitWishlistKey(S);
      const readWish=()=>{try{const x=JSON.parse(localStorage.getItem(wishKey())||"{}"),r=normaliseWish(x,S);if(r.changed)localStorage.setItem(wishKey(),JSON.stringify(r.wish));return r.wish}catch{return{booths:[],products:[]}}};
      const writeWish=x=>localStorage.setItem(wishKey(),JSON.stringify(x));
      function paintWish(){const x=readWish(),bs=new Set(x.booths),ps=new Set(x.products);qa("[data-favorite-booth]").forEach(b=>{const on=bs.has(b.dataset.favoriteBooth);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"♥ 已收藏":"♡ 收藏社团"});qa("[data-wishlist-product]").forEach(b=>{const on=ps.has(b.dataset.wishlistProduct);b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"★ 已加入":"☆ 心愿"});qa("[data-wishlist-count]").forEach(el=>el.textContent=String(new Set([...x.booths,...x.products]).size))}
      function toggleWish(kind,id){const x=readWish(),key=kind==="booth"?"booths":"products",set=new Set(x[key]);set.has(id)?set.delete(id):set.add(id);x[key]=[...set];writeWish(x);paintWish();applyDirectory()}
      function revealScheduleRow(row){
        if(!row)return;
        setActivityView("timeline");
        applyActivityFilters(row);
        row.scrollIntoView({behavior:"smooth",block:"start"});
      }
      function resetActivityFilters(){
        qa("#activities .activity-day-tabs [data-activity-day]").forEach((x,i)=>x.classList.toggle("active",i===0));
        applyActivityFilters();
      }
      function applyDirectory(){
        const box=$("#booths .booth-directory-rich");
        if(box)paintDirectory(box,readWish(),visibleDirectory,searchText);
      }
      function focusPoint(id){const pin=doc.querySelector('.map-pin[data-point-id="'+CSS.escape(id)+'"]');if(!pin)return;qa(".map-pin.focused").forEach(x=>x.classList.remove("focused"));pin.classList.add("focused");paintMapPop($("#mapPop"),pin);setTimeout(()=>pin.classList.remove("focused"),1800)}


      function show(page){
        const guestHome=S.templateId==="02-scrapbook"&&page==="guests";
        if(guestHome)page="home";
        if(page!=="home"&&!standalone.includes(page))page="home";
        if(page!=="home"&&!on(page))page="home";
        doc.body.dataset.oeCurrentPage=page;
        [$(".hero"),$(".quick"),...qa(".oe-home-only")].filter(Boolean).forEach(el=>el.classList.toggle("oe-page-hidden",page!=="home"));
        $(".ribbon")?.classList.toggle("oe-page-hidden",page!=="home"||!on("ribbon"));
        homeSections.forEach(([id,key])=>$("#"+id)?.classList.toggle("oe-page-hidden",page!=="home"||!on(key)));
        standalone.forEach(id=>$("#"+id)?.classList.toggle("oe-page-hidden",page!==id||!on(id)));
        $(".footer")?.classList.remove("oe-page-hidden");
        if(guestHome)requestAnimationFrame(()=>$("#home-guests")?.scrollIntoView({behavior:"smooth",block:"start"}));
      }

      function goHomeSection(id){
        show("home");
        requestAnimationFrame(()=>$("#"+id)?.scrollIntoView({behavior:"smooth",block:"start"}));
      }

      listen("change",e=>{if(e.target.closest("[data-activity-area-filter]"))applyActivityFilters()});
      listen("input",e=>{const d=e.target.closest("[data-directory-search]");if(d){const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryPage="1";applyDirectory()}return}const booth=e.target.closest("[data-booth-search]");if(booth){const q=booth.value.trim().toLowerCase(),savedOnly=$('[data-booth-filter="saved"]')?.classList.contains("active"),fav=readWish(),bs=new Set(fav.booths),ps=new Set(fav.products);let shown=0;qa(".booth-rich").forEach(card=>{const matches=!q||String(card.dataset.search||"").includes(q),saved=bs.has(card.dataset.boothId)||[...card.querySelectorAll("[data-product-id]")].some(p=>ps.has(p.dataset.productId)),on=matches&&(!savedOnly||saved);card.hidden=!on;if(on)shown++});const empty=$(".booth-no-result");if(empty)empty.hidden=shown>0}const map=e.target.closest("[data-map-search-input]");if(map){const q=map.value.trim().toLowerCase();qa(".map-search-result").forEach(b=>b.hidden=!!q&&!String(b.dataset.mapSearch||"").includes(q))}});
      paintWish();applyDirectory();setActivityView("timeline");resetActivityFilters();
      const applyPublishSchedule=(refreshPublication);
      applyPublishSchedule();const publicationTimer=setInterval(applyPublishSchedule,30000);cleanups.push(()=>clearInterval(publicationTimer));
      const openBoothDetail=card=>(showBoothDetail)(card,S,escV,boothDetailHtml);
      listen("click",e=>{
      const productCard=e.target.closest("[data-directory-card][data-kind='product']");
      if(productCard&&!e.target.closest("button,a,[data-product-lightbox],[data-oe-field],[data-wishlist-product]")&&typeof window.__oeOpenProductDetail==="function"){
        const booth=(S.booths||[])[Number(productCard.dataset.productEditBooth)],product=booth&&(booth.products||[])[Number(productCard.dataset.productEditIndex)];
        if(product){e.preventDefault();window.__oeOpenProductDetail({id:String(product.id||''),name:String(product.name||''),price:String(product.price||''),image:String(product.image||''),tag:String(product.tag||''),note:String(product.note||''),boothId:String(booth.id||''),boothName:String(booth.name||''),boothNo:String(booth.no||'')});return}
      }
        const boothCard=e.target.closest("[data-directory-card][data-kind='booth']");
        if(boothCard&&!e.target.closest("button,a,[data-product-lightbox],[data-oe-field]")){e.preventDefault();openBoothDetail(boothCard);return}
        const activityView=e.target.closest("[data-activity-view]");if(activityView){e.preventDefault();setActivityView(activityView.dataset.activityView);return}
        const activityDay=e.target.closest("#activities .activity-day-tabs [data-activity-day]");if(activityDay){e.preventDefault();applyActivityFilters(activityDay);return}
        const v=e.target.closest("[data-directory-view-btn]");if(v){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){const next=v.dataset.directoryViewBtn==="products"?"products":"booths";box.dataset.directoryView=next;box.dataset.directoryPage="1";box.dataset.directorySaved="0";box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";const input=box.querySelector("[data-directory-search]");if(input)input.value=next==="products"?(box.dataset.productQuery||""):(box.dataset.boothQuery||"");box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const viewProducts=e.target.closest("[data-view-booth-products]");if(viewProducts){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryView="products";box.dataset.directoryPage="1";box.dataset.directorySaved="0";box.dataset.directoryBoothFilter=viewProducts.dataset.viewBoothProducts||"";box.dataset.directoryBoothLabel=viewProducts.dataset.boothLabel||"";box.dataset.productQuery="";const input=box.querySelector("[data-directory-search]");if(input)input.value="";box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const clearBooth=e.target.closest("[data-clear-booth-filter]");if(clearBooth){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";box.dataset.directoryPage="1";applyDirectory()}return}
        const resetDir=e.target.closest("[data-directory-reset]");if(resetDir){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directorySaved="0";box.dataset.directoryBoothFilter="";box.dataset.directoryBoothLabel="";box.dataset.directoryPage="1";if(box.dataset.directoryView==="products")box.dataset.productQuery="";else box.dataset.boothQuery="";const input=box.querySelector("[data-directory-search]");if(input)input.value="";box.querySelector("[data-directory-saved]")?.classList.remove("active");applyDirectory()}return}
        const clearSearch=e.target.closest("[data-directory-search-clear]");if(clearSearch){e.preventDefault();const box=$("#booths .booth-directory-rich"),input=box?.querySelector("[data-directory-search]");if(input){input.value="";box.dataset.directoryPage="1";applyDirectory();input.focus({preventScroll:true})}return}
        const s=e.target.closest("button[data-directory-saved]");if(s){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directorySaved=box.dataset.directorySaved==="1"?"0":"1";box.dataset.directoryPage="1";s.classList.toggle("active",box.dataset.directorySaved==="1");applyDirectory()}return}
        const p=e.target.closest("button[data-directory-page]");if(p&&!p.disabled){e.preventDefault();const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryPage=p.dataset.directoryPage;applyDirectory();box.scrollIntoView({behavior:"smooth",block:"start"})}return}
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
            if(kind==="schedule")revealScheduleRow(doc.querySelector(selector));
            else if(selector)doc.querySelector(selector)?.scrollIntoView({behavior:"smooth",block:"start"});
          });
          return;
        }
        const guestJump=e.target.closest('a[data-guest-id]');
        if(guestJump){e.preventDefault();show("guests");requestAnimationFrame(()=>$("#guest-"+CSS.escape(guestJump.dataset.guestId))?.scrollIntoView({behavior:"smooth",block:"start"}));return}
        const rich=e.target.closest("[data-product-lightbox]");
        if(rich){
          e.preventDefault();
          const srcOf=node=>node.querySelector("img")?.currentSrc||node.querySelector("img")?.src||node.dataset.productLightbox;
          const srcs=[...doc.querySelectorAll("[data-product-lightbox]")].filter(n=>n.getClientRects().length>0).map(srcOf).filter(Boolean);
          const richSrc=srcOf(rich);
          imageLightbox.open(richSrc,srcs);
          return;
        }
        const pin=e.target.closest(".pin");
        if(pin){paintMapPop($("#mapPop"),pin);return}

        const a=e.target.closest('a[href^="#"]');
        if(!a)return;
        e.preventDefault();

        if(a.dataset.activityIndex!==undefined){
          show("activities");
          requestAnimationFrame(()=>revealScheduleRow(doc.querySelector('#activities [data-activity-index="'+Number(a.dataset.activityIndex)+'"]')));
          return;
        }
        if(a.dataset.activityPlanId){
          show("activities");resetActivityFilters();
          requestAnimationFrame(()=>$("#participation-"+CSS.escape(a.dataset.activityPlanId))?.scrollIntoView({behavior:"smooth",block:"start"}));
          return;
        }

        const target=a.dataset.pageLink||a.getAttribute("href").slice(1)||"home";
        if(["05-live-poster","06-band-live"].includes(doc.documentElement.dataset.oeTemplate||"")){
          if(target==="top"){const sheet=doc.querySelector(".bl-sheet");if(sheet&&sheet.scrollHeight>sheet.clientHeight+1)sheet.scrollTo({top:0,behavior:"smooth"});else window.scrollTo({top:0,behavior:"smooth"});return;}
          if(["home-guests","activities","home-guide"].includes(target)){doc.getElementById(target)?.scrollIntoView({behavior:"smooth",block:"start"});return;}
        }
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
          addListener($(".gate"),"click",play);
          addListener($(".gate"),"keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play()}});
          const skip=$("#skip");if(skip){skip.hidden=entry.showSkip===false;addListener(skip,"click",e=>{e.stopPropagation();loader.classList.add("hide")})}
        }
      }

      addListener($(".brand"),"click",e=>{e.preventDefault();show("home")});
      const initial=(location.hash||"#home").slice(1);
      if(homeSections.some(([id])=>id===initial))goHomeSection(initial);
      else show(standalone.includes(initial)?initial:"home");
      measureType();

  return {destroy(){
    if(destroyed)return;
    destroyed=true;
    for(const off of cleanups.splice(0).reverse()){
      try{off()}catch(error){console.warn('[OnlyEvent]',error)}
    }
  }};
}
