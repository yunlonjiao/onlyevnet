import {createCanvasActions} from '/studio/editor/studio-canvas-actions.js';
import {bindHistoryRestore} from '/studio/editor/studio-history-restore.js';
import {socialPlatformName as guestPlatformName} from '/studio/shared/social-platform.js';
import {setStudioDevice,setStudioPreviewChrome} from '/studio/editor/studio-controls.js';
import {createProjectStore} from '/studio/editor/studio-project-store.js';
import {loadStudioCropper,createStudioCropper} from '/studio/editor/studio-crop.js';
import {createCropperController} from '/studio/editor/studio-cropper-controller.js';
import {createCanvasFrame} from '/studio/editor/studio-canvas-frame.js';
import {uid,fitTextarea,fitMobileInspectorTextareas,cleanValue} from '/studio/editor/studio-text-utils.js';
import {createPreviewFrame} from '/studio/editor/studio-preview-frame.js';
import {createImageSlotController} from '/studio/editor/studio-image-slot-controller.js';
import {createInspectorShell} from '/studio/editor/studio-inspector-shell.js';
import {createShareRecap} from '/studio/editor/studio-share-recap.js';
import {createCollectionMediaActions} from '/studio/editor/studio-collection-media-actions.js';
import {createPageNavigation} from '/studio/editor/studio-page-navigation.js';
import {createMobileRuntime} from '/studio/editor/studio-mobile-runtime.js';
import {bindRendererMessages} from '/studio/editor/studio-renderer-messages.js';
import {renderInspector,syncStudioIdentity as renderStudioIdentity} from '/studio/editor/studio-chrome.js';
import {ensureCloudProjectFor,uploadCloudImage,PROMO_CHANNELS} from '/studio/publisher.js';
import {createDraftSession} from '/studio/editor/studio-draft-session.js';
import {createStudioPublishing} from '/studio/editor/studio-publishing.js';
import {CUSTOM_PAGE_LAYOUTS} from '/studio/editor/studio-constants.js';
import {esc} from '/studio/editor/studio-format.js';
import {writeProjectState,writeJson} from '/studio/editor/studio-storage.js';
import {upsertAdminProject} from '/studio/editor/studio-admin-cache.js';
import {createToast} from '/studio/editor/studio-toast.js';
import {guideLabelFor} from '/studio/editor/studio-guide-label.js';
import {createCroppedImageStore} from '/studio/editor/studio-cropped-image.js';
import {createContentManagerMeta} from '/studio/editor/studio-content-manager.js';
import {GUIDE_PRESETS,PARTICIPATION_PRESETS,CUSTOM_PAGE_PRESETS} from '/studio/editor/studio-presets.js';
import {PAGE_CONTENT_CONFIG} from '/studio/editor/studio-page-content.js';
import {collectionStudioPageFor} from '/studio/editor/studio-collection-page.js';
import {customPagePreset} from '/studio/editor/studio-custom-page.js';
import {customPageNavHtml} from '/studio/editor/studio-custom-page-nav-html.js';
import {collectionMeta} from '/studio/editor/studio-collection-meta.js';
import {participationInspectorFields} from '/studio/editor/studio-participation-fields.js';
import {qrSvg} from '/studio/editor/studio-qr.js';
import {cleanupDeletedReferencesIn} from '/studio/editor/studio-reference-cleanup.js';
import {initDeviceControls} from '/studio/editor/studio-device.js';
import {createBannerInspector,createTrafficInspector} from '/studio/editor/studio-page-inspectors.js';
import {createOptionalPageInspector} from '/studio/editor/studio-optional-page.js';
import {createFieldInspector} from '/studio/editor/studio-field-inspector.js';
import {createPageTool} from '/studio/editor/studio-page-tool.js';
import {createCollectionPanel} from '/studio/editor/studio-collection-panel.js';
import {createItemMutations} from '/studio/editor/studio-item-mutations.js';
import {createStreetManager} from '/studio/editor/studio-street-manager.js';
import {createEntryAnimationInspector} from '/studio/editor/studio-entry-animation.js';
import {createImageInspector} from '/studio/editor/studio-image-inspector.js';
import {bindStudioScale} from '/studio/editor/studio-scale.js';
import {loadStudioBoot} from '/studio/editor/studio-boot.js';
import {openStudioPreviewTab} from '/studio/editor/studio-preview-tab.js';
import {createInspectorStateInput} from '/studio/editor/studio-inspector-input.js';
import {bindLegacyPanelCleanup} from '/studio/editor/studio-legacy-panels.js';
import {createCanvasSelection} from '/studio/editor/studio-canvas-selection.js';
import {blobToDataUrl} from '/studio/editor/studio-blob.js';
import {imageSlotConfigBaseFor} from '/studio/editor/studio-image-slot-config.js';
import {markBoot} from '/studio/editor/boot-state.js';
import {inspectorChunks,lazyInspector} from '/studio/editor/inspector-chunks.js';
// @ts-ignore -- injected only in the production shell
const productionAssets=window.__OE_PROD_ASSETS__;
import {resolveImageSlotConfig} from '/studio/editor/studio-image-slot-resolve.js';
import {downloadSvg} from '/studio/editor/studio-canvas-download.js';
import {createContentCounts} from '/studio/editor/studio-content-counts.js';
import {pageContentItems} from '/studio/editor/studio-page-nav.js';
import {pageNavHtml} from '/studio/editor/studio-page-nav-html.js';
import {collectionArrayFor,collectionPathFor} from '/studio/editor/studio-collection.js';
import {extraInspectorHtml} from '/studio/editor/studio-extra-inspector.js';
import {itemInspectorHeadHtml,itemFieldsHtml,isItemLongField,itemActionsHtml} from '/studio/editor/studio-item-inspector-html.js';
import {itemMediaPanels} from '/studio/editor/studio-item-media-html.js';
import {createModuleControls} from '/studio/editor/studio-module-controls.js';
import {setPageContentActive} from '/studio/editor/studio-page-content-active.js';
import {customPageKey, customPageByKey as findCustomPage, pageLabel as pageLabelFor, customPageIndex as pageIndexFor} from '/studio/editor/studio-page-label.js';
bindStudioScale();
const $=s=>document.querySelector(s);
const shellTemplate=$('#studioShellTemplate');
if(shellTemplate&&!$('.studio-shell')){document.body.insertBefore(shellTemplate.content.cloneNode(true),shellTemplate);shellTemplate.remove()}
function renderCustomPageRows(){return ensureCustomPages().then(x=>x.renderCustomPageRows())}
function openCustomPageCreator(){return ensureCustomPages().then(x=>x.openCustomPageCreator())}
function openCustomPageSettings(pageId){return ensureCustomPages().then(x=>x.openCustomPageSettings(pageId))}
function openCustomPageItemsManager(pageId,selectedIndex=-1){return ensureCustomPages().then(x=>x.openCustomPageItemsManager(pageId,selectedIndex))}
function openCustomPageItemInspector(pageId,index){return ensureCustomPages().then(x=>x.openCustomPageItemInspector(pageId,index))}
function customPageFieldLabels(page){return customPagePreset(page)}
const canvas=$('#canvas'),inspector=$('#inspector'),saveState=$('#saveState'),toastEl=$('#toast');
const canvasFrame=createCanvasFrame(canvas),fitCanvasFrame=canvasFrame.fit;
const previewFrame=createPreviewFrame({canvas,fitCanvasFrame,origin:location.origin});
const boot=await loadStudioBoot();
const {activeTemplate,projectId,embedPreview,STORAGE,ORIGIN,hasSavedProject,storagePending,cloudBoot}=boot;
let state=boot.state;
let publishRecord=boot.publishRecord;
let preview=embedPreview,currentPage='home';
const toast=createToast(toastEl);
function syncStudioIdentity(){renderStudioIdentity(activeTemplate,state.eventName)}
function syncAdminProject(extra={}){
 upsertAdminProject({projectId,templateId:activeTemplate.id,name:state.eventName,extra});
}
const collectionMedia=createCollectionMediaActions({
 getState:()=>state,checkpoint,commit:(...args)=>projectStore.commit(...args),uid,getItemMutations:()=>itemMutations,
 openProduct:openProductInspector,openBoothProducts:openBoothProductManager,getImageInspectorUi:()=>imageInspectorUi,openHeroTitleInspector,isTitleInspectorPath:path=>path==='heroImage'&&activeTemplate.presentationProfile?.heroTitleInspector!==false&&!activeTemplate.editor?.bannerOnly,
 inspector,$,setDeep,cleanupDeletedReferencesIn,escapeHtml:esc,guideLabelText,customPageKey,guestPlatformName,collectionArrayFor,collectionPathFor,extraInspectorHtml
});
const collectionArray=collectionMedia.collectionArray;
const collectionPath=collectionMedia.collectionPath;
const extraInspector=collectionMedia.extraInspector;
const moveBoothProduct=collectionMedia.moveBoothProduct;
const addBoothProduct=collectionMedia.addBoothProduct;
const cleanupDeletedReferences=collectionMedia.cleanupDeletedReferences;
const mutateItem=collectionMedia.mutateItem;
const moreMapsMarkup=collectionMedia.moreMapsMarkup;
const bindMoreMaps=collectionMedia.bindMoreMaps;
const openImageInspector=collectionMedia.openImageInspector;

