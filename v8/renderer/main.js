// @ts-check
/* 不同活动类型用不同的“指南”叫法 */
(function(){const qs=new URLSearchParams(location.search);const tpl=(document.documentElement.dataset.oeTemplate||qs.get('template')||'');const label=tpl.startsWith('03')||tpl.startsWith('04')?'创作展指南':tpl.startsWith('05')||tpl.startsWith('06')?'观演秩序':tpl.startsWith('07')||tpl.startsWith('08')?'活动须知':'观展指南';document.documentElement.dataset.oeGuideLabel=label})();
// @ts-ignore -- browser cache-busted absolute ESM URL
import {renderRecap} from '/v8/renderer/recap.js';
import {DEFAULT_TEMPLATE_ID} from '../templates/template-meta.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {getTemplatePreview,loadTemplatePreview} from '/v8/templates/preview-registry.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {qs as $,qsa as qa,escapeHtml as esc,getByPath,setByPath} from '/v8/renderer/utils.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {runtimeGuestStyle,runtimeTailStyle,runtimeSuffixStyle,templateRuntimeStyle,templateActivityStyle,templateSharedStyle} from '/v8/renderer/runtime-style.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {entryDefaultsFor,needsCatalogueBook,needsComponentAdapters,needsMobileTemplateCss} from '/v8/renderer/template-style-plan.js';
// @ts-ignore -- lazy adapter facade
import {loadComponentAdapters} from '/v8/renderer/ip-only-component-adapters-lazy.js';
// @ts-ignore -- lazy catalogue module
import {loadCatalogueBook} from '/v8/renderer/catalogue-book-lazy.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {customPaletteCss} from '/v8/renderer/custom-palette.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {activityLayoutFixStyle} from '/v8/renderer/activity-layout-fix.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {createCollections} from '/v8/renderer/collections.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {createParticipation} from '/v8/renderer/participation.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {createRouter} from '/v8/renderer/router.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {createFields} from '/v8/renderer/fields.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {createRuntime} from '/v8/renderer/runtime.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {bindEditorEvents} from '/v8/renderer/editor-events.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
// @ts-ignore -- browser cache-busted absolute ESM URL
import {validateRendererContext} from '/v8/renderer/context.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
import {mapCarouselStyle} from '/v8/renderer/map-carousel.js';
// @ts-ignore -- browser cache-busted absolute ESM URL
// @ts-ignore -- browser cache-busted absolute ESM URL
import {mobileFixesStyle} from '/v8/renderer/runtime-style/mobile-fixes.js';

try{history.scrollRestoration='manual'}catch(error){console.warn('[OnlyEvent]',error)}


const ORIGIN=location.origin;
let state={},mode='edit',entryPreviewTimer=0;
const send=m=>parent.postMessage(m,ORIGIN);
const runtimeWindow=/** @type {Window & typeof globalThis & {__oeRenderLoadId?:number}} */(window);
runtimeWindow.__oeRenderLoadId=(runtimeWindow.__oeRenderLoadId||0)+1;

/* Template 02 homepage reveal: one observer, one animation path.
   Replaces legacy conflicting CSS view-timeline rules. */
let oeMotionObserver=null;
function setupHomeMotion(){
  if(currentTemplateId!=='02-scrapbook'||!('IntersectionObserver' in window))return;
  const root=document.querySelector('.trip-site');
  if(!root)return;
  if(oeMotionObserver)oeMotionObserver.disconnect();
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const selectors=[
    '.trip-intro>aside','.trip-intro-copy','.trip-news>header','.trip-news .updates-list',
    '.trip-index>header','.trip-index .quick-grid','.trip-feature>header',
    '.trip-feature .featured-activity-grid','.trip-ticket-cover','.trip-ticket-list',
    '.trip-map-copy','.trip-map-paper','.trip-community>header','.trip-community .community'
  ];
  root.querySelectorAll(selectors.join(',')).forEach(el=>{
    el.classList.add('oe-motion-target');
    if(reduce){el.classList.add('oe-motion-visible');return;}
    const bounds=el.getBoundingClientRect();
    if(bounds.top<window.innerHeight*.8 && bounds.bottom>0)el.classList.add('oe-motion-visible');
  });
  if(reduce)return;
  oeMotionObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.classList.add('oe-motion-visible');
      oeMotionObserver?.unobserve(entry.target);
    });
  },{threshold:0.08,rootMargin:'0px 0px -8% 0px'});
  root.querySelectorAll('.oe-motion-target:not(.oe-motion-visible)').forEach(el=>oeMotionObserver.observe(el));
}
const runtimeStyle=document.createElement('style');
runtimeStyle.dataset.oeRuntime='1';
document.head.appendChild(runtimeStyle);
const customPaletteStyle=document.createElement('style');
customPaletteStyle.dataset.oeCustomPalette='1';
document.head.appendChild(customPaletteStyle);

