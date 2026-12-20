import {draftKey} from '../v8/shared/project-draft.js';
import {makeProjectBackup,restoreProjectBackup} from '/admin/project-backup.js';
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
import {listTemplates,TEMPLATE_GROUPS,DEFAULT_TEMPLATE_ID,getTemplate} from '/v8/templates/registry.js';
import {mountCost,copyCost,removeCost} from '/admin/cost.js';
import {mountDeadlines} from '/admin/deadlines.js';
import {loadAsk} from '/admin/ask.js';
import {loadSignups} from '/admin/signups.js';
import {deleteSite,readCloudSession,loginAccount,registerAccount,registerEmailAccount,requestEmailReset,resetEmailPassword,verifyEmail,updateAccountEmail,recoverAccount,fetchAccount,logoutAccount,listCloudProjects,listCloudTrash,listProjectMembers,addProjectMember,removeProjectMember,loadCloudConfig,deleteCloudProject,restoreCloudProject,purgeCloudProject,getCloudProjectId,setCloudProjectId,getCloudSite,ensureCloudProjectFor,saveCloudConfig,changeAccountPassword,rotateRecoveryCode,deleteAccount,getOverview,sendFeedback,listFeedback,channelLabel,uploadCloudImage,getProjectStats,getCollect,manageCollect,setCollectEntryStatus,deleteCollectEntry,collectLink,cloudMediaUrl} from '/v8/publisher.js';

