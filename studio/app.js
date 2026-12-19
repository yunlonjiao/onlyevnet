import {bindTemplateSwitch} from '/studio/editor/template-switch.js';
import {studioKeys,activeTemplateKey,sharedStateKey} from '/studio/editor/project-keys.js';
import {socialPlatformName as guestPlatformName} from '/studio/shared/social-platform.js';
import {setStudioDevice,setStudioPreviewChrome} from '/studio/editor/studio-controls.js';
import {renderStudioCollectionRows} from '/studio/editor/studio-collections.js';
import {createStudioHistory} from '/studio/editor/studio-history.js';
import {createProjectStore} from '/studio/editor/studio-project-store.js';
import {publishChecks} from '/studio/editor/publish-checks.js';
import {downloadStudioHtml,publishStudioSite,hasLiveSite} from '/studio/editor/studio-publish.js';
import {loadStudioCropper,createStudioCropper} from '/studio/editor/studio-crop.js';
import {createCropperController} from '/studio/editor/studio-cropper-controller.js';
import {createCanvasFrame} from '/studio/editor/studio-canvas-frame.js';
import {uid,fitTextarea,fitMobileInspectorTextareas,cleanValue} from '/studio/editor/studio-text-utils.js';
import {createPreviewFrame} from '/studio/editor/studio-preview-frame.js';
import {createImageSlotController} from '/studio/editor/studio-image-slot-controller.js';
import {createInspectorShell} from '/studio/editor/studio-inspector-shell.js';
import {createPublishRecordController} from '/studio/editor/studio-publish-record-controller.js';
import {createShareRecap} from '/studio/editor/studio-share-recap.js';
import {createCollectionMediaActions} from '/studio/editor/studio-collection-media-actions.js';
import {createPageNavigation} from '/studio/editor/studio-page-navigation.js';
import {createMobileRuntime} from '/studio/editor/studio-mobile-runtime.js';
import {bindRendererMessages} from '/studio/editor/studio-renderer-messages.js';
import {bindStudioField} from '/studio/editor/studio-field.js';
import {renderInspector,syncStudioIdentity as renderStudioIdentity,migrateDemoEventName} from '/studio/editor/studio-chrome.js';
import {streetGroups} from '/studio/renderer/street-spotlight.js';
import {DEFAULT_TEMPLATE_ID,getTemplate,ensureTemplate} from '/studio/templates/lazy-registry.js';
import {cleanSlug,suggestSlug,isValidSlug,readCloudSession,ensureCloudProjectFor,loadCloudConfig,saveCloudConfig,getCloudConfigVersion,uploadCloudImage,PROMO_CHANNELS,listCloudProjects,getCloudSite} from '/studio/publisher.js';
import {openTemplateDraft} from '/studio/templates/open-draft.js';
import {GUIDE_OLD_PLACEHOLDER_TEXT,CUSTOM_PAGE_LAYOUTS} from '/studio/editor/studio-constants.js';
import {esc} from '/studio/editor/studio-format.js';
import {clearPendingDraft,pendingDraft,writeProjectState,readJson,writeJson,removeKey,loadStudioProjectAsync,readText,writeText} from '/studio/editor/studio-storage.js';
import {bookmarkedDraft,upsertAdminProject} from '/studio/editor/studio-admin-cache.js';
import {createToast} from '/studio/editor/studio-toast.js';
import {revealStages,stateAtStage} from '/studio/editor/studio-stage-state.js';
import {loadPublishRecord,persistPublishRecord,clearPublishRecord} from '/studio/editor/studio-publish-record.js';
import {guideLabelFor} from '/studio/editor/studio-guide-label.js';
import {stageRowsHtml} from '/studio/editor/studio-stage-html.js';
import {contentThumb} from '/studio/editor/studio-content-thumb.js';
import {renderPublishShare} from '/studio/editor/studio-publish-share.js';
import {createStageUi} from '/studio/editor/studio-stage-ui.js';
import {createPublishUi} from '/studio/editor/studio-publish-ui.js';
import {createPublishFlow} from '/studio/editor/studio-publish-flow.js';
import {createHistoryUi} from '/studio/editor/studio-history-ui.js';
import {createDraftResolver} from '/studio/editor/draft-resolver.js';
import {createCloudSync} from '/studio/editor/studio-cloud-sync.js';
import {resolveCloudProject,loadSwitchedDraft} from '/studio/editor/studio-cloud-bootstrap.js';
import {normalizeTemplateState} from '/studio/editor/studio-startup-state.js';
import {createCroppedImageStore} from '/studio/editor/studio-cropped-image.js';
import {createContentManagerMeta} from '/studio/editor/studio-content-manager.js';
import {GUIDE_PRESETS,PARTICIPATION_PRESETS,CUSTOM_PAGE_PRESETS} from '/studio/editor/studio-presets.js';
import {PAGE_CONTENT_CONFIG,COLLECTION_PAGE,INLINE_HOME_COLLECTIONS} from '/studio/editor/studio-page-content.js';
import {collectionStudioPageFor} from '/studio/editor/studio-collection-page.js';
import {customPagePreset} from '/studio/editor/studio-custom-page.js';
import {customPageNavHtml} from '/studio/editor/studio-custom-page-nav-html.js';
import {productInspectorHtml} from '/studio/editor/studio-product-inspector-html.js';
import {collectionMeta} from '/studio/editor/studio-collection-meta.js';
import {participationInspectorFields} from '/studio/editor/studio-participation-fields.js';
import {shareDialogHtml} from '/studio/editor/studio-share-dialog-html.js';
import {shareTextFor} from '/studio/editor/studio-share-text.js';
import {createShareDialog} from '/studio/editor/studio-share-dialog.js';
import {qrSvg} from '/studio/editor/studio-qr.js';
import {ticketSettingsInspectorHtml} from '/studio/editor/studio-ticket-inspector-html.js';
import {addressInspectorHtml} from '/studio/editor/studio-address-inspector-html.js';
import {lifecycleInspectorHtml} from '/studio/editor/studio-lifecycle-inspector-html.js';
import {heroTitleInspectorHtml} from '/studio/editor/studio-hero-title-inspector-html.js';
import {taglineEditorHtml,fieldEditorHtml} from '/studio/editor/studio-field-inspector-html.js';
import {createRecapDialog} from '/studio/editor/studio-recap-dialog.js';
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
import {migrateDeviceImageTwins} from '/studio/editor/studio-image-variants.js';