const syncContentCounts=createContentCounts({collectionArray,getState:()=>state});
// Signed-in organizers also keep each project in the Worker (D1), so it follows them across devices.
const {save:saveImpl,cloudSyncAvailable,syncToCloud}=createDraftSession({
  boot,$,getState:()=>state,saveState,toast,syncContentCounts,syncStudioIdentity,syncAdminProject,
  apply:config=>{checkpoint();projectStore.replace(config);renderCustomPageRows();historyRestore.clear();setStudioPage('home')}
});
function save(){saveImpl()}
const projectStore=createProjectStore({getState:()=>state,replaceState:next=>{state=next},save,send,syncContentCounts});
const storeCroppedImageImpl=createCroppedImageStore({
  cloudAvailable:cloudSyncAvailable, getTemplateId:()=>activeTemplate.id, getProjectId:()=>projectId, getEventName:()=>state.eventName,
  ensureCloudProjectFor, uploadCloudImage, toast, blobToDataUrl
});
async function storeCroppedImage(blob){return storeCroppedImageImpl(blob)}
function openItemInspector(collection,index){return ensureSelectionInspectors().then(x=>x.itemInspectorUi.open(collection,index))}
function openProductInspector(boothIndex,productIndex,opts){return ensureSelectionInspectors().then(x=>x.productUi.product(boothIndex,productIndex,opts))}
function openBoothProductManager(boothIndex){return ensureSelectionInspectors().then(x=>x.productUi.booth(boothIndex))}

