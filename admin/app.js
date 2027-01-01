import {TEMPLATE_INFO} from '/studio/templates/template-catalogue.js';
import {shareRefresh,remapSelection} from './project-refresh.js';
import {createTrashClock} from './trash-clock.js';
import {createProjectStorage} from './project-storage.js';
import {projectStateKey,projectPublishKey,activeTemplateKey} from '../studio/editor/project-keys.js';
import {idbRead,idbWrite,idbRemove} from '/studio/editor/studio-storage.js';
import {exportProjectBackup,restoreProjectBackup} from '/admin/project-backup.js';
import {makeEditableProjectArchive,prepareRestoreFromEditableArchive} from '/admin/editable-project-archive.js';
import {createProjectSync} from '/admin/project-sync.js';
import {renderProjectList} from '/admin/project-list.js';
import {renderRecycleBin,updateRecycleBar} from '/admin/recycle-bin.js';
import {createStats} from '/admin/stats.js';
import {createFeedback} from '/admin/feedback.js';
import {createCollection} from '/admin/collection.js';
import {createTemplateGallery} from '/admin/templates.js';
import {createProjectActions} from '/admin/project-actions.js';
import {createAuth} from '/admin/auth.js';
import {createOverview} from '/admin/overview.js';
import {listTemplates,TEMPLATE_GROUPS,DEFAULT_TEMPLATE_ID,getTemplate} from '/studio/templates/registry.js';
import {mountCost,copyCost,removeCost} from '/admin/cost.js';
import {mountDeadlines} from '/admin/deadlines.js';
import {createCollaborators} from './collaborators.js';
import {createFormPages} from './form-pages.js';
import {deleteSite,readCloudSession,sessionEpoch,restoreCloudSession,loginAccount,registerAccount,registerEmailAccount,requestEmailReset,resetEmailPassword,verifyEmail,updateAccountEmail,resendEmailVerification,recoverAccount,fetchAccount,logoutAccount,listCloudProjects,listCloudTrash,loadCloudConfig,deleteCloudProject,restoreCloudProject,purgeCloudProject,getCloudProjectId,setCloudProjectId,getCloudSite,ensureCloudProjectFor,saveCloudConfig,changeAccountPassword,rotateRecoveryCode,deleteAccount,getOverview,sendFeedback,listFeedback,channelLabel,getProjectStats,getCollect,manageCollect,setCollectEntryStatus,deleteCollectEntry,collectLink,cloudMediaUrl,downloadCloudSiteArchive,duplicateCloudProject,uploadCloudImage,PUBLISHER_ORIGIN} from '/studio/publisher.js';

/** @type {(selector:string)=>any} */
const $=s=>document.querySelector(s);
const qa=s=>[...document.querySelectorAll(s)];
const PROJECTS_KEY='onlyevent-admin-projects-v1';
// Short Chinese tags for the template gallery (the internal art-direction names stay English).
const templateTag=t=>TEMPLATE_INFO[t.id]?.tag||'';
let selectedTemplateId=DEFAULT_TEMPLATE_ID;
let projects=readProjects();let cloudImporting=false;

