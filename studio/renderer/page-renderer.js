// Pure page rendering: template selection, CSS cascade, page DOM creation and
// image loading hints. Interaction assembly stays in renderer/main.js.
import {getTemplatePreview} from '/studio/templates/preview-registry.js';
import {runtimeGuestStyle,runtimeTailStyle,runtimeSuffixStyle,templateRuntimeStyle,templateActivityStyle,templateSharedStyle} from './runtime-style.js';
import {guideLabelFor,needsCatalogueBook,needsComponentAdapters,needsMobileTemplateCss} from './template-style-plan.js';
import {loadComponentAdapters} from '/studio/renderer/ip-only-component-adapters-lazy.js';
import {loadCatalogueBook} from '/studio/renderer/catalogue-book-lazy.js';
import {customPaletteCss} from './custom-palette.js';
import {activityLayoutFixStyle} from './activity-layout-fix.js';
import {composeRuntimeStyles} from './runtime-style-cascade.js';
import {mapCarouselStyle} from './map-carousel.js';
import {mobileFixesStyle} from './runtime-style/mobile-fixes.js';
import {DEFAULT_TEMPLATE_ID} from '../templates/template-meta.js';

export function createPageRenderer({visitorOnly=false}={}){
  const runtimeStyle=document.createElement('style');
  runtimeStyle.dataset.oeRuntime='1';
  document.head.appendChild(runtimeStyle);
  const customPaletteStyle=document.createElement('style');
  customPaletteStyle.dataset.oeCustomPalette='1';
  document.head.appendChild(customPaletteStyle);

  let mountedCss='';
  let currentTemplateId='',currentPreview={id:'',style:'',body:''};
  const CORE_HREF='/studio/shared/core.css';
  let coreCssPromise=null;
  let imageObserver=null,imageRaf=0;

  function syncCoreCss(){
    if(document.getElementById('oeCore01'))return;
    const link=document.createElement('link');link.id='oeCore01';link.rel='stylesheet';link.href=CORE_HREF;
    const runtime=document.querySelector('style[data-oe-runtime]');
    if(runtime&&runtime.parentNode===document.head)document.head.insertBefore(link,runtime);else document.head.appendChild(link);
  }
  async function loadCoreCss(){
    if(!coreCssPromise)coreCssPromise=fetch(CORE_HREF).then(r=>r.ok?r.text():'').catch(()=>'');
    return coreCssPromise;
  }
  function optimizeImages(root=document.body){
    root.querySelectorAll('img:not([data-oe-optimized])').forEach(node=>{
      const img=/** @type {HTMLImageElement} */(node);
      img.dataset.oeOptimized='1';
      if(!img.hasAttribute('decoding'))img.decoding='async';
      const priority=!!img.closest('.loader,.hero,.kv,.entry,.trip-hero-visual');
      if(!img.hasAttribute('loading'))img.loading=priority?'eager':'lazy';
      if(priority)img.fetchPriority='high';
    });
  }
  function watchImages(){
    if(visitorOnly)return;
    if(imageObserver)return;
    imageObserver=new MutationObserver(()=>{
      cancelAnimationFrame(imageRaf);
      imageRaf=requestAnimationFrame(()=>optimizeImages());
    });
    imageObserver.observe(document.body,{childList:true,subtree:true});
  }
  async function mountTemplate(templateId=DEFAULT_TEMPLATE_ID,seedState=null){
    const next=getTemplatePreview(templateId);
    if(currentTemplateId===next.id&&document.body.children.length)return;
    currentTemplateId=next.id;currentPreview=next;syncCoreCss();
    document.documentElement.dataset.oeTemplate=next.id;
    document.documentElement.dataset.oeGuideLabel = guideLabelFor(next.id);
    document.body.dataset.oeTemplate=next.id;
    watchImages();
    const [templateCss,sharedCss,activityCss,catalogue,mobile] = await Promise.all([
      templateRuntimeStyle(next.id),
      templateSharedStyle(next.id),
      templateActivityStyle(next.id),
      needsCatalogueBook(next.id) ? loadCatalogueBook() : null,
      needsMobileTemplateCss(next.id) ? import('./runtime-style/mobile-fixes-tea.js') : null,
      needsComponentAdapters(next.id) ? loadComponentAdapters() : null
    ]);
    const catalogueCss = catalogue?.catalogueBookStyle || '';
    const mobileTemplateCss = mobile?.teaPartyMobileFixes || '';
    // The preview and standalone page share this exact cascade, including mobile styles.
    mountedCss = composeRuntimeStyles({
      previewStyle: currentPreview.style,
      sharedStyle: sharedCss,
      guestStyle: runtimeGuestStyle,
      activityStyle: activityCss,
      tailStyle: runtimeTailStyle,
      templateStyle: templateCss,
      suffixStyle: runtimeSuffixStyle,
      activityLayoutFixStyle,
      mapCarouselStyle,
      catalogueStyle: catalogueCss,
      mobileFixesStyle,
      mobileTemplateStyle: mobileTemplateCss
    });
    runtimeStyle.textContent=mountedCss;
    document.body.innerHTML=currentPreview.body.replace('这不是后台功能，而是一种前台视觉表达。主办方只需要配置哪些企划需要展示，网站负责把它做得像活动场刊。','');
    const tileSkeleton=document.querySelector('[data-oe-mount="product-tiles"]');
    const skeletonTiles=tileSkeleton?.querySelectorAll(':scope > .cm-tile[aria-hidden="true"]')||[];
    if(skeletonTiles.length&&seedState){
      const productCount=(seedState.booths||[]).reduce((count,booth)=>count+(booth.products?.length||0),0);
      const wanted=Math.min(skeletonTiles.length,productCount);
      [...skeletonTiles].slice(wanted).forEach(tile=>tile.remove());
    }
    const streetHost=document.querySelector('[data-oe-mount="street-card"]');
    const streetSkeletons=streetHost?.querySelectorAll(':scope > .cm-street-card[aria-hidden="true"]')||[];
    if(streetSkeletons.length&&seedState){
      const names=new Set();
      for(const booth of seedState.booths||[]){
        const street=String(booth.street||'').trim();
        const letter=(String(booth.no||'').trim().match(/^[A-Za-z]/)||[])[0];
        names.add(street||(letter?letter.toUpperCase()+' 区':'未分街道'));
      }
      const wanted=Math.min(streetSkeletons.length,names.size);
      [...streetSkeletons].slice(wanted).forEach(card=>card.remove());
      if(!wanted)streetHost.closest('.cm-market-grid')?.classList.add('no-street');
    }
    optimizeImages();
    if(needsMobileTemplateCss(next.id))document.querySelectorAll('.tp-site').forEach(site=>site.classList.remove('tp-nav-final','tp-nav-clean','tp-inner-clean','tp-breathe','tp-nav-last','tp-nav-last2','tp-nav-wide','tp-nav-tall','tp-tight-nav'));
    const sponsorSection=document.querySelector('.sponsors')?.closest('section');if(sponsorSection)sponsorSection.id='sponsors';
  }
  function setPaletteColor(color){
    customPaletteStyle.textContent=customPaletteCss(color,currentTemplateId);
  }
  return {mountTemplate,loadCoreCss,getMountedCss:()=>mountedCss,getCurrentTemplateId:()=>currentTemplateId,setPaletteColor};
}
