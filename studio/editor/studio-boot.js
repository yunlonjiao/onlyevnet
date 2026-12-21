import {DEFAULT_TEMPLATE_ID,getTemplate,ensureTemplate} from '/studio/templates/lazy-registry.js';
import {studioKeys,activeTemplateKey,sharedStateKey} from '/studio/editor/project-keys.js';
import {readCloudSession,loadCloudConfig,listCloudProjects} from '/studio/publisher.js';
import {openTemplateDraft} from '/studio/templates/open-draft.js';
import {markPendingLocal,clearPendingDraft,pendingDraft,writeProjectState,writeJson,removeKey,loadStudioProjectAsync,readText,writeText} from '/studio/editor/studio-storage.js';
import {bookmarkedDraft} from '/studio/editor/studio-admin-cache.js';
import {loadPublishRecord} from '/studio/editor/studio-publish-record.js';
import {resolveCloudProject,loadSwitchedDraft} from '/studio/editor/studio-cloud-bootstrap.js';
import {normalizeTemplateState} from '/studio/editor/studio-startup-state.js';
import {migrateDeviceImageTwins} from '/studio/editor/studio-image-variants.js';
import {migrateProjectState} from '/studio/editor/studio-state-migration.js';
import {uid} from '/studio/editor/studio-text-utils.js';
import {migrateDemoEventName} from '/studio/editor/studio-chrome.js';
import {GUIDE_OLD_PLACEHOLDER_TEXT,CUSTOM_PAGE_LAYOUTS} from '/studio/editor/studio-constants.js';
import {markBoot} from '/studio/editor/boot-state.js';

/* Resolves the initial project before any Studio controller is constructed:
   URL/bookmark -> local draft (localStorage + IndexedDB) -> cloud bootstrap ->
   template switch/normalisation/migrations. Returns plain state plus the small
   set of storage helpers that later save/sync controllers still share. */
export async function loadStudioBoot(){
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
  let ownedMarker;
  function hasLocalDirty(){return !!largePending || !!readText(dirtyStorageKey())}
  function markLocalDirty(){ownedMarker=markPendingLocal(STORAGE)}
  function markCloudClean(){largePending=null;return clearPendingDraft(STORAGE,ownedMarker)}
  const initialProjectId=projectId;
  let {state:STORAGE,publish:PUBLISH_STORAGE}=studioKeys(activeTemplate.id,projectId,embedPreview);
  if(bookmark?.storageKey)STORAGE=bookmark.storageKey;
  ownedMarker=readText(dirtyStorageKey());
  const LEGACY_STORAGE='onlyevent-studio-v8:01:iframe',ORIGIN=location.origin;
  let state=structuredClone(activeTemplate.defaults),publishRecord={};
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
    ownedMarker=readText(dirtyStorageKey());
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
  return {
    activeTemplate,projectId,embedPreview,STORAGE,PUBLISH_STORAGE,ORIGIN,state,publishRecord,
    hasSavedProject,storagePending,cloudBoot,
    hasLocalDirty,markLocalDirty,markCloudClean,draftVersionKey,
    get largePending(){return largePending},
    set largePending(value){largePending=value}
  };
}