function readProjects(){
  try{return JSON.parse(localStorage.getItem(PROJECTS_KEY)||'[]')||[]}catch{return []}
}
function writeProjects(next){projects=next;localStorage.setItem(PROJECTS_KEY,JSON.stringify(projects))}
function uid(){return 'oe-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7)}
function formatTime(value){
  const d=value?new Date(value):new Date();
  return new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(d);
}
function projectOptionLabel(p){
 return String(p?.name||'未命名活动').trim()||'未命名活动';
}
function studioUrl(project){
  const q=new URLSearchParams({template:project.templateId||DEFAULT_TEMPLATE_ID,project:project.id});
  if(project.name)q.set('name',project.name);
  return '/studio/?'+q.toString();
}
const {projectStorageKey,publishStorageKey,getPublishRecord,readLocalProjectState}=createProjectStorage(DEFAULT_TEMPLATE_ID);
function clearProjectLocalData(project){
  localStorage.removeItem(projectStorageKey(project));
  localStorage.removeItem(activeTemplateKey(project.id));
  localStorage.removeItem(publishStorageKey(project));
  removeCost(project.id);
}
async function unpublishProject(project){
  const record=getPublishRecord(project);
  if(!record.siteId||!record.cloudProjectId){
    alert('这个已发布网站缺少云端项目记录，暂时不能安全删除线上站点。');
    return false;
  }
  if(!confirm('确定下线这个游客网站？\n下线后公开链接将不可访问，项目内容仍会保留。'))return false;
  try{
    await deleteSite({siteId:record.siteId,projectId:record.cloudProjectId});
    localStorage.removeItem(publishStorageKey(project));
    writeProjects(projects.map(p=>p.id===project.id?{...p,siteUrl:'',status:'draft',updatedAt:new Date().toISOString()}:p));
    renderProjects($('#projectSearch').value);
    return true;
  }catch(error){
    alert('下线失败：'+(error?.message||'Publisher 暂未启用删除接口'));
    return false;
  }
}
/* ---- recycle bin, duplicate and batch actions ---- */
const TRASH_KEY='onlyevent-admin-trash-v1';
function readTrash(){try{return JSON.parse(localStorage.getItem(TRASH_KEY)||'[]')||[]}catch{return []}}
let trash=readTrash();
function writeTrash(next){trash=next;localStorage.setItem(TRASH_KEY,JSON.stringify(trash));renderBinBadge()}
const cloudIdOf=project=>project.cloudProjectId||getCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id)||'';
const {record:recordTrashTime,daysLeft}=createTrashClock(cloudIdOf);
async function listTimedTrash(){
  const epoch=sessionEpoch();
 const rows=await listCloudTrash();
  if(epoch!==sessionEpoch())return [];
  for(const row of rows)recordTrashTime(row.id,row);
  return rows;
}
const projectSync=createProjectSync({
  session:()=>sessionEpoch(),
  getProjects:()=>projects,
  commitProjects:writeProjects,
  getTrash:()=>trash,
  commitTrash:writeTrash,
  listTrash:listTimedTrash,
  listProjects:()=>listCloudProjects({summary:true}),
  getTemplateIds:()=>listTemplates().map(t=>t.id),
  publishKeyFor:(item,local)=>publishStorageKey(local||{templateId:item.templateId||DEFAULT_TEMPLATE_ID,id:item.id}),
  getSite:getCloudSite,
  loadConfig:loadCloudConfig,
  saveConfig:saveCloudConfig,
  ensureProject:ensureCloudProjectFor,
  duplicateProject:duplicateCloudProject,
  uploadImage:uploadCloudImage,
  getCloudId:getCloudProjectId,
  setCloudId:setCloudProjectId,
  readLocalState:readLocalProjectState,
  defaultTemplateId:DEFAULT_TEMPLATE_ID
});


