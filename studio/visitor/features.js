import {watchReadableType,applyReadableType} from '../renderer/readable-type.js';
import {isGuestHomeTemplate} from './template-runtime.js';

// Optional visitor features. Each renderer module is imported only when its
// mount target is present, so a template without the catalogue never fetches
// the catalogue chunk in split builds.
export async function mountVisitorFeatures({doc,$,S,eventStatus,cleanups,addListener,isActive=()=>true}){
  const escV=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const homeMotionTemplate=doc.documentElement.dataset.oeTemplate||S.templateId||'';
  if(isGuestHomeTemplate(homeMotionTemplate)){
    const {setupHomeMotion}=await import('../renderer/home-motion.js');
    if(isActive()){
      const motionObserver=setupHomeMotion(doc);
      if(motionObserver)cleanups.push(()=>motionObserver.disconnect());
    }
  }
  const heroSrc=(matchMedia('(max-width:560px)').matches?(S.mobileHeroImage||S.heroImage):(S.heroImage||S.mobileHeroImage))||'';
  if(doc.querySelector('[data-map-carousel]')){
    const {bindMapCarousels}=await import('../renderer/map-carousel.js');
    if(!isActive())return;
    const cleanupMaps=bindMapCarousels(doc);
    if(typeof cleanupMaps==='function')cleanups.push(cleanupMaps);
  }
  const measureType=applyReadableType;
  const stopReadable=watchReadableType(measureType);
  cleanups.push(()=>stopReadable.dispose?.());
  const catalogue=$('[data-oe-mount="catalogue-book"]');
  if(catalogue&&S.presentationProfile?.catalogueBook!==false){
    const {mountCatalogueBook,catalogueBookData}=await import('../renderer/catalogue-book.js');
    if(isActive()){
      const cleanupCatalogue=mountCatalogueBook(catalogue,catalogueBookData(S,eventStatus),{storageKey:'oe-catalogue:'+String(S.projectId||S.eventName||'event')});
      if(typeof cleanupCatalogue==='function')cleanups.push(cleanupCatalogue);
    }
  }
  const spotlight=$('[data-oe-mount="product-spotlight"]');
  if(spotlight&&S.presentationProfile?.productSpotlight!==false){
    const {spotlightItems,mountProductSpotlight}=await import('../renderer/product-spotlight.js');
    if(isActive()){
      const stopSpotlight=mountProductSpotlight(spotlight,spotlightItems(S),{autoplay:true,storageKey:'oe-spotlight:'+String(S.projectId||S.eventName||'event')});
      if(typeof stopSpotlight==='function')cleanups.push(stopSpotlight);
    }
  }
  const heroCar=$('[data-oe-mount="hero-carousel"]');
  if(heroCar){
    const {mountHeroCarousel,heroCarouselItems}=await import('../renderer/hero-carousel.js');
    if(isActive()){
      const stopHero=mountHeroCarousel(heroCar,S,{autoplay:true,esc:escV,items:heroCarouselItems(S)});
      if(typeof stopHero==='function')cleanups.push(stopHero);
    }
  }
  const stCard=$('[data-oe-mount="street-card"]');
  const stBanners=$('[data-oe-mount="street-banners"]');
  const stLegend=$('[data-oe-mount="street-legend"]');
  const stTiles=$('[data-oe-mount="product-tiles"]');
  const stAgain=$('[data-spotlight-shuffle]');
  let street=null, tiles=null;
  if(stCard||stBanners||stLegend||stTiles||stAgain){
    street=await import('../renderer/street-spotlight.js');
    tiles=await import('../renderer/product-spotlight.js');
    if(!isActive())return;
  }
  if(street){
    if(stCard)street.mountStreetCard(stCard,S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});
    if(stBanners)street.mountStreetBanners(stBanners,S,{esc:escV});
    if(stLegend)street.mountStreetLegend(stLegend,S,{esc:escV});
    let stopTiles=null;
    const mountTiles=()=>{stopTiles?.();stopTiles=stTiles?street.mountProductTiles(stTiles,tiles.spotlightItems(S),{esc:escV,count:6,storageKey:'oe-tiles:'+String(S.projectId||S.eventName||'event')}):null;};
    mountTiles();
    cleanups.push(()=>stopTiles?.());
    if(stAgain)addListener(stAgain,'click',e=>{e.preventDefault();e.stopPropagation();street.mountStreetCard(stCard||doc.createElement('div'),S,{esc:escV,storageKey:'oe-street:'+String(S.projectId||S.eventName||'event')});mountTiles();});
  }
  if(heroSrc){const probe=new Image(),kv=$('.kv');probe.onload=()=>kv?.classList.remove('image-failed');probe.onerror=()=>kv?.classList.add('image-failed');probe.src=heroSrc;}
  return {escV,measureType};
}
