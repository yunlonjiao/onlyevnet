import {exportHtmlCommand} from '../shared/editor-messages.js';
import {resetShareMetadata} from '../shared/project-business-commands.js';
import {publishChecks} from './publish-checks.js';
import {downloadStudioHtml,publishStudioSite,hasLiveSite} from './studio-publish.js';
import {createPublishRecordController} from './studio-publish-record-controller.js';
import {createStageExport} from './studio-stage-export.js';
import {persistPublishRecord,clearPublishRecord} from './studio-publish-record.js';
import {renderPublishShare} from './studio-publish-share.js';
import {createStageUi} from './studio-stage-ui.js';
import {createPublishUi} from './studio-publish-ui.js';
import {createPublishFlow} from './studio-publish-flow.js';
import {cleanSlug,suggestSlug,isValidSlug,readCloudSession,listCloudProjects,getCloudSite} from '../publisher.js';

export function createStudioPublishing({
  $,boot,getState,projectStore,getRecord,setRecord,checkpoint,openShareDialog,openRecapDialog,
  guideLabelText,send,save,finishSave,cloudSyncAvailable,syncToCloud,syncAdminProject,toast
}){
  const {activeTemplate,projectId,PUBLISH_STORAGE}=boot;
  let downloadPending=false;
  const publishDialog=$('#publishDialog'),publishSlug=$('#publishSlug'),publishPrimary=$('#publishPrimary'),publishStatus=$('#publishStatus'),publishResult=$('#publishResult'),publishUrl=$('#publishUrl');
  const publishRecordController=createPublishRecordController({
   getState,getProjectId:()=>projectId,getTemplate:()=>activeTemplate,getRecord,setRecord,
   storageKey:PUBLISH_STORAGE,hasLiveSite,persistRecord:persistPublishRecord,clearRecord:clearPublishRecord,
   readCloudSession,getCloudSite,listCloudProjects:()=>listCloudProjects({summary:true}),renderDialog:()=>renderPublishDialog()
  });
  const syncPublishButton=publishRecordController.syncButton;
  const savePublishRecord=publishRecordController.save;
  const restorePublishFromCloud=publishRecordController.restore;
  let renamingSite=false;
  // Sharing starts from defaults (event name, intro, key visual); the organizer only decides whether to change them.
  $('#publishShareEdit').onclick=()=>openShareDialog();
  $('#publishShareReset').onclick=()=>{checkpoint();projectStore.update(resetShareMetadata,{structural:false});renderPublishShare(getState())};
  $('#shareDialog').addEventListener('close',()=>renderPublishShare(getState()));
  $('#shareDialog').addEventListener('input',e=>{if(e.target.closest?.('[data-seo-field]'))renderPublishShare(getState())});
  $('#publishRecap').onclick=()=>{publishDialog.close();openRecapDialog()};
  function renderPublishDialog(){publishUi.render()}
  function openPublishDialog(){publishUi.open()}
  function setPublishBusy(busy,text=''){publishUi.setBusy(busy,text)}
  /* ---- staged reveal: later versions of the site that go live at set times ---- */
  const stageExport=createStageExport({
   getState,
   getTemplate:()=>activeTemplate,
   getGuideLabel:()=>guideLabelText(),
   send,
   publishHtml:(html,snapshot)=>publishFlow.publish(html,snapshot)
  });
  const {stageModuleList,exportStagedSite}=stageExport;
  const stageUi=createStageUi({$,getState,stageModuleList,save,toast,publishChecks});
  const {renderStageRows,bindStageRows,refreshPublishChecks}=stageUi;
  const publishUi=createPublishUi({
    $, getState, getTemplate:()=>activeTemplate, getRecord,
    hasLiveSite, cleanSlug, suggestSlug, publishChecks,
    renderStages:()=>renderStageRows(), renderShare:()=>renderPublishShare(getState()),
    dialog:publishDialog, slugInput:publishSlug, primary:publishPrimary, status:publishStatus, result:publishResult, url:publishUrl,
    isRenaming:()=>renamingSite, setRenaming:(v)=>{renamingSite=v}
  });
  const publishFlow=createPublishFlow({
    slugInput:publishSlug, statusEl:publishStatus, getState, getTemplate:()=>activeTemplate, getProjectId:()=>projectId,
    getRecord, setRecord, saveRecord:savePublishRecord, clearRecord:()=>clearPublishRecord(PUBLISH_STORAGE), hasLiveSite, syncButton:syncPublishButton,
    cleanSlug, isValidSlug, publishStudioSite, getPending:stageExport.getPending, setPending:stageExport.setPending,
    setBusy:setPublishBusy, renderDialog:renderPublishDialog, syncAdminProject, toast,
    isRenaming:()=>renamingSite, setRenaming:(v)=>{renamingSite=v}
  });
  function stageRowRefresh(e){stageUi.handleRowEvent(e)}

  function downloadPublishedHtml(html){
   downloadStudioHtml(html,getState().eventName||'onlyevent');
   toast('已生成游客站');
  }
  $('#publishBtn').onclick=openPublishDialog;
  $('#publishClose').onclick=()=>publishDialog.close();
  $('#publishCancel').onclick=()=>publishDialog.close();
  publishPrimary.onclick=async()=>{
   if(!cloudSyncAvailable()){setPublishBusy(false,'请先登录主办方账号');return}
   setPublishBusy(true,'正在保存发布版本…');
   await finishSave();
   const snapshot=await syncToCloud();
   if(!snapshot){setPublishBusy(false,'草稿尚未同步，请确认保存状态后重试。');return}
   await exportStagedSite(snapshot);
  };
  const __dlBtn=$('#publishDownload');if(__dlBtn)__dlBtn.onclick=()=>{downloadPending=true;send(exportHtmlCommand())};
  $('#publishOpen').onclick=()=>{if(getRecord()?.url)window.open(getRecord().url,'_blank','noopener')};
  $('#shareBtn').onclick=openShareDialog;$('#shareClose').onclick=()=>$('#shareDialog').close();$('#publishShare').onclick=()=>{publishDialog.close?.();openShareDialog()};
  $('#publishCopy').onclick=async()=>{if(!getRecord()?.url)return;try{await navigator.clipboard.writeText(getRecord().url);toast('链接已复制')}catch{toast('复制失败')}};
  $('#publishRename').addEventListener('click',()=>{renamingSite=true;renderPublishDialog();publishSlug.disabled=false;publishSlug.focus();publishSlug.select()});
  publishSlug.addEventListener('input',()=>{const clean=cleanSlug(publishSlug.value);if(clean!==publishSlug.value)publishSlug.value=clean});
  function onExport(html){
    if(stageExport.takeExportWaiter(html))return;
    if(downloadPending){
         downloadPublishedHtml(html);
    }
  }
  return {onExport,syncPublishButton,bindStageRows,refreshPublishChecks,stageRowRefresh,restorePublishFromCloud};
}