const stats=createStats({
 getProjects:()=>projects,
 projectOptionLabel,
 hasSession:()=>!!readCloudSession(),
 ensureProject:ensureCloudProjectFor,
 getStats:getProjectStats,
 channelLabel,
 networkMessage:authNetworkMessage,
 setMessage:text=>authSetMessage('statsMessage',text),
 defaultTemplateId:DEFAULT_TEMPLATE_ID
})
const feedback=createFeedback({listFeedback,formatTime});
const collection=createCollection({
 readLocalState:readLocalProjectState,
 getProjects:()=>projects,
 projectOptionLabel,
 hasSession:()=>!!readCloudSession(),
 getTemplate,
 ensureProject:ensureCloudProjectFor,
 getCollect,
 manageCollect,
 setEntryStatus:setCollectEntryStatus,
 deleteEntry:deleteCollectEntry,
 collectLink,
 cloudMediaUrl,
 projectStorageKey,
 loadConfig:loadCloudConfig,
 uid,
 formatTime,
 networkMessage:authNetworkMessage,
 setMessage:(text,kind)=>authSetMessage('collectMessage',text,kind||''),
 defaultTemplateId:DEFAULT_TEMPLATE_ID
})
const gallery=createTemplateGallery({listTemplates,groups:TEMPLATE_GROUPS,getTemplate,templateTag});
function renderBinBadge(){const badge=$('#binCount');if(!badge)return;badge.hidden=!trash.length;badge.textContent=String(trash.length)}
let selectMode=false,visibleIds=[];
const selected=new Set(),binSelected=new Set();
const currentSearch=()=>$('#projectSearch')?.value||'';
const actions=createProjectActions({
 getProjects:()=>projects,commitProjects:writeProjects,
 getTrash:()=>trash,commitTrash:writeTrash,
 selected,binSelected,renderProjects,renderBin,currentSearch,
 daysLeft,recordTrashTime,cloudIdOf,getPublishRecord,publishStorageKey,deleteSite,
 deleteCloudProject,restoreCloudProject,purgeCloudProject,
 readLocalState:readLocalProjectState,writeLargeState:idbWrite,
  purgeLocalData,projectStorageKey,copyCost,ensureProject:ensureCloudProjectFor,
  duplicateProject:duplicateCloudProject,setCloudId:setCloudProjectId,
 loadConfig:loadCloudConfig,saveConfig:saveCloudConfig,hasSession:()=>!!readCloudSession(),
 uid,defaultTemplateId:DEFAULT_TEMPLATE_ID
})
const auth=createAuth({
 readSession:readCloudSession,restoreSession:restoreCloudSession,login:loginAccount,register:registerAccount,registerEmail:registerEmailAccount,requestEmailReset,resetEmailPassword,verifyEmail,recover:recoverAccount,
 onEmailVerified:()=>{if(!$('[data-page-panel="settings"]')?.hidden)renderSettings()},
 logout:logoutAccount,fetchAccount,restoreCloudProjects:()=>restoreCloudProjects(),syncCloudTrash:()=>syncCloudTrash()
})
const overview=createOverview({
 getProjects:()=>projects,
 hasSession:()=>!!readCloudSession(),
 getOverview,
 hasUnpublishedChanges:project=>hasUnpublishedChanges(project),
 mountDeadlines,
 projectStorageKey
});;;;;
function updateSelectBar(){
  $('#projectSelectBar').hidden=!selectMode;
  $('#selectedCount').textContent=String(selected.size);
  $('#bulkDuplicateBtn').disabled=!selected.size;$('#bulkTrashBtn').disabled=!selected.size;
  $('#selectAllProjects').checked=!!visibleIds.length&&visibleIds.every(id=>selected.has(id));
  $('#selectModeBtn').textContent=selectMode?'退出批量管理':'批量管理';
}
// A published site has to go offline before its project can be deleted; its content is kept.
async function moveToTrash(list){return actions.moveToTrash(list)}
async function restoreFromTrash(list){return actions.restoreFromTrash(list)}
function purgeFromTrash(list,options){return actions.purgeFromTrash(list,options)}
async function purgeExpiredTrash(){
  const existing=new Set(trash.map(project=>project.id));
  if(readCloudSession() && trash.some(cloudIdOf))await listTimedTrash().catch(()=>null);
  return actions.purgeExpiredTrash(existing);
}
async function duplicateProjects(list){return actions.duplicateProjects(list)}
function purgeLocalData(project){clearProjectLocalData(project);setCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id,'')}
function renderBin(){renderRecycleBin({trash,selected:binSelected,getTemplate,formatTime,daysLeft,restoreFromTrash,purgeFromTrash,updateBar:updateBinBar})}
function updateBinBar(){updateRecycleBar({trash,selected:binSelected})}
/* ---- visit statistics ---- */
async function loadStats(){return stats.load()}
function renderStatsProjects(){stats.renderProjects()}

function renderCollectProjects(){collection.renderProjects()}
async function loadCollect(){return collection.load()}