const $=s=>document.querySelector(s),qa=s=>[...document.querySelectorAll(s)];
const PROJECTS_KEY='onlyevent-admin-projects-v1';
// Short Chinese tags for the template gallery (the internal art-direction names stay English).
const TEMPLATE_TAGS={'01-ip-only':'综合 · 摊位 · 舞台 · 活动','02-scrapbook':'同人 ONLY · 摊位 · COS · 活动','03-creator-market':'社区 · 内容流 · 创作者集市','04-creator-catalogue':'二次元 · 电子场刊','05-live-poster':'舞台 · 节目表 · 嘉宾','06-band-live':'乐队 · 现场 · 演出','07-tea-party':'小型活动 · 茶会 · 邀请函','08-birthday':'小型活动 · 生日 · 应援'};
const templateTag=t=>TEMPLATE_TAGS[t.id]||'';
let selectedTemplateId=DEFAULT_TEMPLATE_ID;
let projects=readProjects();let cloudImporting=false,cloudImportDone=false,cloudImportPromise=null;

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
 const parts=[String(p?.name||'未命名活动').trim()];
 const date=String(p?.eventDate||'').trim();if(date)parts.push(date);
 const slug=String(p?.siteUrl||'').replace(/^https?:\/\//,'').split('.onlyevent.cn')[0];if(slug)parts.push(slug);
 const ref=p?.cloudProjectId||p?.id||'';if(!slug&&ref)parts.push(String(ref).replace(/^prj_/,'').slice(0,8));
 return parts.join(' · ');
}
function studioUrl(project){
  const q=new URLSearchParams({template:project.templateId||DEFAULT_TEMPLATE_ID,project:project.id});
  if(project.name)q.set('name',project.name);
  return '/v8/?'+q.toString();
}
function publishStorageKey(project){
  return 'onlyevent-studio-publish:'+(project.templateId||DEFAULT_TEMPLATE_ID)+':'+project.id+':iframe';
}
function projectStorageKey(project){
  return 'onlyevent-studio-v8:'+(project.templateId||DEFAULT_TEMPLATE_ID)+':'+project.id+':iframe';
}
function readLocalProjectState(project){
  const direct=localStorage.getItem(projectStorageKey(project));
  if(direct){try{const parsed=JSON.parse(direct);if(parsed&&typeof parsed==='object')return parsed}catch{}}
  if(!project.id)return null;
  const needle=':'+project.id+':iframe';
  for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i)||'';
    if(!key.startsWith('onlyevent-studio-v8:')||!key.endsWith(needle))continue;
    try{const parsed=JSON.parse(localStorage.getItem(key)||'null');if(parsed&&typeof parsed==='object')return parsed}catch{}
  }
  return null;
}
function getPublishRecord(project){
  try{return JSON.parse(localStorage.getItem(publishStorageKey(project))||'{}')||{}}catch{return {}}
}
function clearProjectLocalData(project){
  localStorage.removeItem(projectStorageKey(project));
  localStorage.removeItem(draftKey(projectStorageKey(project)));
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
const TRASH_KEY='onlyevent-admin-trash-v1',TRASH_DAYS=30,DAY_MS=86400000;
function readTrash(){try{return JSON.parse(localStorage.getItem(TRASH_KEY)||'[]')||[]}catch{return []}}
let trash=readTrash();
function writeTrash(next){trash=next;localStorage.setItem(TRASH_KEY,JSON.stringify(trash));renderBinBadge()}
const cloudIdOf=project=>project.cloudProjectId||getCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id)||'';
const projectSync=createProjectSync({
  session:()=>!!readCloudSession(),
  getProjects:()=>projects,
  commitProjects:writeProjects,
  getTrash:()=>trash,
  commitTrash:writeTrash,
  listTrash:listCloudTrash,
  listProjects:listCloudProjects,
  getTemplateIds:()=>listTemplates().map(t=>t.id),
  publishKeyFor:(item,local)=>publishStorageKey(local||{templateId:item.templateId||DEFAULT_TEMPLATE_ID,id:item.id}),
  getSite:getCloudSite,
  loadConfig:loadCloudConfig,
  saveConfig:saveCloudConfig,
  ensureProject:ensureCloudProjectFor,
  getCloudId:getCloudProjectId,
  setCloudId:setCloudProjectId,
  uploadImage:uploadCloudImage,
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
 saveConfig:saveCloudConfig,
 uid,
 formatTime,
 networkMessage:authNetworkMessage,
 setMessage:(text,kind)=>authSetMessage('collectMessage',text,kind||''),
 defaultTemplateId:DEFAULT_TEMPLATE_ID
})
const gallery=createTemplateGallery({listTemplates,groups:TEMPLATE_GROUPS,getTemplate,templateTag});
function daysLeft(project){return Math.max(0,TRASH_DAYS-Math.floor((Date.now()-(Date.parse(project.deletedAt)||Date.now()))/DAY_MS))}
function renderBinBadge(){const badge=$('#binCount');if(!badge)return;badge.hidden=!trash.length;badge.textContent=String(trash.length)}
let selectMode=false,visibleIds=[];
const selected=new Set(),binSelected=new Set();
const currentSearch=()=>$('#projectSearch')?.value||'';
const actions=createProjectActions({
 getProjects:()=>projects,commitProjects:writeProjects,
 getTrash:()=>trash,commitTrash:writeTrash,
 selected,binSelected,renderProjects,renderBin,currentSearch,
 daysLeft,cloudIdOf,getPublishRecord,publishStorageKey,deleteSite,
 deleteCloudProject,restoreCloudProject,purgeCloudProject,
 purgeLocalData,projectStorageKey,copyCost,ensureProject:ensureCloudProjectFor,uploadImage:uploadCloudImage,
 loadConfig:loadCloudConfig,saveConfig:saveCloudConfig,hasSession:()=>!!readCloudSession(),
 uid,defaultTemplateId:DEFAULT_TEMPLATE_ID
})
const auth=createAuth({
 readSession:readCloudSession,login:loginAccount,register:registerAccount,registerEmail:registerEmailAccount,requestEmailReset,resetEmailPassword,verifyEmail,recover:recoverAccount,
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
function purgeExpiredTrash(){return actions.purgeExpiredTrash()}
async function duplicateProjects(list){return actions.duplicateProjects(list)}
function purgeLocalData(project){clearProjectLocalData(project);setCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id,'')}
function renderBin(){renderRecycleBin({trash,selected:binSelected,getTemplate,formatTime,daysLeft,restoreFromTrash,purgeFromTrash,updateBar:updateBinBar})}
function updateBinBar(){updateRecycleBar({trash,selected:binSelected})}
/* ---- visit statistics ---- */
async function loadStats(){return stats.load()}
function renderStatsProjects(){stats.renderProjects()}

function renderCollectProjects(){collection.renderProjects()}
async function loadCollect(){return collection.load()}

function renderSettings(){const session=readCloudSession();$('#settingsUsername').textContent=session?.username||'';$('#newRecoveryBox').hidden=true;authSetMessage('changePasswordMessage','');authSetMessage('rotateRecoveryMessage','');authSetMessage('settingsEmailMessage','');fetchAccount().then(account=>{$('#settingsEmail').value=account.email||''}).catch(()=>{})}
/* Projects saved in the cloud on another device appear here after signing in. */
async function syncCloudTrash(){await projectSync.pullTrash()}
function remapSelection(previous=[]){
 const before=new Set(selected);
 const oldById=new Map(previous.map(project=>[String(project.id),project]));
 selected.clear();
 for(const oldId of before){
  const direct=projects.find(project=>String(project.id)===String(oldId));
  if(direct){selected.add(direct.id);continue}
  const old=oldById.get(String(oldId));
  const migrated=projects.find(project=>
   String(project.localProjectId||'')===String(oldId)||
   String(project.cloudProjectId||'')===String(oldId)||
   (old&&project.name===old.name&&project.templateId===old.templateId)
  );
  if(migrated)selected.add(migrated.id);
 }
 return before.size!==selected.size||[...before].some(id=>!selected.has(id));
}
async function runCloudImport(){
 loadOverview();
 if(!readCloudSession())return;
 cloudImporting=true;
 const ep=$('#emptyProjects'),eb=ep?.querySelector('b'),epP=ep?.querySelector('p');
 if(!projects.length&&ep){ep.hidden=false;if(eb)eb.textContent='正在同步账号里的活动…';if(epP)epP.textContent='稍等，正在从云端拉取活动。'}
 try{
  const previous=projects.map(project=>({id:project.id,name:project.name,templateId:project.templateId}));
  const {added}=await projectSync.pullProjects();
  const remapped=remapSelection(previous);
  if(added||remapped||projectSync.report().failed){renderProjects($('#projectSearch').value);try{const active=document.querySelector('[data-admin-page].active')?.dataset.adminPage;if(active&&active!=='projects')showPage(active)}catch(e){}}
 }catch(err){console.warn('[admin] cloud pull failed',err)}
 cloudImporting=false;cloudImportDone=true;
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
  await runCloudImport();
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
async function restoreCloudProjects(){
 if(cloudImportPromise)return cloudImportPromise;
 cloudImportPromise=runCloudImport().finally(()=>{cloudImportPromise=null;cloudImportDone=true});
 return cloudImportPromise;
}
function migrateLegacyProject(){
  if(projects.length)return;
  let state=null;
  for(const key of ['onlyevent-studio-v8:01-ip-only:iframe','onlyevent-studio-v8:01:iframe']){
    try{const raw=localStorage.getItem(key);if(raw){state=JSON.parse(raw);break}}catch{}
  }
  if(!state)return;
  const id='legacy-ip-only',templateId=state.templateId||DEFAULT_TEMPLATE_ID;
  const migrated={id,name:state.eventName||'STARDUST ONLY',templateId,status:'draft',updatedAt:new Date().toISOString(),legacy:true};
  localStorage.setItem('onlyevent-studio-v8:'+templateId+':'+id+':iframe',JSON.stringify({...state,projectId:id,templateId}));
  const oldPublish=localStorage.getItem('onlyevent-studio-publish:'+templateId+':iframe');
  if(oldPublish)localStorage.setItem('onlyevent-studio-publish:'+templateId+':'+id+':iframe',oldPublish);
  writeProjects([migrated]);
}
migrateLegacyProject();projects=readProjects();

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
let collabProject=null;
async function manageCollaborators(project){
 if(!readCloudSession()){alert('请先登录主办方账号。');return}
 let cid=project.cloudProjectId||getCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id)||'';
 if(!/^prj_/.test(String(cid))){
  try{
   cid=await ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name});
   const arr=readProjects(),i=arr.findIndex(p=>p.id===project.id);
   if(i>=0){arr[i]={...arr[i],cloudProjectId:cid};writeProjects(arr)}
   project.cloudProjectId=cid;
  }catch(err){alert('这个活动还没有同步到云端，请先打开编辑器保存一次再试。');return}
 }
 // Make sure a project that has never been opened still carries its template and current content before sharing.
 try{
  const cfg=await loadCloudConfig(cid);
  if(cfg&&!cfg.templateId){
   let st=null;try{st=JSON.parse(localStorage.getItem(projectStorageKey(project))||'null')}catch{}
   const tpl=project.templateId||DEFAULT_TEMPLATE_ID;
   const config=st&&typeof st==='object'?{...st,templateId:tpl}:{templateId:tpl,eventName:project.name||''};
   await saveCloudConfig({projectId:cid,config});
  }
 }catch(e){}
 collabProject={project,cid};
 const dlg=$('#collabDialog');if(!dlg)return;
 if(!dlg.dataset.bound){
  dlg.dataset.bound='1';
  $('#collabClose').onclick=()=>dlg.close();
  $('#collabDone').onclick=()=>dlg.close();
  $('#collabAdd').onclick=()=>addCollabMember();
  $('#collabName').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();addCollabMember()}});
 }
 $('#collabTitle').textContent=(project.name||'未命名活动')+' · 协作者';
 $('#collabMessage').textContent='';
 $('#collabName').value='';
 await refreshCollabDialog();
 if(!dlg.open)dlg.showModal();
}
async function refreshCollabDialog(){
 const ctx=collabProject;if(!ctx)return;
 const box=$('#collabMembers');
 let data=null;try{data=await listProjectMembers(ctx.cid)}catch(err){$('#collabOwner').textContent='加载失败：'+(err&&err.message||'请稍后再试');box.innerHTML='';return}
 $('#collabOwner').textContent=data.owner?('创建者：'+data.owner.username):'创建者：—';
 box.innerHTML='';
 const ownerRow=document.createElement('div');ownerRow.className='collab-row';
 const ob=document.createElement('b');ob.textContent=data.owner?data.owner.username:'—';
 const orole=document.createElement('span');orole.className='collab-role';orole.textContent='创建者';
 ownerRow.appendChild(ob);ownerRow.appendChild(orole);box.appendChild(ownerRow);
 for(const m of data.members||[]){
  const row=document.createElement('div');row.className='collab-row';
  const mb=document.createElement('b');mb.textContent=m.username;
  const role=document.createElement('span');role.className='collab-role';role.textContent='协作者';
  row.appendChild(mb);row.appendChild(role);
  if(data.isOwner){
   const rm=document.createElement('button');rm.type='button';rm.className='quiet danger-link';rm.textContent='移除';
   rm.onclick=async()=>{rm.disabled=true;try{await removeProjectMember(ctx.cid,m.id);$('#collabMessage').textContent='已移除：'+m.username;await refreshCollabDialog()}catch(err){$('#collabMessage').textContent=err&&err.message||'移除失败';rm.disabled=false}};
   row.appendChild(rm);
  }
  box.appendChild(row);
 }
 const addRow=$('#collabName')?.closest('label');if(addRow)addRow.hidden=!data.isOwner;
}
async function addCollabMember(){
 const ctx=collabProject;if(!ctx)return;
 const name=String($('#collabName').value||'').trim(),msg=$('#collabMessage');
 if(!name){msg.textContent='请输入对方的主办方名称。';return}
 try{await addProjectMember(ctx.cid,name);msg.textContent='已添加：'+name;$('#collabName').value='';await refreshCollabDialog()}
 catch(err){msg.textContent=err&&err.message||'添加失败'}
}
function renderProjects(filter=''){
 const result=renderProjectList({
  projects,filter,selected,selectMode,
  getTemplate,formatTime,studioUrl,hasUnpublishedChanges,writeProjects,renderOverview,updateSelectBar,
  duplicateProjects,manageCollaborators,unpublishProject,moveToTrash,retryUpload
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
  if(name==='ask'){renderAskProjects();loadAskPage()}
  if(name==='signup'){renderSignupProjects();loadSignupPage()}
}
function renderAskProjects(){
  const select=$('#askProject'),keep=select.value;
  select.innerHTML=projects.map(p=>'<option value="'+p.id+'"></option>').join('');
  [...select.options].forEach((o,i)=>{o.textContent=projectOptionLabel(projects[i])});
  if(keep&&projects.some(p=>p.id===keep))select.value=keep;
}
function loadAskPage(){
  if(!readCloudSession()){authSetMessage('askMessage','请先登录主办方账号。');return}
  return loadAsk({$,getProject:()=>projects.find(p=>p.id===$('#askProject').value)||null,
    cloudIdFor:project=>ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name}),
    message:(t,k)=>authSetMessage('askMessage',t,k||''),
    onCount:n=>{const b=$('#askCount');b.hidden=!n;b.textContent=String(n)}});
}
$('#askProject').onchange=loadAskPage;$('#askRefresh').onclick=loadAskPage;
function renderSignupProjects(){
  const select=$('#signupProject'),keep=select.value;
  select.innerHTML=projects.map(p=>'<option value="'+p.id+'"></option>').join('');
  [...select.options].forEach((o,i)=>{o.textContent=projectOptionLabel(projects[i])});
  if(keep&&projects.some(p=>p.id===keep))select.value=keep;
}
function loadSignupPage(){
  if(!readCloudSession()){authSetMessage('signupMessage','请先登录主办方账号。');return}
  return loadSignups({$,getProject:()=>projects.find(p=>p.id===$('#signupProject').value)||null,
    cloudIdFor:project=>ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name}),
    message:(t,k)=>authSetMessage('signupMessage',t,k||''),
    onCount:n=>{const b=$('#signupCount');b.hidden=!n;b.textContent=String(n)},
    copy:text=>navigator.clipboard?.writeText(text),
    download:(text,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}});
}
$('#signupProject').onchange=loadSignupPage;$('#signupRefresh').onclick=loadSignupPage;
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
function createProject(name){
  const project={id:uid(),name:name.trim()||'未命名活动',templateId:selectedTemplateId,status:'draft',updatedAt:new Date().toISOString(),siteUrl:''};
  writeProjects([...projects,project]);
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
$('#createForm').addEventListener('submit',e=>{e.preventDefault();createProject($('#createProjectName').value)});
let projectSearchTimer=0;
$('#projectSearch').addEventListener('input',e=>{const value=e.target.value;clearTimeout(projectSearchTimer);projectSearchTimer=setTimeout(()=>renderProjects(value),120)});

$('#exportProjectBackupBtn').addEventListener('click',()=>{
 if(!projects.length){alert(cloudImporting?'正在从账号同步活动，请稍后再试。':'目前还没有活动项目可备份。');return}
 const includePublisherCredentials=$('#includePublisherCredentials').checked;
 if(includePublisherCredentials&&!confirm('备份文件将包含已发布网站的管理记录。导入后仍需登录同一主办方账号才能更新或下线网站。确认导出？'))return;
 try{
  const data=makeProjectBackup(projects,localStorage,{includePublisherCredentials});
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
  const result=restoreProjectBackup(data,localStorage,{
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
    $('#settingsEmail').value=result.email||$('#settingsEmail').value;
    $('#settingsEmailPassword').value='';
    authSetMessage('settingsEmailMessage','找回邮箱已更新。','ok');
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

const __syncBinOnOpen=e=>{if(!e.target.closest?.('[data-admin-page="bin"]'))return;setTimeout(()=>{try{syncCloudTrash()}catch(err){}},60)};
try{document.addEventListener('click',__syncBinOnOpen,true)}catch(e){}

async function renderFeedbackPage(){return feedback.render()}
$('#feedbackRefresh')?.addEventListener('click',()=>renderFeedbackPage());
