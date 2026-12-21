import {watchReadableType,applyReadableType} from '../renderer/readable-type.js';
import {spotlightItems,mountProductSpotlight} from '../renderer/product-spotlight.js';
import {mountStreetCard,mountStreetLegend,mountProductTiles,mountStreetBanners} from '../renderer/street-spotlight.js';
import {mountHeroCarousel,heroCarouselItems} from '../renderer/hero-carousel.js';
import {bindMapCarousels} from '../renderer/map-carousel.js';
import {catalogueBookData,mountCatalogueBook} from '../renderer/catalogue-book.js';

// Optional visitor features. Feature modules stay behind this boundary so
// the core entry does not import every template feature.
export function mountVisitorFeatures({doc,$,S,eventStatus,cleanups,addListener}){
const escV=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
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
      }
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
  return {escV,measureType};
}
