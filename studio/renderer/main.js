import {applyReadableType,watchReadableType} from './readable-type.js';
import {composeRuntimeStyles} from './runtime-style-cascade.js';
import {refreshPublication} from './publication.js';
import {resolveLifecycleStatus} from './lifecycle.js';
// @ts-check
/* 不同活动类型用不同的“指南”叫法 */
document.documentElement.dataset.oeGuideLabel = guideLabelFor(document.documentElement.dataset.oeTemplate || new URLSearchParams(location.search).get('template') || '');
import {renderRecap} from '/studio/renderer/recap.js';
import {DEFAULT_TEMPLATE_ID} from '../templates/template-meta.js';
import {getTemplatePreview,loadTemplatePreview} from '/studio/templates/preview-registry.js';
import {qs as $,qsa as qa,escapeHtml as esc} from '/studio/renderer/utils.js';
import {applyProjectCommand,setProjectField} from '/studio/shared/project-commands.js';
import {runtimeGuestStyle,runtimeTailStyle,runtimeSuffixStyle,templateRuntimeStyle,templateActivityStyle,templateSharedStyle} from '/studio/renderer/runtime-style.js';
import {guideLabelFor,entryDefaultsFor,needsCatalogueBook,needsComponentAdapters,needsMobileTemplateCss} from '/studio/renderer/template-style-plan.js';
import {loadComponentAdapters} from '/studio/renderer/ip-only-component-adapters-lazy.js';
import {loadCatalogueBook} from '/studio/renderer/catalogue-book-lazy.js';
import {customPaletteCss} from '/studio/renderer/custom-palette.js';
import {activityLayoutFixStyle} from '/studio/renderer/activity-layout-fix.js';
import {createCollections} from '/studio/renderer/collections.js';
import {getDirectoryController} from '/studio/renderer/directory-controller.js';
import {createParticipation} from '/studio/renderer/participation.js';
import {createRouter} from '/studio/renderer/router.js';
import {createFields} from '/studio/renderer/fields.js';
import {createRuntime} from '/studio/renderer/runtime.js';
import {bindEditorEvents} from '/studio/visitor/generated/editor-bridge.js';
import {validateRendererContext} from '/studio/renderer/context.js';
import {mapCarouselStyle} from '/studio/renderer/map-carousel.js';
import {mobileFixesStyle} from '/studio/renderer/runtime-style/mobile-fixes.js';
import {setupHomeMotion as createHomeMotion} from '/studio/renderer/home-motion.js';
import {createPageRenderer} from './page-renderer.js';
import {createPageStateRenderer} from './page-state-renderer.js';
import {visitorSnapshot} from '/studio/shared/visitor-snapshot.js';
import {createModeHandoffStore,EDIT_CONTEXT_KEY} from './mode-handoff.js';

try{history.scrollRestoration='manual'}catch(error){console.warn('[OnlyEvent]',error)}


const ORIGIN=location.origin;
const visitorOnly=new URLSearchParams(location.search).get('visitorPreview')==='1';
const handoffStore=createModeHandoffStore({sessionStorage:window.sessionStorage,parent:window.parent,slot:window.frameElement?.id||'liveFrame'});
let state={},mode='edit',entryPreviewTimer=0;
const send=m=>parent.postMessage(m,ORIGIN);
const runtimeWindow=/** @type {Window & typeof globalThis & {__oeRenderLoadId?:number}} */(window);
runtimeWindow.__oeRenderLoadId=(runtimeWindow.__oeRenderLoadId||0)+1;

/* Template 02 homepage reveal: one observer, one animation path.
   Replaces legacy conflicting CSS view-timeline rules. */
let oeMotionObserver=null;
function setupHomeMotion(){
  if(visitorOnly)return;
  if(state?.presentationProfile?.guestHome!==true)return;
  if(oeMotionObserver)oeMotionObserver.disconnect();
  oeMotionObserver=createHomeMotion(document);
}
const pageRenderer=createPageRenderer({visitorOnly});
// Wait for OE_INIT_STATE before mounting any template. Rendering the default here
// flashes Template 01 before the Studio sends the chosen Template 02.
const setDeep=(path,value)=>setProjectField(state,path,value);

/** @type {import('./context.js').RendererContext} */
const rendererContext=validateRendererContext({
  qs:$,
  qsa:qa,
  escapeHtml:esc,
  getState:()=>state,
  getMode:()=>mode
});

if(!visitorOnly)setInterval(()=>{if(mode==='preview')refreshPublication()},30000);
const collections=createCollections({...rendererContext,send,interactive:!visitorOnly});
const participation=createParticipation({...rendererContext,send,interactive:!visitorOnly});
const router=createRouter({...rendererContext,renderParticipation:participation.renderParticipation,onPageNavigate:page=>{scheduleReadableType();send({type:'OE_PAGE_NAVIGATED',page})}});
  try{window.__oeRouter=router}catch(error){console.warn('[OnlyEvent]',error)}
