import {bindTemplateSwitch} from './template-switch.js';
import {createDraftResolver} from './draft-resolver.js';
import {createCloudSync} from './studio-cloud-sync.js';
import {createSaveController} from './studio-save.js';
import {readText,writeText} from './studio-storage.js';
import {readCloudSession,ensureCloudProjectFor,loadCloudConfig,saveCloudConfig} from '../publisher.js';

export function createDraftSession({boot,$,getState,saveState,toast,syncContentCounts,syncStudioIdentity,syncAdminProject,apply}){
  const {activeTemplate,projectId,embedPreview,STORAGE,PUBLISH_STORAGE,cloudBoot,hasLocalDirty,markLocalDirty,markCloudClean,draftVersionKey}=boot;
  const draftResolver=createDraftResolver({
    button:$('#resolveDraft'),key:STORAGE,loadCloudConfig,toast,
    snapshot:()=>({...getState(),templateId:activeTemplate.id}),revision:()=>saveImpl.revision(),
    apply,
    useTemplate:(config,version)=>openResolvedTemplate(config,version)
  });
  if(cloudBoot.baseline)draftResolver.remember(cloudBoot.version,cloudBoot.baseline);
  const cloudSync=createCloudSync({
    ...draftResolver,
    initialVersion:cloudBoot.version || boot.largePending?.version || readText(draftVersionKey()) || '',
    onVersion:version=>writeText(draftVersionKey(),version),
    getState, getTemplate:()=>activeTemplate, getProjectId:()=>projectId, readCloudSession,
    ensureCloudProjectFor, loadCloudConfig, saveCloudConfig,
    syncAdminProject, saveStateEl:saveState, getRevision:()=>saveImpl.revision(), isLocalSaved:()=>saveImpl.isSaved(), toast, onSynced:markCloudClean
  });
  const {available:cloudSyncAvailable, schedule:scheduleCloudSync, sync:syncToCloud}=cloudSync;
  const saveImpl=createSaveController({getVersion:cloudSync.version,getState,saveStateEl:saveState,storageKey:STORAGE,syncContentCounts,syncStudioIdentity,syncAdminProject,scheduleCloudSync,onSaved:storage=>{
    const version=cloudSync.version();
    boot.largePending=storage==='indexeddb'?{version}:null;
    if(boot.largePending)return;
    markLocalDirty();
    writeText(draftVersionKey(),version || '');
  },onError:error=>toast(error?.message==='LOCAL_STORAGE_TOO_LARGE'?'项目过大：请压缩图片或连接云端保存':'保存失败：浏览器存储不足')});
  const openResolvedTemplate=embedPreview?null:bindTemplateSwitch({
    button:$('#workspaceTemplateName'),projectId,activeTemplate,toast,
    getState,finish:()=>saveImpl.finish(),cloudSync,hasLocalDirty,
    stateKey:STORAGE,publishKey:PUBLISH_STORAGE,updateAdmin:templateId=>syncAdminProject({templateId})
  });
  if(hasLocalDirty())scheduleCloudSync();
  return {save:saveImpl,cloudSyncAvailable,syncToCloud,getSyncState:()=>cloudSync.snapshot()};
}