function openCollectionManager(collection,index=-1,inspect=true){panelUi.openCollectionManager(collection,index,inspect)}

function checkpoint(){historyRestore.checkpoint()}
function setDeep(path,value){projectStore.set(path,value)}
function getDeep(path){return path.split('.').reduce((o,k)=>o?.[/^\d+$/.test(k)?Number(k):k],state)}
function send(message){previewFrame.send(message)}
const inspectorShell=createInspectorShell({inspector,escapeHtml:esc,fitMobileInspectorTextareas,renderInspector});
const setInspector=inspectorShell.setInspector;
const showInspectorEmpty=inspectorShell.showEmpty;
const setWorkspace=inspectorShell.setWorkspace;

const moduleLabels={booths:'摊位',activities:'活动',guests:'嘉宾',guide:guideLabelText()};
function customPageByKey(key){return findCustomPage(state.customPages||[],key)}
function pageLabel(key){return pageLabelFor(key,state.customPages||[],moduleLabels)}
function customPageIndex(id){return pageIndexFor(state.customPages||[],id)}

const contentManagerMeta=createContentManagerMeta({getState:()=>state,pageLabel,guideLabelText});

function guideLabelText(){return guideLabelFor(activeTemplate?.id||'')}
function collectionStudioPage(collection){return collectionStudioPageFor(collection,{currentPage,templateId:activeTemplate.id})}