let currentTemplateId='',currentPreview={id:'',style:'',body:''};
const CORE_HREF='/v8/shared/core.css';
let coreCssPromise=null;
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
const setlistLayoutStyle='.timetable-main .bl-setlist{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.timetable-main .bl-setlist span{font-size:13px;font-weight:700;line-height:1.5}.custom-page-image.empty{aspect-ratio:auto!important;height:160px!important;min-height:160px!important}';
const metaPillStyle='.meta .pill,.meta .pill.venue-nav{display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:1.2!important}.meta .event-status-badge{margin-bottom:0!important}';
const readableTypeStyle='@media(min-width:821px){.oe-readable-type{font-size:clamp(14px,1.15vw,16px)!important}}'+'.oe-readable-floor{font-size:clamp(12px,1vw,14px)!important}';
let imageObserver=null,imageRaf=0;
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
  if(imageObserver)return;
  imageObserver=new MutationObserver(()=>{
    cancelAnimationFrame(imageRaf);
    imageRaf=requestAnimationFrame(()=>optimizeImages());
  });
  imageObserver.observe(document.body,{childList:true,subtree:true});
}
async function mountTemplate(templateId=DEFAULT_TEMPLATE_ID){
  const next=getTemplatePreview(templateId);
  if(currentTemplateId===next.id&&document.body.children.length)return;
  currentTemplateId=next.id;currentPreview=next;syncCoreCss();
  document.documentElement.dataset.oeTemplate=next.id;
  document.documentElement.dataset.oeGuideLabel=next.id.indexOf('03')===0||next.id.indexOf('04')===0?'创作展指南':next.id.indexOf('05')===0||next.id.indexOf('06')===0?'观演秩序':next.id.indexOf('07')===0||next.id.indexOf('08')===0?'活动须知':'观展指南';
  document.body.dataset.oeTemplate=next.id;
  watchImages();
  const templateCss=await templateRuntimeStyle(next.id);
  const sharedCss=await templateSharedStyle(next.id);
  const activityCss=await templateActivityStyle(next.id);
  if(needsComponentAdapters(next.id))await loadComponentAdapters();
  const catalogue=needsCatalogueBook(next.id)?await loadCatalogueBook():null;
  const catalogueCss=catalogue?.catalogueBookStyle||'';
  // @ts-ignore -- mobile-only lazy css module
  const mobileTemplateCss=needsMobileTemplateCss(next.id)?(await import('/v8/renderer/runtime-style/mobile-fixes-tea.js')).teaPartyMobileFixes:'';
  runtimeStyle.textContent=currentPreview.style+sharedCss+runtimeGuestStyle+activityCss+runtimeTailStyle+templateCss+runtimeSuffixStyle+activityLayoutFixStyle+mapCarouselStyle+catalogueCss+mobileFixesStyle+mobileTemplateCss+setlistLayoutStyle+metaPillStyle+readableTypeStyle;
  document.body.innerHTML=currentPreview.body.replace('这不是后台功能，而是一种前台视觉表达。主办方只需要配置哪些企划需要展示，网站负责把它做得像活动场刊。','');
  optimizeImages();
  if(needsMobileTemplateCss(next.id))document.querySelectorAll('.tp-site').forEach(site=>site.classList.remove('tp-nav-final','tp-nav-clean','tp-inner-clean','tp-breathe','tp-nav-last','tp-nav-last2','tp-nav-wide','tp-nav-tall','tp-tight-nav'));
  const sponsorSection=$('.sponsors')?.closest('section');if(sponsorSection)sponsorSection.id='sponsors';
}
// Wait for OE_INIT_STATE before mounting any template. Rendering the default here
// flashes Template 01 before the Studio sends the chosen Template 02.
const getDeep=path=>getByPath(state,path);
const setDeep=(path,value)=>setByPath(state,path,value);