import {blobToDataUrl} from '/studio/editor/studio-blob.js';
import {createSaveController} from '/studio/editor/studio-save.js';
import {migrateProjectState} from '/studio/editor/studio-state-migration.js';

import {imageSlotConfigBaseFor} from '/studio/editor/studio-image-slot-config.js';
import {markBoot} from '/studio/editor/boot-state.js';

import {inspectorChunks,lazyInspector} from '/studio/editor/inspector-chunks.js';
// @ts-ignore -- injected only in the production shell
const productionAssets=window.__OE_PROD_ASSETS__;
import {resolveImageSlotConfig} from '/studio/editor/studio-image-slot-resolve.js';
import {boothProductsHtml} from '/studio/editor/studio-booth-products-html.js';
import {canvasToBlob,downloadSvg} from '/studio/editor/studio-canvas-download.js';
import {createContentCounts} from '/studio/editor/studio-content-counts.js';
import {pageContentItems} from '/studio/editor/studio-page-nav.js';
import {pageNavHtml} from '/studio/editor/studio-page-nav-html.js';
import {presetEntriesForState} from '/studio/editor/studio-preset-entries.js';
import {collectionArrayFor,collectionPathFor} from '/studio/editor/studio-collection.js';
import {extraInspectorHtml} from '/studio/editor/studio-extra-inspector.js';
import {itemInspectorHeadHtml,itemFieldsHtml,isItemLongField,itemActionsHtml} from '/studio/editor/studio-item-inspector-html.js';
import {itemMediaPanels} from '/studio/editor/studio-item-media-html.js';
import {createModuleControls} from '/studio/editor/studio-module-controls.js';
import {setPageContentActive} from '/studio/editor/studio-page-content-active.js';
import {optionalPageHtml} from '/studio/editor/studio-optional-page-html.js';
import {bannerInspectorHtml,trafficInspectorHtml} from '/studio/editor/studio-page-inspector-html.js';
import {coverKvHtml,entryAnimationHtml} from '/studio/editor/studio-entry-animation-html.js';
import {customPageKey, customPageByKey as findCustomPage, pageLabel as pageLabelFor, customPageIndex as pageIndexFor} from '/studio/editor/studio-page-label.js';