function openOptionalPageInspector(key){optionalPageUi.open(key)}
function openHeroTitleInspector(){return ensurePageInspectors().then(x=>x.hero())}
function openLifecycleInspector(){return ensurePageInspectors().then(x=>x.lifecycle())}
function openAddressInspector(){return ensurePageInspectors().then(x=>x.address())}
function openTicketSettingsInspector(){return ensurePageInspectors().then(x=>x.ticket())}

function openBannerInspector(){bannerInspectorUi.open()}
function openTrafficInspector(){trafficInspectorUi.open()}
function openEntryAnimationInspector(){entryAnimationUi.open()}
function openStreetManager(){streetUi.open()}
function openPageTool(tool){pageTool(tool)}
const pageNavigation=createPageNavigation({
 $,getState:()=>state,getCurrentPage:()=>currentPage,setCurrentPage:page=>{if(page!==currentPage)historyRestore.clear();currentPage=page},getTemplate:()=>activeTemplate,pageLabel,customPageByKey,pageContentItems,PAGE_CONTENT_CONFIG,pageNavHtml,customPageNavHtml,escapeHtml:esc,syncContentCounts,openCustomPageItemsManager,openCollectionManager,openPageTool,send,checkpoint,commit:projectStore.commit,syncModuleControls:()=>syncModuleControls(),guestPageFallsBackHome:()=>state.presentationProfile?.guestHome===true
});
const renderPageContentNav=pageNavigation.renderPageContentNav;
const syncStudioPageUI=pageNavigation.syncStudioPageUI;
const setStudioPage=pageNavigation.setStudioPage;
const bindModuleControls=pageNavigation.bindModuleControls;
const syncCanvasSelection=createCanvasSelection({
 getState:()=>state,
 getTemplate:()=>activeTemplate,
 syncStudioPageUI,
 setPageContentActive,
 collectionStudioPage,
 guestsPage:()=>state.presentationProfile?.guestHome===true?'home':'guests'
});

bindRendererMessages({
 origin:ORIGIN,
 getFrame:()=>previewFrame.frame,
 isReady:()=>previewFrame.ready,
 markReady:()=>{previewFrame.markReady();markBoot('renderer-ready')},
 getState:()=>state,
 send,
 getPreview:()=>preview,
 getPage:()=>currentPage,
 toast,
 ...createCanvasActions({
   $,inspector,getPage:()=>currentPage,setWorkspace,syncStudioPageUI,renderPageContentNav,showInspectorEmpty,
   syncCanvasSelection,checkpoint,setDeep,openFieldInspector,openBannerInspector,openImageInspector,
   bannerOnly:activeTemplate.editor?.bannerOnly,openCustomPageSettings,openCustomPageItemsManager,
   openCustomPageItemInspector,collectionStudioPage,openCollectionManager,openProductInspector,
   clearSelection:()=>historyRestore.clear()
 }),
 onExport:html=>publishing.onExport(html)
});

const bindInspectorStateInput=createInspectorStateInput({checkpoint,setDeep,send});

/* ---- live updates and recap ---- */
const recapDialog=$('#recapDialog'),shareDialog=$('#shareDialog');
const shareRecap=createShareRecap({
 $,getState:()=>state,getRecord:()=>publishRecord,shareDialog,recapDialog,checkpoint,save,send,bindInspectorStateInput,toast,projectStore,uid,PROMO_CHANNELS,escapeHtml:esc,qrSvg,downloadSvg
});
const openRecapDialog=shareRecap.openRecapDialog;
const renderRecapDialog=shareRecap.renderRecapDialog;
const bindRecapDialog=shareRecap.bindRecapDialog;

const openShareDialog=shareRecap.openShareDialog;
const openSeoInspector=shareRecap.openSeoInspector;

function openFieldInspector(path){fieldInspectorUi.open(path)}