let settingsAccount=null;
function paintSettingsEmail(account){
  settingsAccount=account||null;
  const email=account?.email||'',pending=account?.pendingEmail||'',verified=!!account?.emailVerified;
  const box=$('#settingsEmailStatus'),resend=$('#settingsResendEmailBtn');
  if(box){
    if(pending)box.textContent=(email?('当前邮箱：'+email+(verified?'（已验证）':'（未验证）')+'。'):'')+'新邮箱 '+pending+' 待确认；原邮箱仍可找回。';
    else if(!email)box.textContent='尚未设置邮箱。';
    else if(verified)box.textContent='当前邮箱：'+email+'（已验证）。';
    else box.textContent='当前邮箱：'+email+'（未验证）；验证后可用邮箱找回。';
  }
  if(resend)resend.hidden=!pending&&!(email&&!verified);
}
function renderSettings(){const session=readCloudSession();$('#settingsUsername').textContent=session?.username||'';$('#newRecoveryBox').hidden=true;authSetMessage('changePasswordMessage','');authSetMessage('rotateRecoveryMessage','');authSetMessage('settingsEmailMessage','');paintSettingsEmail(null);fetchAccount().then(account=>{if(account){$('#settingsEmail').value=account.pendingEmail||account.email||'';paintSettingsEmail(account)}}).catch(()=>{})}
/* Projects saved in the cloud on another device appear here after signing in. */
async function syncCloudTrash(){await projectSync.pullTrash();renderBin()}
async function runCloudImport(token){
 if(!token||token!==sessionEpoch())return;
 loadOverview();
 cloudImporting=true;
 const ep=$('#emptyProjects'),eb=ep?.querySelector('b'),epP=ep?.querySelector('p');
 if(!projects.length&&ep){ep.hidden=false;if(eb)eb.textContent='正在同步账号里的活动…';if(epP)epP.textContent='稍等，正在从云端拉取活动。'}
 try{
  const previous=projects;
  const {added,switched,publications}=await projectSync.pullProjects();
  if(token!==sessionEpoch())return;
  const remapped=remapSelection(selected,projects);
  if(previous!==projects||added||remapped||switched||publications){renderProjects($('#projectSearch').value);try{const active=document.querySelector('[data-admin-page].active')?.dataset.adminPage;if(active&&active!=='projects')showPage(active)}catch(e){}}
 }catch(err){console.warn('[admin] cloud pull failed',err)}
 if(token!==sessionEpoch())return;
 cloudImporting=false;
 document.body.dataset.cloudImport='done';
 if(eb)eb.textContent='还没有活动项目';if(epP)epP.textContent='还没有活动，先去模板库挑一个模板。';
}
const retryInFlight=new Set(), uploadAlerted=new Set();
function uploadFailureDetail(report,fallback){
 if(!readCloudSession())return '登录已失效，请重新登录后再上传。';
 if(report?.lastError)return report.lastError;
 if(report?.noState)return '本地数据缺失：请打开该项目编辑器保存一次，再回来重新上传。';
 return fallback;
}
async function retryUpload(project){
 if(retryInFlight.has(project.id))return;
 retryInFlight.add(project.id);
 const card=document.querySelector('[data-project-id="'+CSS.escape(project.id)+'"]');
 const statusEl=card?.querySelector('.project-status');
 const edit=card?.querySelector('.edit-project');
 if(statusEl){statusEl.textContent='上传中';statusEl.classList.add('pending-pill');}
 if(edit){edit.disabled=true;edit.textContent='上传中…';}
 try{
  await restoreCloudProjects();
  const still=projects.find(item=>item.id===project.id);
  if(still){
   if(!uploadAlerted.has(project.id)){uploadAlerted.add(project.id);alert('仍然上传失败：'+uploadFailureDetail(projectSync.report?.(),still.pendingUpload?'请检查网络后重试。':'本地数据缺失。'));}
  }else uploadAlerted.delete(project.id);
 }catch(err){
  if(!uploadAlerted.has(project.id)){uploadAlerted.add(project.id);alert('上传失败：'+uploadFailureDetail(projectSync.report?.(),err?.message||'请检查网络后重试。'));}
 }finally{
  retryInFlight.delete(project.id);
  renderProjects($('#projectSearch').value);
 }
}
const restoreCloudProjects=shareRefresh(()=>sessionEpoch(),runCloudImport);
projects=readProjects();

function renderTemplates(){gallery.render()}
function openPreview(templateId){gallery.openPreview(templateId)}
function closePreview(){gallery.closePreview()}
// Start-page numbers: the local ones are always known, the cloud ones arrive after sign-in.
let overviewCloud=null;
const hasUnpublishedChanges=project=>{
  if(!project.siteUrl)return false;
  const at=Date.parse(getPublishRecord(project).publishedAt||''),edited=Date.parse(project.updatedAt||'');
  return Number.isFinite(at)&&Number.isFinite(edited)&&edited-at>60000;
};
function renderOverview(){overview.render()}
async function loadOverview(){return overview.load()}
const manageCollaborators=createCollaborators({
  $,cloudIdOf,defaultTemplateId:DEFAULT_TEMPLATE_ID,readProjects,writeProjects,readLocalProjectState
});