const fields=createFields({...rendererContext,setModeState:next=>{mode=next},setDeep,renderTickets:collections.renderTickets});
const runtime=createRuntime(rendererContext);
const scheduleReadableType=visitorOnly?()=>{}:watchReadableType(applyReadableType);
async function buildStandaloneHtml(){
  applyReadableType();
  const core=await pageRenderer.loadCoreCss();
  const {createStandaloneExporter}=await import('/studio/renderer/export.js');
  return createStandaloneExporter({
    getState:()=>state,
    previewStyle:core+pageRenderer.getMountedCss(),
    runtimeExtraStyle:customPaletteCss(state.paletteColor,pageRenderer.getCurrentTemplateId()),
    escapeHtml:esc
  })();
}
scheduleReadableType();

const pageState=createPageStateRenderer({getState:()=>state,setState:next=>{state=next},getMode:()=>mode,fields,collections,participation,router,renderRecap,pageRenderer,visitorOnly,bindEntry:()=>{if(!visitorOnly)bindEntryTicket()}});
const {applyLifecycleState,applyEntryState,paintTransitImage,applyState}=pageState;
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
if(!visitorOnly)bindEditorEvents({
  getMode:()=>mode,getState:()=>state,setDeep,send,router,
  openGiftLightbox:collections.openGiftLightbox,qsa:qa
});

function revealDirectoryItem(view,id,reset){
  const products=view==='products';
  const find=()=>[...document.querySelectorAll(products?'[data-directory-card][data-kind="product"]':'[data-directory-card][data-kind="booth"]')]
    .find(card=>String(products?card.dataset.productId:card.dataset.boothId)===String(id));
  router.showPage('booths');
  requestAnimationFrame(()=>{
    const current=find();
    const box=/** @type {any} */ (document.querySelector('#booths .booth-directory-rich'));
    if(current&&!current.hidden&&current.getClientRects().length){current.scrollIntoView({behavior:'smooth',block:'center'});return}
    if(box)getDirectoryController(box)?.reveal({view:products?'products':'booths',id:String(id??''),reset:reset===true});
  });
}