const imageSlotController=createImageSlotController({getState:()=>state,getTemplate:()=>activeTemplate,getFrame:()=>previewFrame.frame,presets:CUSTOM_PAGE_PRESETS,resolveImageSlotConfig,imageSlotConfigBaseFor});
const imageSlotConfig=imageSlotController.config;
const imageSlotConfigForTwin=imageSlotController.base;
const cropperController=createCropperController({$,getState:()=>state,send,setDeep,checkpoint,save,finishSave:()=>saveImpl.finish(),toast,storeCroppedImage,imageSlotConfig,imageSlotConfigForTwin,createStudioCropper,loadStudioCropper,openImageInspector,refreshHero:()=>activeTemplate.editor?.bannerOnly?openBannerInspector():openHeroTitleInspector(),renderRecapDialog,openEntryAnimationInspector,openCustomPageItemInspector,openProductInspector,openItemInspector});
const openImageCropper=cropperController.open;

cropperController.warm();
initDeviceControls({$,canvas,setStudioDevice});
function setPreview(next){
 if(next){openStudioPreviewTab({window,getState:()=>state,writeProjectState,toast,fallbackTemplateId:activeTemplate.previewFallbackTemplateId});return}
 toast('预览已在新标签打开；关闭预览标签页即可回到编辑');
}
$('#previewBtn').onclick=()=>setPreview(!preview);
if(embedPreview)setStudioPreviewChrome(true);
$('#createCustomPageBtn').onclick=openCustomPageCreator;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&preview)setPreview(false)});
$('.page-nav')?.addEventListener('click',e=>{
 const b=e.target.closest('[data-page]');if(!b)return;
 setWorkspace('pages');setStudioPage(b.dataset.page);
});
const historyRestore=bindHistoryRestore({
 undo:$('#undoBtn'),redo:$('#redoBtn'),getState:()=>state,replace:projectStore.replace,
 renderCustomPageRows,getPage:()=>currentPage,customPageByKey,setStudioPage,renderPageContentNav,
 collectionArray,openCollectionManager
});
$('#backAdminBtn')?.addEventListener('click',async()=>{
 await saveImpl.finish();
 location.assign('/admin/');
});
const publishing=createStudioPublishing({
  $,boot,getState:()=>state,projectStore,getRecord:()=>publishRecord,setRecord:value=>{publishRecord=value},
  checkpoint,openShareDialog,openRecapDialog,guideLabelText,send,save,finishSave:()=>saveImpl.finish(),
  cloudSyncAvailable,syncToCloud,syncAdminProject,toast
});
const {syncPublishButton,bindStageRows,refreshPublishChecks,stageRowRefresh,restorePublishFromCloud}=publishing;
if(!embedPreview&&projectId!=='default'&&!hasSavedProject&&!storagePending){writeJson(STORAGE,state);syncAdminProject()}
const pageTool=createPageTool({$,setPageContentActive,openEntryAnimationInspector,openAddressInspector,openLifecycleInspector,openHeroTitleInspector,openBannerInspector,openImageInspector,openTrafficInspector,openFieldInspector,openSeoInspector,openRecapDialog,openStreetManager,openOptionalPageInspector,openTicketSettingsInspector,showInspectorEmpty});
const imageInspectorUi=createImageInspector({$,getState:()=>state,getDeep,setInspector,inspector,esc,moreMapsMarkup,bindMoreMaps,openCollectionManager,setPageContentActive,mutateItem,checkpoint,setDeep,save,send,toast});
const entryAnimationUi=createEntryAnimationInspector({$,getState:()=>state,setInspector,inspector,esc,checkpoint,save,send,setDeep});
const streetUi=createStreetManager({$,getState:()=>state,setInspector,inspector,esc,checkpoint,projectStore});
const itemMutations=createItemMutations({getState:()=>state,collectionArray,checkpoint,cleanupDeletedReferences,projectStore,openCollectionManager,openItemInspector,showInspectorEmpty,uid,syncModuleControls:()=>syncModuleControls(),toast});
const visibleCollectionMeta=state.presentationProfile?.boothStreetField===false?{...collectionMeta,booths:{...collectionMeta.booths,fields:collectionMeta.booths.fields.filter(([key])=>key!=='street')}}:collectionMeta;
const ensureSelectionInspectors=lazyInspector(inspectorChunks.selection,mod=>{
  const productUi=mod.createProductInspector({$,getState:()=>state,setInspector,inspector,esc,fitTextarea,checkpoint,save,send,cleanValue,openBoothProductManager,openImageCropper,openItemInspector,moveBoothProduct,addBoothProduct});
  const itemInspectorUi=mod.createItemInspector({$,getState:()=>state,setLast:historyRestore.select,collectionMeta:visibleCollectionMeta,collectionArray,isItemLongField,participationInspectorFields,itemMediaPanels,contentManagerMeta,itemActionsHtml,setInspector,esc,itemInspectorHeadHtml,itemFieldsHtml,extraInspector,fitTextarea,inspector,send,checkpoint,save,collectionPath,cleanValue,setDeep,openCollectionManager,setPageContentActive,mutateItem,addBoothProduct,openBoothProductManager,uid,guestPlatformName});
  return {itemInspectorUi,productUi};
},productionAssets);
const panelUi=createCollectionPanel({$,getState:()=>state,contentManagerMeta,collectionArray,setInspector,setPageContentActive,esc,openItemInspector,checkpoint,uid,save,send,GUIDE_PRESETS,PARTICIPATION_PRESETS,setLast:historyRestore.select,syncContentCounts,syncModuleControls:()=>syncModuleControls(),mutateItem});
const fieldInspectorUi=createFieldInspector({$,getState:()=>state,setInspector,inspector,esc,setWorkspace,syncStudioPageUI,renderPageContentNav,openCollectionManager,setPageContentActive,openItemInspector,openTicketSettingsInspector,openAddressInspector,openLifecycleInspector,openSeoInspector,openHeroTitleInspector,openBannerInspector,setDeep,send,getDeep,fitTextarea,cleanValue,save,checkpoint});
const ensurePageInspectors=lazyInspector(inspectorChunks.page,mod=>
  mod.createSimpleInspectors({$,getState:()=>state,getTemplate:()=>activeTemplate,setInspector,inspector,esc,bindInspectorStateInput,checkpoint,setDeep,save,send,toast,projectStore}),productionAssets);