/** @type {import('./context.js').RendererContext} */
const rendererContext=validateRendererContext({
  qs:$,
  qsa:qa,
  escapeHtml:esc,
  getState:()=>state,
  getMode:()=>mode
});

const collections=createCollections({...rendererContext,send});
const participation=createParticipation({...rendererContext,send});
const router=createRouter({...rendererContext,renderParticipation:participation.renderParticipation,onPageNavigate:page=>{scheduleReadableType();send({type:'OE_PAGE_NAVIGATED',page})}});
  try{window.__oeRouter=router}catch(error){console.warn('[OnlyEvent]',error)}
const fields=createFields({...rendererContext,setModeState:next=>{mode=next},setDeep,renderTickets:collections.renderTickets});
const runtime=createRuntime(rendererContext);
function applyReadableType(){
  document.querySelectorAll('.oe-readable-type,.oe-readable-floor').forEach(el=>{const node=/** @type {HTMLElement} */(el);node.classList.remove('oe-readable-type','oe-readable-floor');node.style.removeProperty('font-size')});
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),parents=new Set(),floorParents=new Set();
  let node;
  while((node=walker.nextNode())){
    const text=node.nodeValue||'';
    if(!text.trim()||!/[A-Za-z0-9\u3400-\u9fff]/.test(text))continue;
    const el=node.parentElement;
    if(!el||el.classList.contains('oe-readable-type'))continue;
    if(el.closest('script,style,svg,textarea,input,select,option,[data-directory-saved],[data-wishlist-count],.guide-access-heading,.trip-intro>aside,.scrap-guest'))continue;
    const inHeading=!!el.closest('h1,h2,h3,h4,h5,h6');
    const style=getComputedStyle(el);
    if(style.display==='none'||style.visibility==='hidden')continue;
    const size=parseFloat(style.fontSize);
    if(size>0&&size<12)floorParents.add(el);
    if(size>0&&size<12&&!inHeading)parents.add(el);
  }
  floorParents.forEach(el=>{const node=/** @type {HTMLElement} */(el);node.classList.add('oe-readable-floor');node.style.setProperty('font-size','clamp(12px,1vw,14px)','important')});
  if(!window.matchMedia('(min-width:821px)').matches)return;
  parents.forEach(el=>{const node=/** @type {HTMLElement} */(el);node.classList.add('oe-readable-type');node.style.setProperty('font-size','clamp(14px,1.15vw,16px)','important')});
}
window.__oeApplyReadableType=applyReadableType;
let readableTypeTimer=0;
function scheduleReadableType(){
  clearTimeout(readableTypeTimer);
  readableTypeTimer=setTimeout(applyReadableType,120);
}
const buildStandaloneHtml=async()=>{applyReadableType();const core=await loadCoreCss();const templateCss=await templateRuntimeStyle(currentTemplateId);const catalogueCss=needsCatalogueBook(currentTemplateId)?(await loadCatalogueBook())?.catalogueBookStyle||'':'';if(currentTemplateId!=='01-ip-only')await loadComponentAdapters();
  // @ts-ignore -- export-only lazy module
  const {createStandaloneExporter}=await import('/v8/renderer/export.js');
  return createStandaloneExporter({getState:()=>state,previewStyle:core+currentPreview.style,runtimeExtraStyle:(await templateSharedStyle(currentTemplateId))+runtimeGuestStyle+(await templateActivityStyle(currentTemplateId))+runtimeTailStyle+templateCss+runtimeSuffixStyle+activityLayoutFixStyle+mapCarouselStyle+catalogueCss+setlistLayoutStyle+metaPillStyle+readableTypeStyle+customPaletteCss(state.paletteColor,currentTemplateId),escapeHtml:esc})()};