// Messages are handled one at a time, in order, because loading a template's preview is asynchronous.
let messageQueue=Promise.resolve();
let __initSession='';
window.addEventListener('message',e=>{
  if(e.origin!==ORIGIN||e.source!==parent)return;
  const m=e.data||{};
  messageQueue=messageQueue.then(()=>handleMessage(m)).catch(err=>console.error('[OnlyEvent renderer]',err));
});
async function handleMessage(m){
  if(m.type==='OE_INIT_STATE'||m.type==='OE_REPLACE_STATE'){
    const id=m.state?.templateId||DEFAULT_TEMPLATE_ID;
    await loadTemplatePreview(id);
    // postMessage gives the renderer its own copy, independent of editable content.
    if(m.state&&m.state.presentationProfile?.clearLegacyBoothStreets===true){
      m.state.streets=[];
      for(const booth of m.state.booths||[])delete booth.street;
    }
    if(m.state&&m.state.presentationProfile?.wideHero===true)m.state.heroDisplayMode='wide';
  }
  if(m.type==='OE_INIT_STATE'){
    readyAck=true;clearInterval(readyPing);
    await pageRenderer.mountTemplate(m.state?.templateId||DEFAULT_TEMPLATE_ID,m.state);
    fields.prepareTitleBindings();
    router.setCurrentPage(m.page||'home');
    fields.setMode(m.mode||'edit');
    applyState(m.state||{});
    collections.renderBooths();collections.syncCatalogueEditing?.();collections.renderCatalogueBook?.();
    if(!visitorOnly&&m.mode==='preview'&&state.entryAnimation?.enabled!==false)previewEntry({play:false});
    if(!visitorOnly)runtime.initRuntime();
    router.showPage(router.getCurrentPage(),false);
    requestAnimationFrame(setupHomeMotion);
    const snapshot=visitorOnly?visitorSnapshot(state,resolveLifecycleStatus(state)):null;
    send({type:'OE_INIT_ACK',session:m.session,...(snapshot?snapshot:{})});
  }
  if(m.type==='OE_PATCH_FIELD'){
    state=applyProjectCommand(state,m);
    fields.applyField(m.path,m.value);
    if(__setlistLive)__setlistLive(m.path,m.value);
    if(m.path!=='heroImage'&&m.path!=='mobileHeroImage')applyEntryState();
    else{
      collections.renderProductSpotlight?.();
      collections.renderCatalogueBook?.();
    }
    const lifecycleField=['eventStatus','eventStatusMode','eventStartDateTime','eventEndDateTime','ticketUrl'].includes(m.path);
    if(lifecycleField||m.path==='ticketLinkLabel')collections.renderCatalogueBook?.();
    if(lifecycleField||/^tickets\.\d+\.image$/.test(m.path))applyLifecycleState();
  }
  if(m.type==='OE_REPLACE_STATE'){
    await pageRenderer.mountTemplate(m.state?.templateId||DEFAULT_TEMPLATE_ID,m.state);
    fields.prepareTitleBindings();
    state=applyProjectCommand(state,m);
    applyState(state);
    if(!visitorOnly)runtime.initRuntime();
    requestAnimationFrame(setupHomeMotion);
  }
  if(m.type==='OE_SET_MODE'){
    if(m.mode==='preview'&&!visitorOnly){switchFrameMode('preview');return;}
    if(m.mode==='edit'&&visitorOnly){switchFrameMode('edit');return;}
    fields.setMode(m.mode);collections.renderBooths();collections.syncCatalogueEditing?.();collections.renderCatalogueBook?.();
    if(m.mode==='preview'&&state.entryAnimation?.enabled!==false)previewEntry({play:false});
    else if(m.mode!=='preview')hideEntryPreview();
    collections.renderCollections();
    applyLifecycleState();
    collections.renderProductSpotlight?.();
    participation.renderParticipation();
    fields.markEditable();
    router.applyModules();
    router.showPage(router.getCurrentPage(),false);
    requestAnimationFrame(setupHomeMotion);
  }
    if(m.type==='OE_CROP_ACTIVE'){
    document.getAnimations().forEach(animation=>{try{m.active?animation.pause():animation.play()}catch(error){console.warn('[OnlyEvent]',error)}});
    document.documentElement.classList.toggle('oe-crop-active',!!m.active);
  }
  if(m.type==='OE_PREVIEW_ENTRY')previewEntry({play:!!m.play});
  if(m.type==='OE_HIDE_ENTRY_PREVIEW'){
    hideEntryPreview();
    handoffStore.update({entryHidden:true});
  }
  if(m.type==='OE_SHOW_PAGE'){router.showPage(m.page||'home');requestAnimationFrame(setupHomeMotion)}
  if(m.type==='OE_REVEAL_DIRECTORY')revealDirectoryItem(m.view==='products'?'products':'booths',m.id,true);
  if(m.type==='OE_EXPORT_HTML')buildStandaloneHtml().then(html=>send({type:'OE_EXPORT_HTML_RESULT',html})).catch(err=>console.error('[OnlyEvent export]',err));
 if(m.type==='OE_BLUR'){try{if(document.activeElement instanceof HTMLElement)document.activeElement.blur()}catch(e){console.warn('[OnlyEvent]',e)}}
 if(m.type==='OE_SAVE_SELECTION'){try{const s=getSelection();if(s&&s.rangeCount&&!s.isCollapsed){window.__oeSel=s.getRangeAt(0).cloneRange()}}catch(e){console.warn('[OnlyEvent]',e)}}
 if(m.type==='OE_RESTORE_SELECTION'){try{const r=window.__oeSel;if(!r)return;const node=r.commonAncestorContainer;const host=node instanceof Element?node:node.parentElement;const ed=host?.closest('[contenteditable="true"]');if(ed instanceof HTMLElement)ed.focus({preventScroll:true});const s=getSelection();s.removeAllRanges();s.addRange(r)}catch(e){console.warn('[OnlyEvent]',e)}}
}
// Synchronize native browser Back/Forward with the in-page router.
if(!visitorOnly)window.addEventListener('popstate',()=>{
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

function switchFrameMode(nextMode){
  const page=(()=>{try{return router.getCurrentPage()||'home'}catch{return 'home'}})();
  const scrollY=Math.round(window.scrollY||0);
  let editContext=null;
  try{
    if(nextMode==='preview'){
      editContext=captureFocusContext();
      sessionStorage.setItem(EDIT_CONTEXT_KEY,JSON.stringify(editContext));
    }else{
      const rawEdit=sessionStorage.getItem(EDIT_CONTEXT_KEY);
      if(rawEdit){editContext=JSON.parse(rawEdit);sessionStorage.removeItem(EDIT_CONTEXT_KEY)}
    }
  }catch(error){console.warn('[OnlyEvent]',error);return}
  const handoff={state,mode:nextMode,page,scrollY,entryHidden:false,editContext};
  const stored=!!handoffStore.write(handoff);
  if(!stored)return;
  const url=new URL(location.href);
  if(nextMode==='preview')url.searchParams.set('visitorPreview','1');else url.searchParams.delete('visitorPreview');
  if(page&&page!=='home')url.hash='#'+page;else url.hash='';
  setTimeout(()=>location.replace(url.href),0);
}
function focusPath(el){
  if(!(el instanceof Element))return '';
  if(el.dataset?.oeField)return '[data-oe-field="'+CSS.escape(el.dataset.oeField)+'"]';
  if(el.id)return '#'+CSS.escape(el.id);
  const parts=[];
  for(let node=el;node&&node!==document.body;node=node.parentElement){
    const index=[...node.parentElement.children].indexOf(node)+1;
    parts.unshift(node.tagName.toLowerCase()+':nth-of-type('+index+')');
  }
  return parts.length?'body>'+parts.join('>'):'';
}
function captureFocusContext(){
  const el=document.activeElement;
  if(!(el instanceof HTMLElement)||el===document.body)return null;
  const path=focusPath(el);
  if(!path)return null;
  let selection=null;
  if(el.isContentEditable){
    const sel=getSelection();
    if(sel&&sel.rangeCount&&el.contains(sel.anchorNode)&&el.contains(sel.focusNode)){
      const range=sel.getRangeAt(0);
      const beforeStart=document.createRange();beforeStart.selectNodeContents(el);beforeStart.setEnd(range.startContainer,range.startOffset);
      const beforeEnd=document.createRange();beforeEnd.selectNodeContents(el);beforeEnd.setEnd(range.endContainer,range.endOffset);
      selection={start:beforeStart.toString().length,end:beforeEnd.toString().length};
    }
  }else if('selectionStart' in el){
    const field=/** @type {HTMLInputElement | HTMLTextAreaElement} */(el);
    selection={start:Number(field.selectionStart||0),end:Number(field.selectionEnd||0),direction:field.selectionDirection||'none'};
  }
  return {path,selection};
}
function restoreFocusContext(context){
  if(!context?.path)return;
  const el=document.querySelector(context.path);
  if(!(el instanceof HTMLElement))return;
  try{el.focus({preventScroll:true})}catch{el.focus()}
  const sel=context.selection;
  if(!sel)return;
  try{
    if(el.isContentEditable){
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      let node,total=0,startNode=null,endNode=null,startOffset=0,endOffset=0;
      while((node=walker.nextNode())){
        const next=total+node.nodeValue.length;
        if(!startNode&&sel.start<=next){startNode=node;startOffset=Math.max(0,sel.start-total)}
        if(!endNode&&sel.end<=next){endNode=node;endOffset=Math.max(0,sel.end-total);break}
        total=next;
      }
      if(startNode&&endNode){
        const range=document.createRange();range.setStart(startNode,startOffset);range.setEnd(endNode,endOffset);
        const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
      }
    }else if('setSelectionRange' in el&&typeof sel.start==='number'){
      const field=/** @type {HTMLInputElement | HTMLTextAreaElement} */(el);
      field.setSelectionRange(sel.start,sel.end,sel.direction||'none');
    }
  }catch(error){console.warn('[OnlyEvent]',error)}
}
try{
  const handoff=handoffStore.consume();
  if(handoff?.state){
      messageQueue=messageQueue.then(()=>handleMessage({type:'OE_INIT_STATE',state:handoff.state,mode:handoff.mode||'preview',page:handoff.page||'home'})).then(async()=>{
        if(handoff.mode==='preview'&&visitorOnly){
          const {mountVisitor}=await import('/studio/visitor/generated/visitor-core.js');
          const visitorWindow=/** @type {Window & typeof globalThis & {__oePreviewRuntime?: {ready: Promise<unknown>, destroy: () => void}}} */(window);
          const snapshot=visitorSnapshot(state,resolveLifecycleStatus(state));
          visitorWindow.__oePreviewRuntime=mountVisitor({root:document,document:snapshot.state,eventStatus:snapshot.eventStatus});
          await visitorWindow.__oePreviewRuntime.ready;
          if(handoff.entryHidden)hideEntryPreview();
          document.body.dataset.oeReady='1';
          window.dispatchEvent(new Event('oe-visitor-ready'));
        }
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          try{window.scrollTo(0,Number(handoff.scrollY)||0)}catch{}
          if(handoff.mode==='edit'&&handoff.editContext)restoreFocusContext(handoff.editContext);
        }));
      }).catch(error=>console.error('[OnlyEvent renderer]',error));
  }
}catch(error){console.warn('[OnlyEvent]',error)}



/* PAGE TOP and #top links must scroll the preview iframe, not the outer editor */
try{
 const __oeTopScroll=e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href="#top"],.bd-top');if(!a)return;e.preventDefault();window.scrollTo({top:0,left:0,behavior:'auto'});try{history.replaceState(null,'',location.pathname+location.search)}catch(err){console.warn('[OnlyEvent]',err)}};
 if(!visitorOnly)document.addEventListener('click',__oeTopScroll,true);
}catch(e){console.warn('[OnlyEvent]',e)}
