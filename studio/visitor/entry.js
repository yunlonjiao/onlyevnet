import {hasInlineNavigationCapability} from './template-runtime.js';
import {createVisitorNavigation} from './navigation.js';
import {showBoothDetail} from '../renderer/booth-detail.js';
import {refreshPublication} from '../renderer/publication.js';
import {resolveLifecycleStatus} from '../renderer/lifecycle.js';
import {createVisitorWishlist} from './wishlist.js';
import {mountVisitorEntryAnimation} from './entry-animation.js';
import {createVisitorActivities} from './activities.js';
import {createVisitorDirectory} from './directory.js';
import {getDirectoryController} from '../renderer/directory-controller.js';
import {createVisitorMedia} from './media.js';
import {visibleDirectoryPage,visitorBoothDetailHtml,visitorDirectorySearch} from '../renderer/visitor-state.js';

// Visitor runtime for exported pages and independent previews. Built by
// cloud/scripts/build-visitor-runtime.mjs; never serialise functions into HTML.
export function mountVisitor(options={}){
  const state=options.document||{};
  const root=options.root||globalThis.document;
  const doc=root?.ownerDocument||root||globalThis.document;
  const eventStatus=options.eventStatus||resolveLifecycleStatus(state);
  // Export bodies strip these CTAs for ended events; preview keeps the shared
  // DOM, so the visitor runtime removes the same nodes to stay at parity.
  if(eventStatus==='ended')doc.querySelectorAll('.ticket-purchase-link,.nav>.wrap>.btn').forEach(el=>el.remove());
  const cleanups=[];
  let destroyed=false;
  const timers=new Set(),frames=new Set();
  const after=(fn,ms)=>{if(destroyed)return 0;const id=setTimeout(()=>{timers.delete(id);if(!destroyed)fn()},ms);timers.add(id);return id};
  const nextFrame=fn=>{if(destroyed)return 0;const id=requestAnimationFrame(()=>{frames.delete(id);if(!destroyed)fn()});frames.add(id);return id};
  const cancelAfter=id=>{if(!id)return;clearTimeout(id);timers.delete(id)};
  let readySettled=false,resolveReady,rejectReady;
  const ready=new Promise((resolve,reject)=>{resolveReady=resolve;rejectReady=reject});
  const settleReady=error=>{
    if(readySettled)return;
    readySettled=true;
    if(error)rejectReady(error);else resolveReady();
  };
  const listen=(type,fn,opts)=>{doc.addEventListener(type,fn,opts);cleanups.push(()=>doc.removeEventListener(type,fn,opts));};
  const addListener=(target,type,fn,opts)=>{if(!target)return;target.addEventListener(type,fn,opts);cleanups.push(()=>target.removeEventListener(type,fn,opts));};
      const $=s=>doc.querySelector(s),qa=s=>[...doc.querySelectorAll(s)],S=state;
      const visibleDirectory=visibleDirectoryPage;
      const boothDetailHtml=visitorBoothDetailHtml;
      const searchText=visitorDirectorySearch;
      const visitorMedia=createVisitorMedia({doc,$,qa,after,cancelAfter});
      cleanups.push(()=>visitorMedia.destroy());
      const mods=S.modules||{},standalone=["booths","activities","guests","guide",...(S.customPages||[]).map(p=>"custom-"+p.id)],fixed=new Set(["tickets","map"]);
      const escV=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Optional features are a separate chunk for split builds; the inline IIFE
// embeds them and starts them on the next microtask.
void import('./features.js').then(({mountVisitorFeatures})=>{
  if(destroyed)return null;
  return mountVisitorFeatures({doc,$,S,eventStatus,cleanups,addListener,isActive:()=>!destroyed});
}).then(result=>{
  if(destroyed){settleReady();return;}
  result?.measureType?.();
  document.documentElement.dataset.oeVisitorReady='1';
  settleReady();
}).catch(error=>{console.error('[OnlyEvent visitor features]',error);settleReady(error);});
      const homeSections=[["tickets","tickets"],["map-home","map"],["participation","activities"],["schedule-home","activities"],["community","community"],["sponsors","sponsors"]];
      if(hasInlineNavigationCapability(S.presentationProfile)){
        standalone.splice(standalone.indexOf("activities"),1);
        homeSections.push(["activities","activities"]);
      }
      const hasContent=k=>k==="booths"?(S.booths||[]).length>0:k==="activities"?(S.participation||[]).length>0||(S.schedule||[]).length>0:k==="guests"?(S.guests||[]).length>0:k==="guide"?(S.guide?.items||[]).length>0:k==="community"?(S.socialLinks||[]).some(x=>String(x?.label||"").trim()||String(x?.note||"").trim()||String(x?.url||"").trim()||String(x?.image||"").trim()):k==="ribbon"?(S.ribbonItems||[]).some(x=>String(x?.text||"").trim()):k==="sponsors"?(S.sponsors||[]).some(x=>String(x?.name||"").trim()||String(x?.logo||"").trim()||String(x?.url||"").trim()):true;
      const on=k=>String(k).startsWith("custom-")?standalone.includes(k):fixed.has(k)?true:mods[k]!==false&&hasContent(k);
      let applyDirectory=()=>{};
      const wishlist=createVisitorWishlist({doc,S,onChange:()=>applyDirectory()});
      const readWish=wishlist.read,paintWish=wishlist.paint,toggleWish=wishlist.toggle;
      const visitorDirectory=createVisitorDirectory({$,readWish,visibleDirectory,searchText,state:S,esc:escV});
      cleanups.push(()=>visitorDirectory.destroy());
      applyDirectory=visitorDirectory.apply;
      const visitorActivities=createVisitorActivities({doc,qa});
      const revealScheduleRow=visitorActivities.revealScheduleRow,resetActivityFilters=visitorActivities.resetFilters;

      const focusPoint=visitorMedia.focusPoint;

      const visitorNavigation=createVisitorNavigation({doc,$,qa,S,standalone,homeSections,on,nextFrame});
      const show=visitorNavigation.show,goHomeSection=visitorNavigation.goHomeSection;

      listen("change",e=>{if(e.target.closest("[data-activity-area-filter]"))visitorActivities.applyFilters()});
      listen("input",e=>{const d=e.target.closest("[data-directory-search]");if(d){const box=$("#booths .booth-directory-rich");if(box){box.dataset.directoryPage="1";applyDirectory()}return}const booth=e.target.closest("[data-booth-search]");if(booth){const q=booth.value.trim().toLowerCase(),savedOnly=$('[data-booth-filter="saved"]')?.classList.contains("active"),fav=readWish(),bs=new Set(fav.booths),ps=new Set(fav.products);let shown=0;qa(".booth-rich").forEach(card=>{const matches=!q||String(card.dataset.search||"").includes(q),saved=bs.has(card.dataset.boothId)||[...card.querySelectorAll("[data-product-id]")].some(p=>ps.has(p.dataset.productId)),on=matches&&(!savedOnly||saved);card.hidden=!on;if(on)shown++});const empty=$(".booth-no-result");if(empty)empty.hidden=shown>0}const map=e.target.closest("[data-map-search-input]");if(map){const q=map.value.trim().toLowerCase();qa(".map-search-result").forEach(b=>b.hidden=!!q&&!String(b.dataset.mapSearch||"").includes(q))}});
      paintWish();applyDirectory();visitorActivities.setView("timeline");resetActivityFilters();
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
        const activityView=e.target.closest("[data-activity-view]");if(activityView){e.preventDefault();visitorActivities.setView(activityView.dataset.activityView);return}
        const activityDay=e.target.closest("#activities .activity-day-tabs [data-activity-day]");if(activityDay){e.preventDefault();visitorActivities.applyFilters(activityDay);return}
        if(visitorDirectory.handleClick(e))return;
        const mapLocate=e.target.closest("[data-map-locate]");if(mapLocate&&mapLocate.dataset.mapLocate){e.preventDefault();goHomeSection("map-home");nextFrame(()=>focusPoint(mapLocate.dataset.mapLocate));return}
        const boothFav=e.target.closest("[data-favorite-booth]");if(boothFav){e.preventDefault();toggleWish("booth",boothFav.dataset.favoriteBooth);return}
        const productFav=e.target.closest("[data-wishlist-product]");if(productFav){e.preventDefault();toggleWish("product",productFav.dataset.wishlistProduct);return}
        const filter=e.target.closest("[data-booth-filter]");if(filter){e.preventDefault();qa("[data-booth-filter]").forEach(x=>x.classList.toggle("active",x===filter));$("[data-booth-search]")?.dispatchEvent(new Event("input",{bubbles:true}));return}
        const boothJump=e.target.closest('a[data-booth-id]');if(boothJump){e.preventDefault();show("booths");nextFrame(()=>{const dir=$("#booths .booth-directory-rich"),controller=dir?getDirectoryController(dir):null;if(controller?.reveal({view:"booths",id:boothJump.dataset.boothId}))return;$("#booth-"+CSS.escape(boothJump.dataset.boothId))?.scrollIntoView({behavior:"smooth",block:"start"})});return}
        const explore=e.target.closest("[data-explore-link]");
        if(explore){
          e.preventDefault();
          const page=explore.dataset.pageLink||"home",kind=explore.dataset.exploreKind||"page",id=explore.dataset.exploreId||"";
          show(page);
          if(page==="activities"&&kind==="participation")resetActivityFilters();
          if(kind!=="page"&&id)nextFrame(()=>{
            const selector=kind==="booth"?"#booth-"+CSS.escape(id):kind==="participation"?"#participation-"+CSS.escape(id):kind==="schedule"?"#schedule-"+CSS.escape(id):kind==="guest"?"#guest-"+CSS.escape(id):kind==="guide"?"#guide-"+CSS.escape(id):kind==="customitem"?"#customitem-"+CSS.escape(id):"";
            if(kind==="schedule")revealScheduleRow(doc.querySelector(selector));
            else if(selector)doc.querySelector(selector)?.scrollIntoView({behavior:"smooth",block:"start"});
          });
          return;
        }
        const guestJump=e.target.closest('a[data-guest-id]');
        if(guestJump){
          e.preventDefault();
          if(!hasInlineNavigationCapability(S.presentationProfile))show("guests");
          nextFrame(()=>$("#guest-"+CSS.escape(guestJump.dataset.guestId))?.scrollIntoView({behavior:"smooth",block:"start"}));
          return;
        }
        const rich=e.target.closest("[data-product-lightbox]");
        if(rich){e.preventDefault();visitorMedia.openLightbox(rich);return}
        const pin=e.target.closest(".pin");
        if(pin){visitorMedia.openPin(pin);return}

        const a=e.target.closest('a[href^="#"]');
        if(!a)return;
        e.preventDefault();

        if(a.dataset.activityIndex!==undefined){
          show("activities");
          nextFrame(()=>revealScheduleRow(doc.querySelector('#activities [data-activity-index="'+Number(a.dataset.activityIndex)+'"]')));
          return;
        }
        if(a.dataset.activityPlanId&&doc.querySelector('#activities [data-activity-panel="programs"]')){
          show("activities");visitorActivities.setView("programs");resetActivityFilters();
          nextFrame(()=>$("#participation-"+CSS.escape(a.dataset.activityPlanId))?.scrollIntoView({behavior:"smooth",block:"start"}));
          return;
        }
        const spotlightDir=$("#booths .booth-directory-rich");
        if((a.dataset.spotlightProduct||a.dataset.spotlightBooth)&&spotlightDir&&getDirectoryController(spotlightDir)){
          show("booths");
          nextFrame(()=>{const dir=$("#booths .booth-directory-rich");if(dir)getDirectoryController(dir)?.reveal({view:a.dataset.spotlightProduct?"products":"booths",id:a.dataset.spotlightProduct||a.dataset.spotlightBooth})});
          return;
        }

        const target=a.dataset.pageLink||a.getAttribute("href").slice(1)||"home";
        if(hasInlineNavigationCapability(S.presentationProfile)){
          if(target==="top"){const sheet=doc.querySelector(".bl-sheet");if(sheet&&sheet.scrollHeight>sheet.clientHeight+1)sheet.scrollTo({top:0,behavior:"smooth"});else window.scrollTo({top:0,behavior:"smooth"});return;}
          if(["home-guests","activities","home-guide"].includes(target)){doc.getElementById(target)?.scrollIntoView({behavior:"smooth",block:"start"});return;}
        }
        if(homeSections.some(([id])=>id===target))goHomeSection(target);
        else if(standalone.includes(target))show(target);
        else show("home");
      });

      mountVisitorEntryAnimation({doc,$,S,addListener,after});

      const tripScrollCue=$('.trip-scroll-cue');
      if(tripScrollCue){
        const view=doc.defaultView||globalThis;
        addListener(tripScrollCue,'click',()=>$('.trip-event-facts')?.scrollIntoView({behavior:'smooth',block:'start'}));
        addListener(view,'scroll',()=>{if((view.scrollY||0)>0)tripScrollCue.classList.add('is-hidden')},{passive:true});
      }

      addListener($(".brand"),"click",e=>{e.preventDefault();show("home")});
      const initial=(location.hash||"#home").slice(1);
      if(homeSections.some(([id])=>id===initial))goHomeSection(initial);
      else show(standalone.includes(initial)?initial:"home");

  return {destroy(){
    if(destroyed)return;
    destroyed=true;
    for(const id of timers)clearTimeout(id);
    for(const id of frames)cancelAnimationFrame(id);
    timers.clear();frames.clear();
    for(const off of cleanups.splice(0).reverse()){
      try{off()}catch(error){console.warn('[OnlyEvent]',error)}
    }
    settleReady();
  },ready};
}