const optionalPageUi=createOptionalPageInspector({$,getState:()=>state,setInspector,inspector,esc,bindInspectorStateInput,checkpoint,setDeep,send});
const bannerInspectorUi=createBannerInspector({$,getState:()=>state,setInspector,inspector,esc,checkpoint,setDeep,save,send});
const trafficInspectorUi=createTrafficInspector({$,getState:()=>state,setInspector,inspector,esc,checkpoint,save,send});
const ensureCustomPages=lazyInspector(inspectorChunks.custom,mod=>
  mod.createCustomPagesComplete({$,inspector,getState:()=>state,getCurrentPage:()=>currentPage,customPageKey,customPageIndex,customPageFieldLabels,CUSTOM_PAGE_PRESETS,CUSTOM_PAGE_LAYOUTS,uid,checkpoint,save,send,setStudioPage,syncStudioPageUI,syncContentCounts,toast,showInspectorEmpty,bindInspectorStateInput,setInspector,esc,escapeHtml:esc}),productionAssets);
const syncModuleControls=createModuleControls({getState:()=>state,getTemplate:()=>activeTemplate,guideLabelText,checkpoint,save,send});
syncStudioIdentity();syncPublishButton();renderCustomPageRows();syncModuleControls();syncContentCounts();setWorkspace('pages');bindModuleControls();bindStageRows();bindRecapDialog();$('#recapClose').onclick=()=>recapDialog.close();const mountPreview=()=>previewFrame.mount();
if("requestIdleCallback" in window)requestIdleCallback(mountPreview,{timeout:1200});else setTimeout(mountPreview,120);
setStudioPage('home');if(!hasSavedProject&&!embedPreview&&!storagePending&&!cloudBoot.error)save();markBoot('editor-ready');

/* Shared mobile drawers, identical across every template. */
restorePublishFromCloud();

bindLegacyPanelCleanup(document,()=>state.templateId);

const mobileRuntime=createMobileRuntime({
 getState:()=>state,send,openCollectionManager,refreshPublishChecks,stageRowRefresh,
 shouldDropAnimationPage:current=>/^0[78]/.test(String(current.templateId||''))
});
mobileRuntime.start();