// Large monitors get a slightly larger editor without changing browser zoom.
function applyStudioScale(){
  const scale=Math.min(1.18,Math.max(1,window.innerWidth/1440));
  document.body.style.zoom=scale===1?'':String(scale);
  const shell=/** @type {HTMLElement|null} */ (document.querySelector('.studio-shell'));
  // body zoom scales the shell too, so undo the topbar offset in CSS pixels.
  if(shell)shell.style.height=Math.max(0,(window.innerHeight/scale)-64)+'px';
}
applyStudioScale();
requestAnimationFrame(applyStudioScale);
window.addEventListener('resize',applyStudioScale,{passive:true});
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
const query=new URLSearchParams(location.search);
const requestedTemplateId=query.get('template')||DEFAULT_TEMPLATE_ID;
let projectId=query.get('project')||'default';
// ?embed=preview shows the template with its sample content as a visitor would see it (used by the template gallery).
const embedPreview=query.get('embed')==='preview';
const bookmark=embedPreview?null:await bookmarkedDraft(projectId,requestedTemplateId);
const initialTemplateId=bookmark?.templateId||requestedTemplateId;
await ensureTemplate(initialTemplateId);
let activeTemplate=getTemplate(initialTemplateId);
if(embedPreview)document.documentElement.classList.add('embed-preview');
const initialProjectName=String(query.get('name')||'').trim();
const dirtyStorageKey=()=>STORAGE+':dirty';
const draftVersionKey=()=>STORAGE+':baseVersion';
let largePending=null;
function hasLocalDirty(){return !!largePending || readText(dirtyStorageKey())==='1'}
function markLocalDirty(){if(!writeText(dirtyStorageKey(),'1'))console.warn('[OnlyEvent]','local dirty flag not saved')}
function markCloudClean(){largePending=null;clearPendingDraft(STORAGE)}
const initialProjectId=projectId;
let {state:STORAGE,publish:PUBLISH_STORAGE}=studioKeys(activeTemplate.id,projectId,embedPreview);
if(bookmark?.storageKey)STORAGE=bookmark.storageKey;
const LEGACY_STORAGE='onlyevent-studio-v8:01:iframe',ORIGIN=location.origin;
let state=structuredClone(activeTemplate.defaults),preview=embedPreview,saveTimer=null,focusCheckpointTaken=false,currentPage='home',publishIntent='site',publishRecord={};
let hasSavedProject=false;
// Storage migration and loading live in studio-storage; boot only consumes the result.
const storedProject=bookmark?.snapshot??await loadStudioProjectAsync({storageKey:STORAGE,legacyDefaultKey:'onlyevent-studio-v8:'+activeTemplate.id+':default:iframe',legacyStorageKey:LEGACY_STORAGE,projectId,templateId:activeTemplate.id,defaultTemplateId:DEFAULT_TEMPLATE_ID,embedPreview});
let storagePending=storedProject.source==='pending';
if(storedProject.source==='indexeddb')largePending=await pendingDraft(STORAGE);
if(storedProject.raw && readText('onlyevent-studio-dirty')==='1'){
 markLocalDirty();
 removeKey('onlyevent-studio-dirty');
}
if(storedProject.raw){
 try{
   state=openTemplateDraft(activeTemplate,JSON.parse(storedProject.raw));
   hasSavedProject=true;
 }catch(error){console.warn('[OnlyEvent]',error)}
}
// Cross-device sync: local storage is device-local. A clean local project follows the cloud;
// a dirty local project is kept and uploaded instead of being overwritten.
const localHasContent=['booths','participation','guests','tickets','updates'].some(k=>Array.isArray(state[k])&&state[k].length>0);
const localBootReady=Boolean(storedProject.raw);
const cloudBoot=await resolveCloudProject({
 state,activeTemplate,projectId,embedPreview,initialProjectName,hasSavedProject,hasLocalContent:localHasContent,
 hasLocalDirty,markLocalDirty,markCloudClean,readCloudSession,listCloudProjects:()=>listCloudProjects({summary:true}),loadCloudConfig,quiet:localBootReady
});
state=cloudBoot.state;projectId=cloudBoot.projectId;hasSavedProject=cloudBoot.hasSavedProject;
const remoteTemplateId=cloudBoot.baseline?.templateId;
const remoteTemplate=remoteTemplateId && remoteTemplateId!==activeTemplate.id ? await ensureTemplate(remoteTemplateId) : null;
if(remoteTemplate && remoteTemplate.id===remoteTemplateId){
 activeTemplate=remoteTemplate;
 ({state:STORAGE,publish:PUBLISH_STORAGE}=studioKeys(activeTemplate.id,projectId,false));
 const draft=await loadSwitchedDraft(STORAGE,activeTemplate,cloudBoot);
 if(STORAGE===sharedStateKey(projectId))writeText(activeTemplateKey(projectId),activeTemplate.id);
 state=draft.state;
 largePending=draft.largePending;
 cloudBoot.version=draft.version;
 cloudBoot.baseline=draft.baseline;
 storagePending=false;
}else if(projectId!==initialProjectId){
 const dirty=hasLocalDirty();
 const savedBase=largePending?.version || readText(draftVersionKey()) || cloudBoot.version;
 const {state:nextStorage,publish:nextPublish}=studioKeys(activeTemplate.id,projectId,embedPreview);
 const pending=dirty?{version:savedBase || ''}:null;
 try {
   const target=await writeProjectState(nextStorage,state,undefined,pending);
   largePending=target==='indexeddb'?pending:null;
 } catch(error) {console.warn('[OnlyEvent]','project state not saved',error)}
 STORAGE=nextStorage;
 if(dirty && !largePending){
   markLocalDirty();
   if(savedBase)writeText(draftVersionKey(),savedBase);
 }
 PUBLISH_STORAGE=nextPublish;
}
if(!embedPreview&&projectId!=='default'){
 const next=new URL(location.href);
 next.searchParams.set('project',projectId);
 if(bookmark||remoteTemplateId===activeTemplate.id)next.searchParams.set('template',activeTemplate.id);
 if(next.href!==location.href)history.replaceState(null,'',next.href);
}
state=normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName,migrateDemoEventName});
if(migrateDeviceImageTwins(state)&&!storagePending){if(!cloudBoot.error)markLocalDirty();if(!writeJson(STORAGE,state))console.warn('[OnlyEvent]','project state not saved')}
publishRecord=loadPublishRecord(PUBLISH_STORAGE);
state=migrateProjectState({state,template:activeTemplate,storageKey:STORAGE,writeJson:storagePending?()=>false:writeJson,uid,customPageLayouts:CUSTOM_PAGE_LAYOUTS,guideOldPlaceholderText:GUIDE_OLD_PLACEHOLDER_TEXT});
markBoot('state-ready');
(state.guests||[]).forEach(guest=>{delete guest.attendanceNote});
// Older editors use this marker to identify migrated projects.
if(Number(state.customPagesReset || 0)<1)state.customPagesReset=1;
const toast=createToast(toastEl);
const publishDialog=$('#publishDialog'),publishSlug=$('#publishSlug'),publishPrimary=$('#publishPrimary'),publishStatus=$('#publishStatus'),publishResult=$('#publishResult'),publishUrl=$('#publishUrl');
const publishRecordController=createPublishRecordController({
 getState:()=>state,getProjectId:()=>projectId,getTemplate:()=>activeTemplate,getRecord:()=>publishRecord,setRecord:value=>{publishRecord=value},
 storageKey:PUBLISH_STORAGE,hasLiveSite,persistRecord:persistPublishRecord,clearRecord:clearPublishRecord,
 readCloudSession,getCloudSite,listCloudProjects:()=>listCloudProjects({summary:true}),renderDialog:()=>renderPublishDialog()
});
const syncPublishButton=publishRecordController.syncButton;
const savePublishRecord=publishRecordController.save;
const restorePublishFromCloud=publishRecordController.restore;
let renamingSite=false;
// Sharing starts from defaults (event name, intro, key visual); the organizer only decides whether to change them.
$('#publishShareEdit').onclick=()=>openShareDialog();
$('#publishShareReset').onclick=()=>{checkpoint();projectStore.update(s=>{s.seo??={};s.seo.ogTitle='';s.seo.ogDescription='';s.seo.ogImage=''},{structural:false});renderPublishShare(state)};
$('#shareDialog').addEventListener('close',()=>renderPublishShare(state));
$('#shareDialog').addEventListener('input',e=>{if(e.target.closest?.('[data-seo-field]'))renderPublishShare(state)});
$('#publishRecap').onclick=()=>{publishDialog.close();openRecapDialog()};
function renderPublishDialog(){publishUi.render()}
function openPublishDialog(){publishUi.open()}
function setPublishBusy(busy,text=''){publishUi.setBusy(busy,text)}
/* ---- staged reveal: later versions of the site that go live at set times ---- */
const exportWaiters=[];
let pendingStages=null;
const STAGE_MODULES=[['booths','社团'],['activities','活动'],['guests','嘉宾'],['guide',guideLabelText()]];
const stageModuleList=()=>STAGE_MODULES.filter(([k])=>!(/** @type {any} */ (activeTemplate).studioPages?.hidden||[]).includes(k)&&state.modules?.[k]!==false);
const stageModuleKeys=()=>stageModuleList().map(([k])=>k);
function exportHtmlFor(st){return new Promise(ok=>{exportWaiters.push(ok);send({type:'OE_REPLACE_STATE',state:st});send({type:'OE_EXPORT_HTML'})})}
async function exportStagedSite(snapshot){
 const stages=revealStages(snapshot.config,stageModuleKeys()),htmls=[];
 try{for(let k=0;k<=stages.length;k++)htmls.push(await exportHtmlFor(stateAtStage(snapshot.config,stages,k)))}
 finally{send({type:'OE_REPLACE_STATE',state})}
 pendingStages=stages.map((s,i)=>({at:new Date(s.at).toISOString(),html:htmls[i+1]}));
 await publishFlow.publish(htmls[0],snapshot);
}
const stageUi=createStageUi({$,getState:()=>state,stageModuleList,save,toast,publishChecks});
const {renderStageRows,bindStageRows,refreshPublishChecks}=stageUi;
const publishUi=createPublishUi({
  $, getState:()=>state, getTemplate:()=>activeTemplate, getRecord:()=>publishRecord,
  hasLiveSite, cleanSlug, suggestSlug, publishChecks,
  renderStages:()=>renderStageRows(), renderShare:()=>renderPublishShare(state),
  dialog:publishDialog, slugInput:publishSlug, primary:publishPrimary, status:publishStatus, result:publishResult, url:publishUrl,
  isRenaming:()=>renamingSite, setRenaming:(v)=>{renamingSite=v}
});
const publishFlow=createPublishFlow({
  slugInput:publishSlug, statusEl:publishStatus, getState:()=>state, getTemplate:()=>activeTemplate, getProjectId:()=>projectId,
  getRecord:()=>publishRecord, setRecord:(v)=>{publishRecord=v}, saveRecord:savePublishRecord, clearRecord:()=>clearPublishRecord(PUBLISH_STORAGE), hasLiveSite, syncButton:syncPublishButton,
  cleanSlug, isValidSlug, publishStudioSite, getPending:()=>pendingStages, setPending:(v)=>{pendingStages=v},
  setBusy:setPublishBusy, renderDialog:renderPublishDialog, syncAdminProject, toast,
  isRenaming:()=>renamingSite, setRenaming:(v)=>{renamingSite=v}
});
function __stageRowRefresh(e){stageUi.handleRowEvent(e)}