try{new MutationObserver(scheduleReadableType).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(error){console.warn('[OnlyEvent]',error)}
window.addEventListener('resize',scheduleReadableType,{passive:true});
scheduleReadableType();

function resolveLifecycleStatus(){
  if(state.eventStatusMode==='manual')return ['upcoming','live','ended'].includes(state.eventStatus)?state.eventStatus:'upcoming';
  const now=Date.now(),start=Date.parse(state.eventStartDateTime||''),end=Date.parse(state.eventEndDateTime||'');
  if(Number.isFinite(end)&&now>end)return 'ended';
  if(Number.isFinite(start)&&now>=start&&(!Number.isFinite(end)||now<=end))return 'live';
  return 'upcoming';
}
function applyLifecycleState(){
  const status=resolveLifecycleStatus();
  const eventStatusLabel=$('[data-oe-status="event"]');
  if(eventStatusLabel)eventStatusLabel.textContent=status==='live'?'活动进行中':status==='ended'?'活动已结束':'活动未开始';
  document.documentElement.classList.remove('event-status-upcoming','event-status-live','event-status-ended');
  document.documentElement.classList.add('event-status-'+status);
  const copy=$('.hero-copy');
  // Templates that render their own status already show the lifecycle label; do not add a second badge.
  if(copy&&!eventStatusLabel){
    let badge=copy.querySelector('.event-status-badge');
    if(!badge){badge=document.createElement(status==='live'?'a':'span');badge.className='event-status-badge';copy.insertBefore(badge,copy.firstChild)}
    if(status==='live'){
      if(badge.tagName!=='A'){
        const next=document.createElement('a');next.className='event-status-badge';badge.replaceWith(next);badge=next;
      }
      badge.href='#activities';badge.dataset.pageLink='activities';badge.dataset.targetMode='page';badge.textContent='活动进行中 · 查看当天日程';
    }else{
      if(badge.tagName!=='SPAN'){
        const next=document.createElement('span');next.className='event-status-badge';badge.replaceWith(next);badge=next;
      }
      badge.textContent=status==='ended'?'活动已结束':'活动未开始';
    }
  }
  const ended=status==='ended'&&mode!=='edit';
  qa('.ticket-purchase-link,.nav>.wrap>.btn').forEach(el=>{
    if(ended)el.setAttribute('hidden','');
    else el.removeAttribute('hidden');
  });
}

function applyEntryState(){
  const a=state.entryAnimation||{},loader=$('#loader');
  if(!loader)return;
  const linkedTitle=String(state.eventName||'ONLYEVENT').trim();
  const linkedDate=String(state.date||'').trim();
  const linkedLocation=String(state.location||'').trim();
  const title=String(a.titleText||linkedTitle).trim();
  const date=String(a.dateText||linkedDate).trim();
  const time=String(a.timeText||'').trim();
  const location=String(a.locationText||linkedLocation).trim();
  const ticketKey='oe-memorial-ticket:'+String(state.projectId||linkedTitle||'default');
  let ticketNo='';
  try{ticketNo=localStorage.getItem(ticketKey)||''}catch(error){console.warn('[OnlyEvent]',error)}
  if(ticketNo.length!==6){
    ticketNo=String(Math.floor(Math.random()*1000000)).padStart(6,'0');
    try{localStorage.setItem(ticketKey,ticketNo)}catch(error){console.warn('[OnlyEvent]',error)}
  }
  loader.style.setProperty('--entry-accent',String(state.theme||'#ff5f91'));
  const set=(sel,value)=>{const el=$(sel);if(el)el.textContent=value};
  const show=(sel,on)=>{const el=$(sel);if(el)el.hidden=!on};
  const photo=$('.entry-photo');
  if(photo){
    const custom=String(a.image||'').trim();
    const linked=state.templateId==='03-creator-market'?'':String(state.heroImage||'').trim();
    const kvDesktop=String(a.kvDesktop||'').trim();
    const kvMobile=String(a.kvMobile||'').trim();
    const src=state.templateId==='03-creator-market'?(kvDesktop||kvMobile):(kvDesktop||kvMobile||((a.imageMode==='custom'&&custom)?custom:(a.imageMode==='linked'?linked:custom)));
    const mobileSrc=kvMobile||src;
    const splashSrc=(mobileSrc&&typeof matchMedia==='function'&&matchMedia('(max-width:560px)').matches)?mobileSrc:src;
    photo.style.backgroundImage=splashSrc?'url("'+splashSrc.replace(/"/g,'%22')+'")':'';
    photo.classList.toggle('empty',!src);
  }
  const entryDefaults=entryDefaultsFor(state.templateId);
  set('.entry-ticket-label',String(entryDefaults.label||a.labelText||'MEMORIAL TICKET'));
  set('.entry-ticket-title',title);
  set('.entry-ticket-subtitle',String(a.subtitleText||entryDefaults.subtitle||''));
  set('.entry-ticket-date',date);
  set('.entry-ticket-time',time);
  set('.entry-ticket-location',location);
  set('.entry-serial',String(a.ticketPrefix||'NO.')+' '+ticketNo);
  show('.entry-ticket-label',a.showLabel!==false);
  show('.entry-ticket-title',a.showTitle!==false&&!!title);
  show('.entry-ticket-subtitle',!!entryDefaults.subtitle||(a.showSubtitle===true&&!!String(a.subtitleText||'').trim()));
  show('.entry-ticket-date-wrap',a.showDate!==false&&!!date);
  show('.entry-ticket-time-wrap',a.showTime===true&&!!time);
  show('.entry-ticket-location-wrap',a.showLocation!==false&&!!location);
  show('.stub-barcode',a.showBarcode!==false);
  show('.stub-code',a.showTicketNumber!==false);
  const skip=$('#skip');if(skip)skip.hidden=a.showSkip===false;
  if(state.templateId==='03-creator-market'&&!document.documentElement.classList.contains('oe-edit')){
    clearTimeout(window.__oe03EntryTimer);
    const delay=Number(a.autoSkipMs)||2000;
    window.__oe03EntryTimer=setTimeout(()=>{if(document.documentElement.classList.contains('oe-edit'))return;document.querySelector('#loader')?.classList.add('hide')},delay);
  }
}
function previewEntry({play=false}={}){
  applyEntryState();
  if(play&&needsCatalogueBook(state.templateId)&&typeof window.__oeCatalogueReplay==='function'){window.__oeCatalogueReplay();return}
  const loader=$('#loader');if(!loader)return;
  if(!play&&loader.classList.contains('entry-playing'))return;
  document.documentElement.classList.add('oe-entry-preview');
  clearTimeout(entryPreviewTimer);
  loader.classList.remove('hide','entry-playing');
  if(play){
    void loader.offsetWidth;
    loader.classList.add('entry-playing');
    const delay=entryDefaultsFor(state.templateId).delay||Math.max(900,Math.min(3200,Number(state.entryAnimation?.duration)||1800));
    entryPreviewTimer=setTimeout(()=>{
      loader.classList.remove('entry-playing');
      loader.classList.add('hide');
    },delay+500);
  }else{
    const autoSkip=Number(state.entryAnimation?.autoSkipMs)||0;
    if(autoSkip>0)entryPreviewTimer=setTimeout(()=>{if(document.documentElement.classList.contains('oe-edit'))return;loader.classList.remove('entry-playing');loader.classList.add('hide')},autoSkip);
  }
}
function hideEntryPreview(){
  document.documentElement.classList.remove('oe-entry-preview');
  $('#loader')?.classList.remove('entry-playing','hide');
}
function bindEntryTicket(){
  const loader=$('#loader'),gate=$('.gate'),skip=$('#skip');
  if(!loader||!gate||gate.dataset.oeEntryBound==='1')return;
  gate.dataset.oeEntryBound='1';
  const finish=()=>{clearTimeout(entryPreviewTimer);loader.classList.remove('entry-playing');loader.classList.add('hide')};
  const play=()=>{if(loader.classList.contains('entry-playing')){if(entryDefaultsFor(state.templateId).finishOnSecondClick)finish();return}if(mode==='preview'||document.documentElement.classList.contains('oe-entry-preview'))previewEntry({play:true})};
  gate.addEventListener('click',play);
  gate.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play()}});
  skip?.addEventListener('click',e=>{e.stopPropagation();finish()});
}