async function downloadArchive(project,button){
 if(!project?.siteUrl){alert('请先发布活动网站，再下载完整离线网站。');return}
 const cloudId=cloudIdOf(project);
 if(!cloudId||!readCloudSession()){alert('请登录主办方账号，并确认该项目已同步到云端后再下载离线网站。');return}
 const label=button.textContent;button.disabled=true;button.textContent='正在打包…';
 try{
  const {blob,filename}=await downloadCloudSiteArchive(cloudId);
  const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(error){alert('下载离线网站失败：'+(error?.message||error))}
 finally{button.disabled=false;button.textContent=label}
}

function renderProjects(filter=''){
 const result=renderProjectList({
  projects,filter,selected,selectMode,
  getTemplate,formatTime,studioUrl,hasUnpublishedChanges,writeProjects,renderOverview,updateSelectBar,
  duplicateProjects,manageCollaborators,unpublishProject,moveToTrash,retryUpload,downloadArchive
 });
 projects=result.projects;visibleIds=result.visibleIds;
}
function showPage(name){
  qa('[data-admin-page]').forEach(b=>b.classList.toggle('active',b.dataset.adminPage===name));
  qa('[data-page-panel]').forEach(p=>{const on=p.dataset.pagePanel===name;p.hidden=!on;p.classList.toggle('active',on)});
  if(name==='bin')renderBin();
  if(name==='stats'){renderStatsProjects();loadStats()}
  if(name==='collect'){renderCollectProjects();loadCollect()}
  if(name==='settings')renderSettings();
  if(name==='feedback')renderFeedbackPage();
  if(name==='cost')loadCost();
  if(name==='ask'||name==='signup')formPages[name]();
}
const formPages=createFormPages({
  $,getProjects:()=>projects,label:projectOptionLabel,hasSession:readCloudSession,setMessage:authSetMessage,
  cloudIdFor:project=>ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name})
});
function loadCost(){
  const select=$('#costProject'),keep=select.value;
  select.innerHTML=projects.map(p=>'<option value="'+p.id+'"></option>').join('');
  [...select.options].forEach((o,i)=>{o.textContent=projectOptionLabel(projects[i])});
  if(keep&&projects.some(p=>p.id===keep))select.value=keep;
  $('#costRoot').innerHTML='';authSetMessage('costMessage',projects.length?'':'还没有活动，先去「模板库」新建一个。');
  if(projects.length)mountCost($('#costRoot'),select.value);
}
$('#costProject').onchange=loadCost;
function openCreate(templateId=DEFAULT_TEMPLATE_ID){
  selectedTemplateId=templateId;
  const t=getTemplate(templateId);
  $('#selectedTemplateCard').innerHTML='<span class="thumb thumb-'+String(t.artDirection||'default').replace(/[^a-z0-9-]/gi,'')+'"></span><div><b>'+t.label+'</b><span>'+templateTag(t)+'</span></div>';
  $('#createProjectName').value=getTemplate(selectedTemplateId).defaults.eventName||'STARDUST ONLY';
  $('#createDialog').showModal();
  setTimeout(()=>$('#createProjectName').focus(),0);
}
function isStorageQuotaError(error){
  return error?.name==='QuotaExceededError'||error?.name==='NS_ERROR_DOM_QUOTA_REACHED'||error?.code===22||error?.code===1014;
}
async function spillProjectDraftsToIdb(){
  let moved=0;
  for(const project of [...projects,...trash]){
    if(!project?.templateId)continue;
    let key,raw;
    try{key=projectStorageKey(project);raw=localStorage.getItem(key)}catch{continue}
    if(raw==null)continue;
    try{
      const value=JSON.parse(raw);
      if(await idbRead(key)!=null)continue;
      await idbWrite(key,value);
      localStorage.removeItem(key);
      moved++;
    }catch(error){console.warn('[OnlyEvent] local draft spill failed',project.id,error)}
  }
  return moved;
}
async function createProject(name){
  const project={id:uid(),name:name.trim()||'未命名活动',templateId:selectedTemplateId,status:'draft',updatedAt:new Date().toISOString(),siteUrl:''};
  const existingProjects=projects;
  try{writeProjects([...existingProjects,project])}
  catch(error){
    if(!isStorageQuotaError(error)){
      alert('创建活动失败：'+(error?.message||'未知错误'));
      console.error('[OnlyEvent] create project failed',error);
      return;
    }
    console.warn('[OnlyEvent] local storage full; moving project drafts to IndexedDB',error);
    const moved=await spillProjectDraftsToIdb();
    try{writeProjects([...existingProjects,project])}
    catch(still){
      alert('创建活动失败：浏览器本地存储空间不足。已尝试把 '+moved+' 个旧项目草稿转入本机索引库，原数据没有删除。请先在管理后台导出备份，再清理本站的浏览器存储后重试。');
      console.error('[OnlyEvent] create project after storage spill failed',still);
      return;
    }
    console.info('[OnlyEvent] moved '+moved+' project draft(s) to IndexedDB to free localStorage');
  }
  location.href=studioUrl(project);
}
qa('[data-admin-page]').forEach(b=>b.onclick=()=>showPage(b.dataset.adminPage));
for(const id of ['newProjectHeroBtn','emptyCreateBtn'])$('#'+id).onclick=()=>showPage('templates');
$('#templateGrid').addEventListener('click',e=>{
  const p=e.target.closest('[data-preview]');if(p){openPreview(p.dataset.preview);return}
  const b=e.target.closest('[data-template]');if(b)openCreate(b.dataset.template);
});
$('#templateFilters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;gallery.setFilter(b.dataset.filter);gallery.render()});
qa('[data-preview-device]').forEach(b=>b.onclick=()=>{
  qa('[data-preview-device]').forEach(x=>x.classList.toggle('active',x===b));
  $('#previewStage').classList.toggle('mobile',b.dataset.previewDevice==='mobile');
});
$('#previewClose').onclick=closePreview;
$('#previewDialog').addEventListener('cancel',()=>{$('#previewFrame').src='about:blank'});
$('#previewUse').onclick=()=>{const id=gallery.previewId();closePreview();openCreate(id)};
const closeCreate=()=>$('#createDialog').close();
$('#createCancel').onclick=closeCreate;
$('#createClose').onclick=closeCreate;
$('#createForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const submit=e.submitter||$('#createForm button[type="submit"]');
  if(submit?.disabled)return;
  if(submit){submit.disabled=true;submit.textContent='正在创建…'}
  try{await createProject($('#createProjectName').value)}
  finally{if(submit&&document.contains(submit)){submit.disabled=false;submit.textContent='使用此模板创建'}}
});
let projectSearchTimer=0;
$('#projectSearch').addEventListener('input',e=>{const value=e.target.value;clearTimeout(projectSearchTimer);projectSearchTimer=setTimeout(()=>renderProjects(value),120)});