async function publishGeneratedHtml(html){return publishFlow.publish(html)}

function syncStudioIdentity(){renderStudioIdentity(activeTemplate,state.eventName)}
function syncAdminProject(extra={}){
 upsertAdminProject({projectId,templateId:activeTemplate.id,name:state.eventName,extra});
}
const collectionMedia=createCollectionMediaActions({
 getState:()=>state,checkpoint,commit:(...args)=>projectStore.commit(...args),uid,getItemMutations:()=>itemMutations,
 openProduct:openProductInspector,openBoothProducts:openBoothProductManager,getImageInspectorUi:()=>imageInspectorUi,openHeroTitleInspector,isTitleInspectorPath:path=>path==='heroImage'&&activeTemplate.id!=='04-creator-catalogue'&&!activeTemplate.editor?.bannerOnly,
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
const draftResolver=createDraftResolver({
  button:$('#resolveDraft'),key:STORAGE,loadCloudConfig,toast,
  snapshot:()=>({...state,templateId:activeTemplate.id}),revision:()=>saveImpl.revision(),
  apply:config=>{checkpoint();projectStore.replace(config);renderCustomPageRows();reconcilePageAfterHistory();setStudioPage('home')},
  useTemplate:async id=>{
    await saveImpl.finish();
    markCloudClean();
    const url=new URL(location.href);
    url.searchParams.set('template',id);
    location.replace(url.href);
  }
});
if(cloudBoot.baseline)draftResolver.remember(cloudBoot.version,cloudBoot.baseline);
const cloudSync=createCloudSync({
  ...draftResolver,
  initialVersion:cloudBoot.version || largePending?.version || readText(draftVersionKey()) || getCloudConfigVersion(projectId),
  onVersion:version=>writeText(draftVersionKey(),version),
  getState:()=>state, getTemplate:()=>activeTemplate, getProjectId:()=>projectId, readCloudSession,
  ensureCloudProjectFor, loadCloudConfig, saveCloudConfig, getCloudConfigVersion,
  syncAdminProject, saveStateEl:saveState, getRevision:()=>saveImpl.revision(), isLocalSaved:()=>saveImpl.isSaved(), toast, onSynced:markCloudClean
});
const {available:cloudSyncAvailable, schedule:scheduleCloudSync, sync:syncToCloud}=cloudSync;
if(hasLocalDirty())scheduleCloudSync();
let saveImpl;
function save(){saveImpl()}
saveImpl=createSaveController({getVersion:cloudSync.version,getState:()=>state,saveStateEl:saveState,storageKey:STORAGE,syncContentCounts,syncStudioIdentity,syncAdminProject,scheduleCloudSync,onSaved:storage=>{
  const version=cloudSync.version();
  largePending=storage==='indexeddb'?{version}:null;
  if(largePending)return;
  markLocalDirty();
  if(version)writeText(draftVersionKey(),version);
},onError:error=>toast(error?.message==='LOCAL_STORAGE_TOO_LARGE'?'项目过大：请压缩图片或连接云端保存':'保存失败：浏览器存储不足')});
if(!embedPreview)bindTemplateSwitch({
  button:$('#workspaceTemplateName'),projectId,activeTemplate,toast,
  getState:()=>state,finish:()=>saveImpl.finish(),cloudSync,hasLocalDirty,
  stateKey:STORAGE,publishKey:PUBLISH_STORAGE,updateAdmin:templateId=>syncAdminProject({templateId})
});
const projectStore=createProjectStore({getState:()=>state,replaceState:next=>{state=next},save,send,syncContentCounts});
const storeCroppedImageImpl=createCroppedImageStore({
  cloudAvailable:cloudSyncAvailable, getTemplateId:()=>activeTemplate.id, getProjectId:()=>projectId, getEventName:()=>state.eventName,
  ensureCloudProjectFor, uploadCloudImage, toast, blobToDataUrl
});
async function storeCroppedImage(blob){return storeCroppedImageImpl(blob)}
// Signed in, cropped images go to R2 instead of filling browser storage with data URLs.
const studioHistory=createStudioHistory({limit:80,onChange:()=>syncHistory()});
 let lastCollection='',lastItemIndex=-1;
function openItemInspector(collection,index){return ensureSelectionInspectors().then(x=>x.itemInspectorUi.open(collection,index))}
function openProductInspector(boothIndex,productIndex,opts){return ensureSelectionInspectors().then(x=>x.productUi.product(boothIndex,productIndex,opts))}
function openBoothProductManager(boothIndex){return ensureSelectionInspectors().then(x=>x.productUi.booth(boothIndex))}

function openCollectionManager(collection,selectedIndex=-1){panelUi.openCollectionManager(collection,selectedIndex)}
function addPresetItem(collection,key){panelUi.addPresetItem(collection,key)}
const historyUi=createHistoryUi(studioHistory,$('#undoBtn'),$('#redoBtn'));
function checkpoint(){historyUi.checkpoint(state)}
function syncHistory(){historyUi.sync()}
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

function syncCanvasSelection(path){
 if(/^(?:eventName|date|location|edition|navigationUrl)$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'basic'});return}
 if(/^(?:eventStatus|eventStartDateTime|eventEndDateTime)$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'lifecycle'});return}
 if(/^(?:heroImage|mobileHeroImage)$/.test(path)&&activeTemplate.editor?.bannerOnly){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'banner'});return}
 if(/^heroTitle|^(?:heroImage|mobileHeroImage)$|^tagline$|^sticker\d+$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'hero'});return}
 if(/^ribbonItems\./.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({collection:'ribbonItems'});return}
 if(/^guide\..+\.image$/.test(path))return {label:'指南配图',ratio:16/9,ratioLabel:'指南配图 · 比例 16:9',width:1600,height:900,fixed:true};
 if(path==='venueMap.image'){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'map'});return}
 const map=[
   [/^tickets\.|^ticketUrl$|^ticketLinkLabel$/,'home','tickets'],
   [/^venueMap\.links\./,'home','explore'],
   [/^updates\./,'home','updates'],
   [/^guests\./,state.templateId==='02-scrapbook'?'home':'guests','guests'],
   [/^socialLinks\./,'home','socialLinks'],
   [/^sponsors\./,'home','sponsors'],
   [/^booths\./,'booths','booths'],
   [/^participation\./,collectionStudioPage('activities'),'participation'],
   [/^schedule\./,collectionStudioPage('activities'),'schedule'],
   [/^guide\.items\./,collectionStudioPage('guide'),'guide']
 ];
 const hit=map.find(([re])=>re.test(path));
 if(hit){syncStudioPageUI(hit[1],{openContent:false});setPageContentActive({collection:hit[2]})}
}
function openBannerInspector(){bannerInspectorUi.open()}
function openTrafficInspector(){trafficInspectorUi.open()}
function openEntryAnimationInspector(){entryAnimationUi.open()}
function openStreetManager(){streetUi.open()}
function openPageTool(tool){pageTool(tool)}
const pageNavigation=createPageNavigation({
 $,getState:()=>state,getCurrentPage:()=>currentPage,setCurrentPage:page=>{currentPage=page},getTemplate:()=>activeTemplate,pageLabel,customPageByKey,pageContentItems,PAGE_CONTENT_CONFIG,pageNavHtml,customPageNavHtml,escapeHtml:esc,syncContentCounts,openCustomPageItemsManager,openCollectionManager,openPageTool,send,checkpoint,commit:projectStore.commit,syncModuleControls:()=>syncModuleControls(),guestPageFallsBackHome:()=>activeTemplate.id==='02-scrapbook'
});
const renderPageContentNav=pageNavigation.renderPageContentNav;
const syncStudioPageUI=pageNavigation.syncStudioPageUI;
const setStudioPage=pageNavigation.setStudioPage;
const bindModuleControls=pageNavigation.bindModuleControls;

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
 onPageNavigated(page){
  if(currentPage==='animation'||page===currentPage)return;
  setWorkspace('pages');syncStudioPageUI(page,{openContent:true});showInspectorEmpty();
 },
 onSelectField(path){
  document.querySelectorAll('[data-content-manager]').forEach(x=>x.classList.remove('active'));
  syncCanvasSelection(path);focusCheckpointTaken=false;openFieldInspector(path);openInspectorSheetOnPhone();
 },
 onFieldFocus(){if(!focusCheckpointTaken){checkpoint();focusCheckpointTaken=true}},
 onFieldChange(path,value){
  setDeep(path,value);send({type:'OE_PATCH_FIELD',path,value});
  const f=$('#fieldInput');if(f&&f.dataset.path===path)f.value=value;
  const linked=inspector.querySelector('[data-sync-path="'+CSS.escape(path)+'"]');if(linked)linked.value=value;
 },
 onSelectImage(path){document.querySelectorAll('[data-content-manager]').forEach(x=>x.classList.remove('active'));syncCanvasSelection(path);if(activeTemplate.editor?.bannerOnly&&/^(?:heroImage|mobileHeroImage)$/.test(path))openBannerInspector();else openImageInspector(path)},
 onCustomPage(id){const key=customPageKey(id);setWorkspace('pages');syncStudioPageUI(key,{openContent:false});renderPageContentNav(key,{openDefault:false});openCustomPageSettings(id)},
 onCustomItem(id,index){const key=customPageKey(id);setWorkspace('pages');syncStudioPageUI(key,{openContent:false});renderPageContentNav(key,{openDefault:false});$('#pageContentNav')?.querySelector('[data-custom-page-nav="items"]')?.classList.add('active');openCustomPageItemsManager(id,index);openCustomPageItemInspector(id,index)},
 onCollection(collection){const page=collectionStudioPage(collection);setWorkspace('pages');syncStudioPageUI(page,{openContent:false});renderPageContentNav(page,{openDefault:false});openCollectionManager(collection);setPageContentActive({collection});showInspectorEmpty()},
 onItem(collection,index){const page=collectionStudioPage(collection);setWorkspace('pages');syncStudioPageUI(page,{openContent:false});renderPageContentNav(page,{openDefault:false});openCollectionManager(collection,index);setPageContentActive({collection});openItemInspector(collection,index)},
 onProduct(booth,product,focusImage){if(!Number.isInteger(booth)||!Number.isInteger(product))return;setWorkspace('pages');syncStudioPageUI('booths',{openContent:false});renderPageContentNav('booths',{openDefault:false});openCollectionManager('booths',booth);setPageContentActive({collection:'booths'});openProductInspector(booth,product,{focusImage})},
 onExport(html){if(exportWaiters.length){exportWaiters.shift()(html);return}if(publishIntent==='download'){publishIntent='site';downloadPublishedHtml(html)}else publishGeneratedHtml(html)}
});
function downloadPublishedHtml(html){
 downloadStudioHtml(html,state.eventName||'onlyevent');
 toast('已生成游客站');
}