function __setlistLive(path,value){
   try{
    if(!/\.setlist$/.test(path))return;
    const parts=path.split('.');const idx=parts[1];
    const prefix=path.indexOf('schedule.')===0?'schedule-':'participation-';
    const row=document.querySelector('[data-activity-index="'+idx+'"]')||document.getElementById(prefix+idx)||document.querySelector('[data-oe-index="'+idx+'"]');if(!row)return;
    let box=row.querySelector('.bl-setlist');
    if(!box){box=document.createElement('div');box.className='bl-setlist';const host=row.querySelector('.timetable-main, .bl-set-body, .tp-activity-copy, .bd-activity-copy, .bl-activity-copy')||row;host.appendChild(box)}
    const songs=String(value||'').split(/(?=《)|[\/、,，\n]+/).map(t=>{const s=t.trim();return s?(/^《.*》$/.test(s)?s:'《'+s+'》'):''}).filter(Boolean);
    box.innerHTML=songs.map(t=>'<span>'+t.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</span>').join('');
   }catch(err){console.warn('[OnlyEvent]',err)}
 }
function paintTransitImage(){
  const el=/** @type {HTMLElement | null} */(document.querySelector('#transitMap'));
  if(!el)return;
  const src=String(state.venueMap?.transitImage||'').trim();
  el.dataset.oeImage='venueMap.transitImage';
  el.classList.toggle('empty',!src);
  el.style.backgroundImage=src?'url("'+src.replace(/"/g,'%22')+'")':'';
}
function applyState(next){
   if(next&&Array.isArray(next.socialLinks)&&/^0[5678]/.test(String(next.templateId||""))){next={...next,socialLinks:next.socialLinks.filter(x=>!/摊主|COS|报名/.test(String(x&&x.label||"")))}}
  state={...state,...next};
  customPaletteStyle.textContent=customPaletteCss(state.paletteColor,currentTemplateId);
  Object.keys(fields.fieldMap).forEach(k=>fields.applyField(k,state[k]));
  fields.extraStatePaths.forEach(k=>fields.applyField(k,state[k]));
  applyEntryState();
  applyLifecycleState();
  collections.renderCollections();
  paintTransitImage();
  participation.renderParticipation();
  renderRecap(state);
  bindEntryTicket();
  fields.markEditable();
  router.applyModules();
  router.showPage(router.getCurrentPage(),false);
  document.body.dataset.oeReady='1';
}

bindEditorEvents({
  getMode:()=>mode,getState:()=>state,setDeep,send,router,
  openGiftLightbox:collections.openGiftLightbox,qsa:qa
});

// Messages are handled one at a time, in order, because loading a template's preview is asynchronous.
let messageQueue=Promise.resolve();
let __initSession='';
window.addEventListener('message',e=>{
  if(e.origin!==ORIGIN||e.source!==parent)return;
  const m=e.data||{};
  messageQueue=messageQueue.then(()=>handleMessage(m)).catch(err=>console.error('[OnlyEvent renderer]',err));
});
async function handleMessage(m){
  if(m.type==='OE_INIT_STATE'||m.type==='OE_REPLACE_STATE')await loadTemplatePreview(m.state?.templateId||DEFAULT_TEMPLATE_ID);
  if(m.type==='OE_INIT_STATE'){
    readyAck=true;clearInterval(readyPing);
    await mountTemplate(m.state?.templateId||DEFAULT_TEMPLATE_ID);
    router.setCurrentPage(m.page||'home');
    applyState(m.state||{});
    fields.setMode(m.mode||'edit');collections.renderBooths();collections.syncCatalogueEditing?.();collections.renderCatalogueBook?.();
    if(m.mode==='preview'&&state.entryAnimation?.enabled!==false)previewEntry({play:false});
    runtime.initRuntime();
    router.showPage(router.getCurrentPage(),false);
    requestAnimationFrame(setupHomeMotion);
  }
  if(m.type==='OE_PATCH_FIELD'){setDeep(m.path,m.value);fields.applyField(m.path,m.value);
     if(__setlistLive)__setlistLive(m.path,m.value);if(m.path!=='heroImage'&&m.path!=='mobileHeroImage')applyEntryState();else{collections.renderProductSpotlight?.();collections.renderCatalogueBook?.()}if(['eventStatus','eventStatusMode','eventStartDateTime','eventEndDateTime'].includes(m.path))applyLifecycleState()}
  if(m.type==='OE_REPLACE_STATE'){await mountTemplate(m.state?.templateId||DEFAULT_TEMPLATE_ID);state=m.state||{};applyState(state);collections.renderCollections();collections.renderGuide();runtime.initRuntime();requestAnimationFrame(setupHomeMotion)}
  if(m.type==='OE_SET_MODE'){
    fields.setMode(m.mode);collections.renderBooths();collections.syncCatalogueEditing?.();collections.renderCatalogueBook?.();
    if(m.mode==='preview'&&state.entryAnimation?.enabled!==false)previewEntry({play:false});
    else if(m.mode!=='preview')hideEntryPreview();
    applyLifecycleState();
    collections.renderCollections();
    collections.renderProductSpotlight?.();
    participation.renderParticipation();
    fields.markEditable();
    router.applyModules();
    router.showPage(router.getCurrentPage(),false);
    requestAnimationFrame(setupHomeMotion);
    send({type:'OE_INIT_ACK',session:m.session});
  }
    if(m.type==='OE_CROP_ACTIVE'){
    document.getAnimations().forEach(animation=>{try{m.active?animation.pause():animation.play()}catch(error){console.warn('[OnlyEvent]',error)}});
    document.documentElement.classList.toggle('oe-crop-active',!!m.active);
  }
  if(m.type==='OE_PREVIEW_ENTRY')previewEntry({play:!!m.play});
  if(m.type==='OE_HIDE_ENTRY_PREVIEW')hideEntryPreview();
  if(m.type==='OE_SHOW_PAGE'){router.showPage(m.page||'home');requestAnimationFrame(setupHomeMotion)}
  if(m.type==='OE_EXPORT_HTML')buildStandaloneHtml().then(html=>send({type:'OE_EXPORT_HTML_RESULT',html})).catch(err=>console.error('[OnlyEvent export]',err));
 if(m.type==='OE_BLUR'){try{if(document.activeElement instanceof HTMLElement)document.activeElement.blur()}catch(e){console.warn('[OnlyEvent]',e)}}
 if(m.type==='OE_SAVE_SELECTION'){try{const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed){window.__oeSel=s.getRangeAt(0).cloneRange()}}catch(e){console.warn('[OnlyEvent]',e)}}
 if(m.type==='OE_RESTORE_SELECTION'){try{const r=window.__oeSel;if(!r)return;const node=r.commonAncestorContainer;const host=node instanceof Element?node:node.parentElement;const ed=host?.closest('[contenteditable="true"]');if(ed instanceof HTMLElement)ed.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){console.warn('[OnlyEvent]',e)}}
}
// Synchronize native browser Back/Forward with the in-page router.
window.addEventListener('popstate',()=>{
  const requested=decodeURIComponent((location.hash||'#home').slice(1)||'home');
  const page=requested==='home'||router.isStandalonePage(requested)?requested:'home';
  router.showPage(page,false);
  window.scrollTo({top:0,left:0,behavior:'auto'});
  requestAnimationFrame(setupHomeMotion);
});
// The iframe can start before the parent has installed its message listener.
// Re-send readiness until the parent acknowledges by sending OE_INIT_STATE.
let readyAck=false;
const sendReady=()=>{if(!readyAck)send({type:'OE_READY'})};
const readyPing=setInterval(sendReady,250);
setTimeout(()=>clearInterval(readyPing),30000);
sendReady();