$('#exportProjectBackupBtn').addEventListener('click',async()=>{
 if(!projects.length){alert(cloudImporting?'正在从账号同步活动，请稍后再试。':'目前还没有活动项目可备份。');return}
 const includePublisherCredentials=$('#includePublisherCredentials').checked;
 if(includePublisherCredentials&&!confirm('备份文件将包含已发布网站的管理记录。导入后仍需登录同一主办方账号才能更新或下线网站。确认导出？'))return;
 try{
  const data=await exportProjectBackup(projects.slice(),localStorage,{
    includePublisherCredentials,
    loadRemote:project=>{
      const id=cloudIdOf(project);
      return id && readCloudSession() ? loadCloudConfig(id) : null;
    }
  });
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='onlyevent-projects-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(error){alert('导出失败：'+(error?.message||error))}
});
$('#importProjectBackupBtn').addEventListener('click',()=>$('#importProjectBackupFile').click());
$('#importProjectBackupFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';
 if(!file)return;
 if(file.size>60*1024*1024){alert('备份文件超过 60MB，请先检查文件。');return}
 try{
  const data=JSON.parse(await file.text());
  const count=data?.records?.length;
  if(!Number.isInteger(count))throw new Error('文件缺少活动项目清单');
  const detail=data.containsPublisherCredentials
   ?'此备份包含已发布网站的管理记录；登录发布该网站的主办方账号后即可继续更新。'
   :'不包含发布记录的项目将作为草稿导入，不会自动连接或替换线上网站。';
  if(!confirm('从备份导入 '+count+' 个活动项目到当前浏览器？\n不会覆盖已有项目；重复 ID 将自动重命名。\n'+detail))return;
  const result=await restoreProjectBackup(data,localStorage,{
   largeStore:{read:idbRead,write:idbWrite,remove:idbRemove},
   existingProjects:projects,
   allowedTemplateIds:listTemplates().map(template=>template.id),
   makeId:uid
  });
  projects=result.projects;
  renderProjects($('#projectSearch').value);
  showPage('projects');
  alert('已导入 '+result.added.length+' 个项目'+(result.credentialsRestored?'，其中 '+result.credentialsRestored+' 个包含网站发布管理凭证':'')+'。请进入 Studio 核对页面数据。');
 }catch(error){alert('导入失败：'+(error?.message||error))}
});
$('#exportEditableArchiveBtn').addEventListener('click',async()=>{
 if(!projects.length){alert('目前还没有活动项目可导出。');return}
 const button=$('#exportEditableArchiveBtn'),label=button.textContent;button.disabled=true;button.textContent='正在打包项目…';
 try{
  const bytes=await makeEditableProjectArchive(projects.slice(),localStorage,{
    loadRemoteConfig:project=>{const id=cloudIdOf(project);return id&&readCloudSession()?loadCloudConfig(id):null},
    loadProjectMedia:async key=>{const response=await fetch(PUBLISHER_ORIGIN+'/media/'+key);if(!response.ok)throw new Error('读取项目图片失败（'+response.status+'）：'+key);return new Uint8Array(await response.arrayBuffer())}
  });
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/zip'})),link=document.createElement('a');link.href=url;link.download='onlyevent-editable-projects-'+new Date().toISOString().slice(0,10)+'.zip';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(error){alert('下载完整项目包失败：'+(error?.message||error))}
 finally{button.disabled=false;button.textContent=label}
});
$('#importEditableArchiveBtn').addEventListener('click',()=>$('#importEditableArchiveFile').click());
$('#importEditableArchiveFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{
  const restored=await prepareRestoreFromEditableArchive(new Uint8Array(await file.arrayBuffer()));if(!confirm('从完整项目包导入 '+restored.backup.records.length+' 个可编辑项目？\n不会覆盖已有项目，也不会恢复账号、发布凭证或私人报名资料。图片将内嵌保存并可在上传时重新登记。'))return;
  const result=await restoreProjectBackup(restored.backup,localStorage,{largeStore:{read:idbRead,write:idbWrite,remove:idbRemove},existingProjects:projects,allowedTemplateIds:listTemplates().map(template=>template.id),makeId:uid});
  projects=result.projects;renderProjects($('#projectSearch').value);showPage('projects');alert('已恢复 '+result.added.length+' 个项目（'+restored.mediaCount+' 个图片资源已内嵌）。请进入 Studio 核对内容，后续上传时会重新登记图片。');
 }catch(error){alert('导入完整项目包失败：'+(error?.message||error))}
});
renderTemplates();renderProjects();
purgeExpiredTrash();renderBinBadge();
$('#selectModeBtn').onclick=()=>{selectMode=!selectMode;selected.clear();renderProjects(currentSearch())};
$('#selectAllProjects').onchange=e=>{visibleIds.forEach(id=>e.target.checked?selected.add(id):selected.delete(id));renderProjects(currentSearch())};
$('#bulkDuplicateBtn').onclick=async()=>{const n=await duplicateProjects(projects.filter(p=>selected.has(p.id)));if(n)alert('已复制 '+n+' 个活动。')};
$('#bulkTrashBtn').onclick=()=>moveToTrash(projects.filter(p=>selected.has(p.id)));
$('#selectAllBin').onchange=e=>{trash.forEach(p=>e.target.checked?binSelected.add(p.id):binSelected.delete(p.id));renderBin()};
$('#binRestoreBtn').onclick=()=>restoreFromTrash(trash.filter(p=>binSelected.has(p.id)));
$('#binPurgeBtn').onclick=()=>purgeFromTrash(trash.filter(p=>binSelected.has(p.id)));
$('#binEmptyBtn').onclick=()=>purgeFromTrash([...trash]);
$('#ovPendingBtn').onclick=()=>showPage('collect');
$('#ovViewsBtn').onclick=()=>showPage('stats');
$('#statsProject').onchange=loadStats;
$('#statsRefresh').onclick=loadStats;
$('#collectProject').onchange=loadCollect;
$('#collectRefresh').onclick=loadCollect;
$('#collectEnable').onclick=()=>collection.enable();
$('#collectToggle').onclick=()=>collection.toggle();
$('#collectReset').onclick=()=>collection.reset();
$('#collectCopy').onclick=async()=>{const v=$('#collectLinkInput').value;try{await navigator.clipboard.writeText(v);$('#collectCopy').textContent='已复制';setTimeout(()=>{$('#collectCopy').textContent='复制链接'},1500)}catch{$('#collectLinkInput').select()}};
$('#changePasswordForm').addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('changePasswordMessage','');
  const btn=e.submitter;btn.disabled=true;
  try{
    const next=$('#newPassword').value;
    if(next!==$('#newPassword2').value)throw Object.assign(new Error('两次输入的新密码不一致。'),{status:400});
    await changeAccountPassword({oldPassword:$('#oldPassword').value,newPassword:next});
    e.target.reset();authSetMessage('changePasswordMessage','密码已修改。','ok');
  }catch(err){authSetMessage('changePasswordMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});

$('#recoveryEmailForm').addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('settingsEmailMessage','');
  const btn=e.submitter;btn.disabled=true;
  try{
    const result=await updateAccountEmail({email:$('#settingsEmail').value.trim(),password:$('#settingsEmailPassword').value});
    $('#settingsEmail').value=result.pendingEmail||result.email||$('#settingsEmail').value;
    $('#settingsEmailPassword').value='';
    paintSettingsEmail(result);
    if(result.unchanged)authSetMessage('settingsEmailMessage','邮箱已验证。','ok');
    else if(result.pendingEmail&&result.pendingEmail!==result.email){
      if(result.emailSent)authSetMessage('settingsEmailMessage','确认邮件已发送至 '+result.pendingEmail+'；原邮箱 '+result.email+' 仍可找回。','ok');
      else if(result.devLink)authSetMessage('settingsEmailMessage','已保存待确认邮箱；本地模拟未发信，请打开链接确认，原邮箱仍可找回。','ok');
      else authSetMessage('settingsEmailMessage','已保存待确认邮箱，但邮件未发出；请重发，原邮箱仍可找回。','error');
    }else if(result.emailSent)authSetMessage('settingsEmailMessage','验证邮件已发送至 '+result.email+'；验证后可用邮箱找回。','ok');
    else if(result.devLink)authSetMessage('settingsEmailMessage','本地模拟未发信，请打开链接验证。','ok');
    else authSetMessage('settingsEmailMessage','验证邮件未发出，请重试；验证后可邮箱找回。','error');
  }catch(err){authSetMessage('settingsEmailMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});
$('#settingsResendEmailBtn').addEventListener('click',async e=>{
  e.preventDefault();authSetMessage('settingsEmailMessage','');const btn=e.currentTarget;btn.disabled=true;
  try{
    const result=await resendEmailVerification();
    paintSettingsEmail(result);
    if(result.emailSent)authSetMessage('settingsEmailMessage','验证邮件已重新发送至 '+(result.pendingEmail||result.email)+'。','ok');
    else if(result.devLink)authSetMessage('settingsEmailMessage','本地模拟未发信，请打开链接验证。','ok');
    else if(result.alreadyVerified)authSetMessage('settingsEmailMessage','当前邮箱已验证，无需重发。','ok');
    else authSetMessage('settingsEmailMessage','验证邮件未发出，请稍后再试。','error');
  }catch(err){authSetMessage('settingsEmailMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});
$('#rotateRecoveryBtn').onclick=async()=>{
  if(!confirm('重新生成后，旧找回码作废。继续？'))return;
  authSetMessage('rotateRecoveryMessage','');
  try{
    const code=await rotateRecoveryCode();
    $('#newRecoveryCodeValue').textContent=code;$('#newRecoveryBox').hidden=false;$('#copyNewRecoveryBtn').textContent='复制';
    authSetMessage('rotateRecoveryMessage','请马上保存，离开页面后不再显示。','ok');
  }catch(err){authSetMessage('rotateRecoveryMessage',authNetworkMessage(err),'error')}
};
$('#copyNewRecoveryBtn').onclick=async()=>{const code=$('#newRecoveryCodeValue').textContent;try{await navigator.clipboard.writeText(code);$('#copyNewRecoveryBtn').textContent='已复制'}catch{prompt('复制找回码',code)}};
$('#deleteAccountForm').addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('deleteAccountMessage','');
  if(!confirm('确定删除账号和全部数据吗？删除后无法恢复。'))return;
  const btn=e.submitter;btn.disabled=true;
  try{
    await deleteAccount({password:$('#deleteAccountPassword').value});
    // The data is gone from the cloud; also clear what this browser kept for the account.
    const mine=[...projects,...trash];
    for(const p of mine)try{purgeLocalData(p)}catch{}
    localStorage.removeItem(PROJECTS_KEY);localStorage.removeItem(TRASH_KEY);
    await logoutAccount().catch(()=>{});
    location.reload();
  }catch(err){authSetMessage('deleteAccountMessage',authNetworkMessage(err),'error');btn.disabled=false}
});
$('#collectExport').onclick=()=>collection.exportCsv();


function authSetMessage(id,text,type=''){auth.setMessage(id,text,type)}
function authNetworkMessage(err){return auth.networkMessage(err)}
auth.boot();
spillProjectDraftsToIdb().then(moved=>{if(moved)console.info('[OnlyEvent] moved '+moved+' project draft(s) from localStorage to IndexedDB')}).catch(error=>console.warn('[OnlyEvent] local draft migration failed',error));

/* ---- feedback ---- */
$('#feedbackBtn').onclick=()=>{$('#feedbackText').value='';$('#feedbackMessage').textContent='';$('#feedbackDialog').showModal()};
$('#feedbackCancel').onclick=()=>$('#feedbackDialog').close();$('#feedbackX').onclick=()=>$('#feedbackDialog').close();
$('#feedbackForm').onsubmit=async e=>{
  e.preventDefault();
  const msg=$('#feedbackMessage'),btn=$('#feedbackSend');btn.disabled=true;msg.textContent='';
  try{await sendFeedback($('#feedbackText').value.trim());$('#feedbackDialog').close();alert('已收到，谢谢你的反馈。')}
  catch(err){msg.textContent=err?.status?err.message:'没能发出去，请检查网络后再试。'}
  finally{btn.disabled=false}
};

/* ---- help ---- */
$('#helpBtn').onclick=()=>$('#helpDialog').showModal();
$('#helpClose').onclick=()=>$('#helpDialog').close();

document.addEventListener('click',event=>{
 if(event.target.closest?.('[data-admin-page="bin"]'))syncCloudTrash();
});

async function renderFeedbackPage(){return feedback.render()}
$('#feedbackRefresh')?.addEventListener('click',()=>renderFeedbackPage());