function bindInspectorStateInput(input,path,{clean=false,number=false}={}){
 return bindStudioField(input,{
  path,checkpoint,
  parseValue:number?Number:undefined,
  cleanValue:clean?cleanValue:undefined,
  update:(field,value)=>{setDeep(field,value);send({type:'OE_PATCH_FIELD',path:field,value})},
 });
}

/* ---- live updates and recap ---- */
const recapDialog=$('#recapDialog'),shareDialog=$('#shareDialog');
const shareRecap=createShareRecap({
 $,getState:()=>state,getRecord:()=>publishRecord,shareDialog,recapDialog,checkpoint,save,send,bindInspectorStateInput,toast,projectStore,uid,PROMO_CHANNELS,escapeHtml:esc,qrSvg,downloadSvg
});
const openRecapDialog=shareRecap.openRecapDialog;
const renderRecapDialog=shareRecap.renderRecapDialog;
const bindRecapDialog=shareRecap.bindRecapDialog;
const renderShareDialog=shareRecap.renderShareDialog;
const openShareDialog=shareRecap.openShareDialog;
const openSeoInspector=shareRecap.openSeoInspector;

function openFieldInspector(path){fieldInspectorUi.open(path)}

const imageSlotController=createImageSlotController({getState:()=>state,getTemplate:()=>activeTemplate,getFrame:()=>previewFrame.frame,presets:CUSTOM_PAGE_PRESETS,resolveImageSlotConfig,imageSlotConfigBaseFor});
const imageSlotConfig=imageSlotController.config;
const imageSlotConfigForTwin=imageSlotController.base;
const cropperController=createCropperController({$,getState:()=>state,send,setDeep,checkpoint,save,finishSave:()=>saveImpl.finish(),toast,storeCroppedImage,imageSlotConfig,imageSlotConfigForTwin,createStudioCropper,loadStudioCropper,openImageInspector,refreshHero:()=>activeTemplate.editor?.bannerOnly?openBannerInspector():openHeroTitleInspector(),renderRecapDialog,openEntryAnimationInspector,openCustomPageItemInspector,openProductInspector,openItemInspector});
const openImageCropper=cropperController.open;
const closeImageCropper=cropperController.close;
cropperController.warm();
initDeviceControls({$,canvas,setStudioDevice});
async function __openPreviewTab(){
 const projectId=state.projectId||'default';
 const templateId=state.templateId||'08-birthday';
 const url='/preview?template='+encodeURIComponent(templateId)+'&project='+encodeURIComponent(projectId)+'&v='+Date.now();
 const win=window.open('','oe-preview-'+projectId);
 if(!win)return toast('浏览器拦截了新标签，请允许弹窗后再点预览');
 try{
   await writeProjectState('oe-preview-state:'+templateId+':'+projectId,state);
   win.location.replace(url);
   toast('预览已在新标签打开');
 }catch(error){
   console.warn('[OnlyEvent] preview',error);
   toast('预览生成失败，请重新打开预览');
 }
}
function setPreview(next){
 if(next){__openPreviewTab();return}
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
function reconcilePageAfterHistory(){
 if(String(currentPage).startsWith('custom-')&&!customPageByKey(currentPage)){setStudioPage('home');return}
 if(String(currentPage).startsWith('custom-'))renderPageContentNav(currentPage,{openDefault:false});
}
$('#undoBtn').onclick=()=>{const next=studioHistory.undo(state);if(!next)return;projectStore.replace(next);renderCustomPageRows();syncHistory();reconcilePageAfterHistory()
  try{const rows=collectionArray(lastCollection);if(lastCollection&&Array.isArray(rows)){if(lastItemIndex>=0&&lastItemIndex<rows.length){openCollectionManager(lastCollection,lastItemIndex);openItemInspector(lastCollection,lastItemIndex)}else{openCollectionManager(lastCollection)}}}catch(e){console.warn('[OnlyEvent]',e)}
};
$('#redoBtn').onclick=()=>{const next=studioHistory.redo(state);if(!next)return;projectStore.replace(next);renderCustomPageRows();syncHistory();reconcilePageAfterHistory()
  try{const rows=collectionArray(lastCollection);if(lastCollection&&Array.isArray(rows)){if(lastItemIndex>=0&&lastItemIndex<rows.length){openCollectionManager(lastCollection,lastItemIndex);openItemInspector(lastCollection,lastItemIndex)}else{openCollectionManager(lastCollection)}}}catch(e){console.warn("[history refresh]",e&&e.message||e)}
};
$('#backAdminBtn')?.addEventListener('click',async()=>{
 await saveImpl.finish();
 location.assign('/admin/');
});
$('#publishBtn').onclick=openPublishDialog;
$('#publishClose').onclick=()=>publishDialog.close();
$('#publishCancel').onclick=()=>publishDialog.close();
publishPrimary.onclick=async()=>{
 publishIntent='site';
 if(!cloudSyncAvailable()){setPublishBusy(false,'请先登录主办方账号');return}
 setPublishBusy(true,'正在保存发布版本…');
 await saveImpl.finish();
 const snapshot=await syncToCloud();
 if(!snapshot){setPublishBusy(false,'草稿尚未同步，请确认保存状态后重试。');return}
 await exportStagedSite(snapshot);
};
const __dlBtn=$('#publishDownload');if(__dlBtn)__dlBtn.onclick=()=>{publishIntent='download';send({type:'OE_EXPORT_HTML'})};
$('#publishOpen').onclick=()=>{if(publishRecord?.url)window.open(publishRecord.url,'_blank','noopener')};
$('#shareBtn').onclick=openShareDialog;$('#shareClose').onclick=()=>shareDialog.close();$('#publishShare').onclick=()=>{publishDialog.close?.();openShareDialog()};
$('#publishCopy').onclick=async()=>{if(!publishRecord?.url)return;try{await navigator.clipboard.writeText(publishRecord.url);toast('链接已复制')}catch{toast('复制失败')}};
$('#publishRename').addEventListener('click',()=>{renamingSite=true;renderPublishDialog();publishSlug.disabled=false;publishSlug.focus();publishSlug.select()});
publishSlug.addEventListener('input',()=>{const clean=cleanSlug(publishSlug.value);if(clean!==publishSlug.value)publishSlug.value=clean});
if(!embedPreview&&projectId!=='default'&&!hasSavedProject&&!storagePending){writeJson(STORAGE,state);syncAdminProject()}
const pageTool=createPageTool({$,setPageContentActive,openEntryAnimationInspector,openAddressInspector,openLifecycleInspector,openHeroTitleInspector,openBannerInspector,openImageInspector,openTrafficInspector,openFieldInspector,openSeoInspector,openRecapDialog,openStreetManager,openOptionalPageInspector,openTicketSettingsInspector,showInspectorEmpty});
function presetEntriesFor(collection){return presetEntriesForState(collection,state.templateId,GUIDE_PRESETS,PARTICIPATION_PRESETS)}
const imageInspectorUi=createImageInspector({$,getState:()=>state,getDeep,setInspector,inspector,esc,moreMapsMarkup,bindMoreMaps,openCollectionManager,setPageContentActive,mutateItem,checkpoint,setDeep,save,send,toast});
const entryAnimationUi=createEntryAnimationInspector({$,getState:()=>state,setInspector,inspector,esc,checkpoint,save,send,setDeep});
const streetUi=createStreetManager({$,getState:()=>state,setInspector,inspector,esc,checkpoint,projectStore});
const itemMutations=createItemMutations({getState:()=>state,collectionArray,checkpoint,cleanupDeletedReferences,projectStore,openCollectionManager,openItemInspector,showInspectorEmpty,uid,syncModuleControls:()=>syncModuleControls(),toast});
const visibleCollectionMeta=(state.templateId==='01-ip-only'||state.templateId==='02-scrapbook')?{...collectionMeta,booths:{...collectionMeta.booths,fields:collectionMeta.booths.fields.filter(([key])=>key!=='street')}}:collectionMeta;
const ensureSelectionInspectors=lazyInspector(inspectorChunks.selection,mod=>{
  const productUi=mod.createProductInspector({$,getState:()=>state,setInspector,inspector,esc,fitTextarea,checkpoint,save,send,cleanValue,openBoothProductManager,openImageCropper,openItemInspector,moveBoothProduct,addBoothProduct});
  const itemInspectorUi=mod.createItemInspector({$,getState:()=>state,setLast:(c,i)=>{lastCollection=c;lastItemIndex=i},collectionMeta:visibleCollectionMeta,collectionArray,isItemLongField,participationInspectorFields,itemMediaPanels,contentManagerMeta,itemActionsHtml,setInspector,esc,itemInspectorHeadHtml,itemFieldsHtml,extraInspector,fitTextarea,inspector,send,checkpoint,save,collectionPath,cleanValue,setDeep,openCollectionManager,setPageContentActive,mutateItem,addBoothProduct,openBoothProductManager,uid,guestPlatformName});
  return {itemInspectorUi,productUi};
},productionAssets);
const panelUi=createCollectionPanel({$,state,contentManagerMeta,collectionArray,setInspector,setPageContentActive,renderStudioCollectionRows,esc,presetEntriesFor,contentThumb,openItemInspector,checkpoint,uid,save,send,GUIDE_PRESETS,PARTICIPATION_PRESETS,setLast:(c,i)=>{lastCollection=c;if(i>=0)lastItemIndex=i},syncContentCounts,syncModuleControls:()=>syncModuleControls(),mutateItem});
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
syncHistory();setStudioPage('home');if(!hasSavedProject&&!embedPreview&&!storagePending&&!cloudBoot.error)save();markBoot('editor-ready');

/* Shared mobile drawers, identical across every template. */
restorePublishFromCloud();

const __cleanGuestPanels=()=>{document.querySelectorAll('.inspector .reference-panel').forEach(p=>{const tpl=String(state.templateId||'');const t=(p.querySelector('b')?.textContent||'').trim();if(/^0[56]/.test(tpl)&&(t==='嘉宾类型'||t==='关联活动'))p.remove()})};
try{new MutationObserver(__cleanGuestPanels).observe(document.body,{childList:true,subtree:true})}catch(e){console.warn('[OnlyEvent]',e)}

const mobileRuntime=createMobileRuntime({
 getState:()=>state,send,openCollectionManager,refreshPublishChecks,stageRowRefresh:__stageRowRefresh,
 shouldDropAnimationPage:current=>/^0[78]/.test(String(current.templateId||''))
});
mobileRuntime.start();

function openInspectorSheetOnPhone(){if(document.querySelector('#mNativeApp'))document.dispatchEvent(new CustomEvent('oe-mobile-open-fields'))}