/* PAGE TOP and #top links must scroll the preview iframe, not the outer editor */
try{
 const __oeTopScroll=e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href="#top"],.bd-top');if(!a)return;e.preventDefault();window.scrollTo({top:0,left:0,behavior:'auto'});try{history.replaceState(null,'',location.pathname+location.search)}catch(err){console.warn('[OnlyEvent]',err)}};
 document.addEventListener('click',__oeTopScroll,true);
}catch(e){console.warn('[OnlyEvent]',e)}

/* activity day tabs must work in the editor preview too */
document.addEventListener('click',(e)=>{
 const target=e.target instanceof Element?e.target:null;
 const tab=target?.closest('#activities .activity-day-tabs [data-activity-day]');
 if(!(tab instanceof HTMLElement))return;
 e.preventDefault();
 const day=tab.dataset.activityDay||'';
 document.querySelectorAll('#activities .activity-day-tabs [data-activity-day]').forEach(x=>x.classList.toggle('active',x===tab));
 document.querySelectorAll('#activities [data-activity-day]:not(.activity-day-tabs [data-activity-day])').forEach(r=>{if(!(r instanceof HTMLElement))return;r.hidden=!!day&&r.dataset.activityDay!==day});
},true);

try{
 const __fixTouchTargets=()=>{
  if(!(innerWidth<=820||matchMedia('(pointer:coarse)').matches))return;
  document.querySelectorAll('.mobile-dock a').forEach(a=>{if(!(a instanceof HTMLElement))return;if(a.getBoundingClientRect().width<44)a.style.setProperty('min-width','44px','important');});
 };
 new MutationObserver(__fixTouchTargets).observe(document.body,{childList:true,subtree:true});
 setTimeout(__fixTouchTargets,400);setTimeout(__fixTouchTargets,1500);
}catch(e){console.warn('[OnlyEvent]',e)}


