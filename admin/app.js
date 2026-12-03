import {makeProjectBackup,restoreProjectBackup} from '/admin/project-backup.js';
import {listTemplates,TEMPLATE_GROUPS,DEFAULT_TEMPLATE_ID,getTemplate} from '/v8/templates/registry.js';
import {mountCost,copyCost,removeCost} from '/admin/cost.js';
import {mountDeadlines} from '/admin/deadlines.js';
import {loadAsk} from '/admin/ask.js';
import {loadSignups} from '/admin/signups.js';
import {deleteSite,readCloudSession,loginAccount,registerAccount,recoverAccount,fetchAccount,logoutAccount,listCloudProjects,listCloudTrash,listProjectMembers,addProjectMember,removeProjectMember,loadCloudConfig,deleteCloudProject,restoreCloudProject,purgeCloudProject,getCloudProjectId,setCloudProjectId,getCloudSite,ensureCloudProjectFor,saveCloudConfig,changeAccountPassword,rotateRecoveryCode,deleteAccount,getOverview,sendFeedback,listFeedback,channelLabel,uploadCloudImage,getProjectStats,getCollect,manageCollect,setCollectEntryStatus,deleteCollectEntry,collectLink,cloudMediaUrl} from '/v8/publisher.js';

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
function daysLeft(project){return Math.max(0,TRASH_DAYS-Math.floor((Date.now()-(Date.parse(project.deletedAt)||Date.now()))/DAY_MS))}
function renderBinBadge(){const badge=$('#binCount');if(!badge)return;badge.hidden=!trash.length;badge.textContent=String(trash.length)}
let selectMode=false,visibleIds=[];
const selected=new Set(),binSelected=new Set();
const currentSearch=()=>$('#projectSearch')?.value||'';
function updateSelectBar(){
  $('#projectSelectBar').hidden=!selectMode;
  $('#selectedCount').textContent=String(selected.size);
  $('#bulkDuplicateBtn').disabled=!selected.size;$('#bulkTrashBtn').disabled=!selected.size;
  $('#selectAllProjects').checked=!!visibleIds.length&&visibleIds.every(id=>selected.has(id));
  $('#selectModeBtn').textContent=selectMode?'退出批量管理':'批量管理';
}
// A published site has to go offline before its project can be deleted; its content is kept.
async function takeSiteOffline(project){
  const record=getPublishRecord(project);
  if(!record.siteId||!record.cloudProjectId)return false;
  try{await deleteSite({siteId:record.siteId,projectId:record.cloudProjectId});localStorage.removeItem(publishStorageKey(project));return true}
  catch{return false}
}
async function moveToTrash(list){
  if(!list.length)return;
  const published=list.filter(p=>p.siteUrl).length;
  const ask='把 '+list.length+' 个活动移入回收站？'+(published?'\n其中 '+published+' 个已发布，会先下线网站。':'')+'\n30 天内可以恢复。';
  if(!confirm(ask))return;
  const moved=[],skipped=[];
  for(const project of list){
    if(project.siteUrl&&!(await takeSiteOffline(project))){skipped.push(project.name||'未命名活动');continue}
    moved.push(project);
  }
  if(moved.length){
    const ids=new Set(moved.map(p=>p.id)),when=new Date().toISOString();
    writeTrash([...moved.map(p=>({...p,siteUrl:'',status:'draft',deletedAt:when,cloudProjectId:cloudIdOf(p)||undefined})),...trash]);
    writeProjects(projects.filter(p=>!ids.has(p.id)));
    // Without this the project would come back from the cloud on the next sign-in.
    if(readCloudSession())for(const p of moved){const cid=cloudIdOf(p);if(cid)deleteCloudProject(cid).catch(()=>{})}
  }
  selected.clear();renderProjects(currentSearch());
  if(skipped.length)alert('下面的活动没能删除，网站下线失败：\n'+skipped.join('、')+'\n请稍后再试。');
}
async function restoreFromTrash(list){
  if(!list.length)return;
  const ids=new Set(list.map(p=>p.id)),now=new Date().toISOString();
  writeProjects([...projects,...list.map(({deletedAt,...p})=>({...p,status:'draft',siteUrl:'',updatedAt:now}))]);
  writeTrash(trash.filter(p=>!ids.has(p.id)));
  if(readCloudSession())for(const p of list){if(p.cloudProjectId)restoreCloudProject(p.cloudProjectId).catch(()=>{})}
  binSelected.clear();renderBin();renderProjects(currentSearch());
}
function purgeLocalData(project){clearProjectLocalData(project);setCloudProjectId(project.templateId||DEFAULT_TEMPLATE_ID,project.id,'')}
function purgeFromTrash(list,{ask=true}={}){
  if(!list.length)return;
  if(ask&&!confirm('永久删除 '+list.length+' 个活动？图片也会一起删掉，无法恢复。'))return;
  const ids=new Set(list.map(p=>p.id));
  for(const p of list){purgeLocalData(p);if(p.cloudProjectId&&readCloudSession())purgeCloudProject(p.cloudProjectId).catch(()=>{})}
  writeTrash(trash.filter(p=>!ids.has(p.id)));binSelected.clear();renderBin();
}
function purgeExpiredTrash(){purgeFromTrash(trash.filter(p=>p.deletedAt&&daysLeft(p)<=0),{ask:false})}
async function duplicateProjects(list){
  const made=[];
  for(const project of list){
    const templateId=project.templateId||DEFAULT_TEMPLATE_ID,id=uid();
    const baseName=String(project.name||'未命名活动').replace(/(\s*副本(\s*\d+)?)+$/,'').trim()||'未命名活动';
     const used=new Set([...projects,...trash].map(p=>String(p.name||'')));
     let name=baseName+' 副本',n=2;while(used.has(name)){name=baseName+' 副本 '+n;n++}
     name=name.slice(0,80);
    let state=null;try{state=JSON.parse(localStorage.getItem(projectStorageKey(project))||'null')}catch{}
    if(state&&typeof state==='object'){
      state={...state,projectId:id,templateId,eventName:name};
      try{localStorage.setItem('onlyevent-studio-v8:'+templateId+':'+id+':iframe',JSON.stringify(state))}
      catch{alert('浏览器存储空间不足，没能复制「'+(project.name||'未命名活动')+'」。');continue}
    }
    copyCost(project.id,id);
    made.push({project:{id,name,templateId,status:'draft',siteUrl:'',updatedAt:new Date().toISOString()},state});
  }
  if(!made.length)return 0;
  writeProjects([...projects,...made.map(m=>m.project)]);
  selected.clear();renderProjects(currentSearch());
  // Keep the copy in the cloud right away so deleting the original later cannot take shared images with it.
  if(readCloudSession())for(const {project,state} of made){
    if(state)ensureCloudProjectFor({templateId:project.templateId,projectId:project.id,name:project.name}).then(cid=>saveCloudConfig({projectId:cid,config:state})).catch(()=>{});
  }
  return made.length;
}
function renderBin(){
  const grid=$('#binGrid');grid.innerHTML='';
  $('#emptyBin').hidden=trash.length>0;
  [...trash].sort((a,b)=>String(b.deletedAt||'').localeCompare(String(a.deletedAt||''))).forEach(project=>{
    const frag=$('#binCardTemplate').content.cloneNode(true),card=frag.querySelector('.bin-card');
    card.dataset.projectId=project.id;
    card.querySelector('.project-card-title b').textContent=project.name||'未命名活动';
     if(project.shared){const sb=document.createElement('span');sb.className='shared-badge';sb.textContent='共享';card.querySelector('.project-card-title b').after(sb)}
    card.querySelector('.project-card-title span').textContent='还剩 '+daysLeft(project)+' 天自动清除';
    card.querySelector('.project-template').textContent=getTemplate(project.templateId)?.label||project.templateId||'模板';
    card.querySelector('.project-time').textContent='删除于 '+formatTime(project.deletedAt);
    const input=card.querySelector('.select-project');input.checked=binSelected.has(project.id);card.classList.toggle('is-selected',input.checked);
    input.onchange=()=>{input.checked?binSelected.add(project.id):binSelected.delete(project.id);card.classList.toggle('is-selected',input.checked);updateBinBar()};
    card.querySelector('.restore-project').onclick=()=>restoreFromTrash([project]);
    card.querySelector('.purge-project').onclick=()=>purgeFromTrash([project]);
    grid.appendChild(frag);
  });
  updateBinBar();
}
function updateBinBar(){
  for(const id of [...binSelected])if(!trash.some(p=>p.id===id))binSelected.delete(id);
  $('#binSelectedCount').textContent=String(binSelected.size);
  $('#binRestoreBtn').disabled=!binSelected.size;$('#binPurgeBtn').disabled=!binSelected.size;
  $('#binEmptyBtn').hidden=!trash.length;
  $('#selectAllBin').checked=!!trash.length&&trash.every(p=>binSelected.has(p.id));
}
/* ---- visit statistics ---- */
async function loadStats(){
  const project=projects.find(p=>p.id===$('#statsProject').value);
  $('#statsCards').hidden=true;$('#statsChartBox').hidden=true;$('#statsChannelBox').hidden=true;$('#statsDeviceBox').hidden=true;$('#statsClickBox').hidden=true;authSetMessage('statsMessage','');
  if(!project){authSetMessage('statsMessage','还没有活动，先去「模板库」新建一个。');return}
  if(!readCloudSession()){authSetMessage('statsMessage','请先登录主办方账号。');return}
  try{
    const cid=await ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name});
    const s=await getProjectStats(cid);
    if(!s.published){authSetMessage('statsMessage','这个活动还没发布，发布后才有数据。');return}
    $('#statToday').textContent=s.today;$('#statWeek').textContent=s.last7;$('#statMonth').textContent=s.last30;$('#statTotal').textContent=s.total;
    const max=Math.max(1,...s.days.map(d=>d.views)),bars=$('#statsBars');bars.innerHTML='';
    s.days.forEach(d=>{const bar=document.createElement('i');bar.style.height=Math.round(d.views/max*100)+'%';bar.title=d.day+'：'+d.views+' 次';bar.classList.toggle('zero',!d.views);bars.appendChild(bar)});
    const tagged=(s.channels||[]).reduce((n,c)=>n+c.views,0),rows=[...(s.channels||[]).map(c=>[channelLabel(c.channel),c.views])];
    if(s.last30-tagged>0)rows.push(['直接访问',s.last30-tagged]);
    const top=Math.max(1,...rows.map(r=>r[1]));
    $('#statsChannels').innerHTML=rows.length?rows.map(r=>'<div class="stats-channel"><span></span><i style="width:'+Math.round(r[1]/top*100)+'%"></i><b></b></div>').join(''):'<p>还没有访问。</p>';
    $('#statsChannels').querySelectorAll('.stats-channel').forEach((el,i)=>{el.querySelector('span').textContent=rows[i][0];el.querySelector('b').textContent=rows[i][1]+' 次'});
    const deviceLabels={mobile:'手机',tablet:'平板',desktop:'桌面'};
    const deviceRows=['mobile','tablet','desktop'].map(k=>[deviceLabels[k],(s.devices||[]).find(d=>d.device===k)?.views||0]);
    const deviceTop=Math.max(1,...deviceRows.map(r=>r[1]));
    $('#statsDevices').innerHTML=deviceRows.map(r=>'<div class="stats-channel"><span></span><i style="width:'+Math.round(r[1]/deviceTop*100)+'%"></i><b></b></div>').join('');
    $('#statsDevices').querySelectorAll('.stats-channel').forEach((el,i)=>{el.querySelector('span').textContent=deviceRows[i][0];el.querySelector('b').textContent=deviceRows[i][1]+' 次'});
    const renderClicks=(selector,items)=>{
      const box=$(selector);box.textContent='';
      if(!items?.length){const p=document.createElement('p');p.className='stats-click-empty';p.textContent='还没有点击';box.appendChild(p);return}
      items.forEach(item=>{const row=document.createElement('div');row.className='stats-click-row';const label=document.createElement('span');label.textContent=item.label||item.key;const n=document.createElement('b');n.textContent=item.views+' 次';row.append(label,n);box.appendChild(row)});
    };
    renderClicks('#statsClickBooths',s.clicks?.booth);
    renderClicks('#statsClickProducts',s.clicks?.product);
    renderClicks('#statsClickTickets',s.clicks?.ticket);
    $('#statsCards').hidden=false;$('#statsChartBox').hidden=false;$('#statsChannelBox').hidden=false;$('#statsDeviceBox').hidden=false;$('#statsClickBox').hidden=false;
  }catch(err){authSetMessage('statsMessage',authNetworkMessage(err),'error')}
}
function renderStatsProjects(){
  const select=$('#statsProject'),keep=select.value;
  select.innerHTML='';projects.forEach(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=projectOptionLabel(p);select.appendChild(o)});
  if(keep&&projects.some(p=>p.id===keep))select.value=keep;
}

/* ---- circle collection ---- */
let collectCloudId='',collectForm=null,collectEntries=[];
const collectProject=()=>projects.find(p=>p.id===$('#collectProject').value)||null;
function collectMsg(text,kind){authSetMessage('collectMessage',text,kind||'')}
function renderCollectProjects(){
  const select=$('#collectProject'),keep=select.value;
  select.innerHTML=projects.map(p=>'<option value="'+p.id+'">'+String(projectOptionLabel(p)).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'})[c])+'</option>').join('');
  if(keep&&projects.some(p=>p.id===keep))select.value=keep;
}
async function loadCollect(){
  const project=collectProject();
  $('#collectSetup').hidden=true;$('#collectLinkBox').hidden=true;$('#collectList').innerHTML='';$('#collectEmpty').hidden=true;collectMsg('');
  collectCloudId='';collectForm=null;collectEntries=[];
  if(!project){collectMsg('还没有活动，先去「模板库」新建一个。');return}
  if(!readCloudSession()){collectMsg('请先登录主办方账号。');return}
  if((getTemplate(project.templateId)?.studioPages?.hidden||[]).includes('booths')){collectMsg('这个活动用的模板没有摊位页，不能收集社团。');return}
  try{
    collectCloudId=await ensureCloudProjectFor({templateId:project.templateId||DEFAULT_TEMPLATE_ID,projectId:project.id,name:project.name});
    const data=await getCollect(collectCloudId);collectForm=data.form;collectEntries=data.entries||[];
  }catch(err){collectMsg(authNetworkMessage(err),'error');return}
  renderCollect();
}
function renderCollect(){
  const form=collectForm;
  $('#collectSetup').hidden=!!form;$('#collectLinkBox').hidden=!form;
  if(form){
    $('#collectLinkInput').value=collectLink(form.token);
    $('#collectState').textContent=form.open?'收集中':'已关闭';$('#collectState').classList.toggle('off',!form.open);
    $('#collectToggle').textContent=form.open?'关闭收集':'重新开启';
  }
  const list=$('#collectList');list.innerHTML='';
  $('#collectEmpty').hidden=!form||collectEntries.length>0;
  const label={pending:'待审核',approved:'已加入摊位',rejected:'未通过'};
  const pending=collectEntries.filter(e=>e.status==='pending').length,badge=$('#collectCount');
  badge.hidden=!pending;badge.textContent=String(pending);
  collectEntries.forEach(entry=>{
    const d=entry.data||{},frag=$('#collectEntryTemplate').content.cloneNode(true),card=frag.querySelector('.collect-entry');
    card.classList.add('is-'+entry.status);
    card.querySelector('.collect-title b').textContent=d.name||'未命名社团';
    card.querySelector('.collect-title small').textContent=[d.type,formatTime(entry.createdAt)].filter(Boolean).join(' · ');
    card.querySelector('.collect-pill').textContent=label[entry.status]||entry.status;
    if(d.logo)card.querySelector('.collect-logo').style.backgroundImage='url("'+cloudMediaUrl(d.logo)+'")';
    card.querySelector('.collect-intro').textContent=d.intro||'（没有填写介绍）';
    card.querySelector('.collect-contact').textContent='联系方式：'+(d.contact||'—');
    const products=card.querySelector('.collect-products');
    (d.products||[]).forEach(p=>{
      const item=document.createElement('div');item.className='collect-product';
      const img=document.createElement('i');if(p.image)img.style.backgroundImage='url("'+cloudMediaUrl(p.image)+'")';
      const name=document.createElement('b');name.textContent=p.name;
      const price=document.createElement('span');price.textContent=p.price||'';
      item.append(img,name,price);products.appendChild(item);
    });
    card.querySelector('.approve').onclick=()=>approveEntry(entry,card.querySelector('.collect-no input').value.trim());
    card.querySelector('.reject').onclick=()=>changeEntry(entry,'rejected');
    card.querySelector('.remove').onclick=async()=>{if(!confirm('删除这条提交？删除后找不回来。'))return;try{await deleteCollectEntry(collectCloudId,entry.id);collectEntries=collectEntries.filter(e=>e.id!==entry.id);renderCollect()}catch(err){collectMsg(authNetworkMessage(err),'error')}};
    if(entry.status==='rejected'){const back=document.createElement('button');back.type='button';back.className='quiet';back.textContent='恢复待审';back.onclick=()=>changeEntry(entry,'pending');card.querySelector('.collect-ops').prepend(back)}
    list.appendChild(frag);
  });
}
// CSV with a BOM so Excel opens the Chinese text correctly.
function exportCollect(){
  const project=collectProject();if(!project)return;
  if(!collectEntries.length){collectMsg('还没有人提交。');return}
  let booths=[];try{booths=JSON.parse(localStorage.getItem(projectStorageKey(project))||'{}').booths||[]}catch{}
  const noByName=new Map(booths.map(b=>[b.name,b.no]));
  const label={pending:'待审核',approved:'已通过',rejected:'未通过'};
  const cell=v=>{const s=String(v??'');return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const contactText=v=>v===''||v==null? '': '\t'+v;
  const rows=[['摊位号','社团名称','类型','介绍','联系方式','制品','状态','提交时间']];
  [...collectEntries].sort((a,b)=>(a.status==='approved'?0:1)-(b.status==='approved'?0:1)||String(a.createdAt).localeCompare(String(b.createdAt))).forEach(e=>{
    const d=e.data||{};
    rows.push([noByName.get(d.name)||'',d.name,d.type,d.intro,contactText(d.contact),(d.products||[]).map(p=>p.name+(p.price?' '+p.price:'')).join('；'),label[e.status]||e.status,formatTime(e.createdAt)]);
  });
  const blob=new Blob(['﻿'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(project.name||'活动')+'-社团名单.csv';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
async function changeEntry(entry,status){
  try{await setCollectEntryStatus(collectCloudId,entry.id,status);entry.status=status;renderCollect()}
  catch(err){collectMsg(authNetworkMessage(err),'error')}
}
// The approved entry becomes a normal booth in the project, so every template shows it the same way.
async function approveEntry(entry,no){
  const project=collectProject();if(!project)return;
  const d=entry.data||{},key=projectStorageKey(project);
  let state=null;try{state=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  try{if(!state)state=await loadCloudConfig(collectCloudId)}catch(err){collectMsg(authNetworkMessage(err),'error');return}
  if(!state||typeof state!=='object'){collectMsg('这个活动还没在编辑器里保存过，请先进编辑器保存一次。','error');return}
  const booth={id:uid(),no,name:d.name||'',logo:cloudMediaUrl(d.logo||''),type:d.type||'',intro:d.intro||'',products:(d.products||[]).map(p=>({id:uid(),name:p.name||'',tag:'',price:p.price||'',note:p.note||'',image:cloudMediaUrl(p.image||'')}))};
  state.booths=[...(Array.isArray(state.booths)?state.booths:[]),booth];
  try{localStorage.setItem(key,JSON.stringify(state))}catch{collectMsg('浏览器存储空间不足，没能加入摊位。','error');return}
  try{await saveCloudConfig({projectId:collectCloudId,config:state})}catch{}
  await changeEntry(entry,'approved');
  collectMsg('已加入摊位：'+booth.name+(no?'（'+no+'）':'')+'。记得回编辑器点「更新网站」。','ok');
}
function renderSyncReport(){
 const r=localSyncReport,el=document.querySelector('#diagSyncReport');
 if(el)el.textContent='本次本地补传：恢复 '+r.restored+'，新上传 '+r.uploaded+'，无本地数据 '+r.noState+'，失败 '+r.failed+'，已在云端 '+r.already+'。';
}
function renderDiagnosticsLocal(){
 const session=readCloudSession();
 $('#diagOrigin')&&($('#diagOrigin').textContent=location.origin);
 $('#diagUsername')&&($('#diagUsername').textContent=session?.username||'未登录');
 $('#diagUserId')&&($('#diagUserId').textContent=session?.userId||'—');
 $('#diagLocalProjects')&&($('#diagLocalProjects').textContent=String(projects.length));
 $('#diagLocalTrash')&&($('#diagLocalTrash').textContent=String(trash.length));
}
async function updateCloudDiagnostics(){
 const session=readCloudSession();
 if(!session){$('#diagCloudProjects')&&($('#diagCloudProjects').textContent='未登录');$('#diagCloudTrash')&&($('#diagCloudTrash').textContent='—');return}
 try{
  const [remote,remoteTrash]=await Promise.all([listCloudProjects(),listCloudTrash()]);
  $('#diagCloudProjects')&&($('#diagCloudProjects').textContent=String(remote.length));
  $('#diagCloudTrash')&&($('#diagCloudTrash').textContent=String(remoteTrash.length));
 }catch(err){
  $('#diagCloudProjects')&&($('#diagCloudProjects').textContent='读取失败');
  $('#diagCloudTrash')&&($('#diagCloudTrash').textContent='—');
 }
}
async function syncFromDiagnostics(){
 const btn=$('#diagRefreshBtn'),msg=$('#diagMessage');if(btn)btn.disabled=true;if(msg)msg.textContent='正在同步…';
 try{
  await Promise.allSettled([restoreCloudProjects(),syncCloudTrash()]);
  renderDiagnosticsLocal();renderSyncReport();await updateCloudDiagnostics();if(msg)msg.textContent='已从云端重新同步。';
 }catch(err){if(msg)msg.textContent='同步失败：'+(err?.message||'网络错误')}
 finally{if(btn)btn.disabled=false}
}
function renderSettings(){
  $('#settingsUsername').textContent=readCloudSession()?.username||'';
  renderDiagnosticsLocal();updateCloudDiagnostics();
  $('#newRecoveryBox').hidden=true;authSetMessage('changePasswordMessage','');authSetMessage('rotateRecoveryMessage','');
}
/* Projects saved in the cloud on another device appear here after signing in. */
async function syncCloudTrash(){
 if(!readCloudSession())return;
 let remote=[];try{remote=await listCloudTrash()}catch{return}
 if(!remote.length)return;
 const known=new Set(trash.map(p=>p.cloudProjectId||p.id));
 const templateIds=new Set(listTemplates().map(t=>t.id));
 const added=remote.filter(p=>!known.has(p.id)).map(p=>({id:p.id,name:p.name||'未命名活动',templateId:p.templateId||DEFAULT_TEMPLATE_ID,status:'draft',siteUrl:'',updatedAt:p.updatedAt,cloudProjectId:p.id,deletedAt:p.deletedAt||new Date().toISOString()}));
 if(added.length){writeTrash([...trash,...added]);renderBinBadge();try{renderBin()}catch(e){}}
}
let localSyncReport={uploaded:0,restored:0,noState:0,failed:0,already:0};
async function pushLocalOnlyProjects(remoteIds=new Set()){
 if(!readCloudSession())return;
 localSyncReport={uploaded:0,restored:0,noState:0,failed:0,already:0};
 let changed=false;
 for(const project of projects){
  const templateId=project.templateId||DEFAULT_TEMPLATE_ID;
  const linked=project.cloudProjectId||getCloudProjectId(templateId,project.id)||'';
  if(linked&&remoteIds.has(linked)){localSyncReport.already++;continue}
  let state=readLocalProjectState(project);
  if(!state||typeof state!=='object'){localSyncReport.noState++;continue}
  try{
   let cid=linked;
   if(cid){try{await restoreCloudProject(cid);localSyncReport.restored++}catch{setCloudProjectId(templateId,project.id,'');delete project.cloudProjectId;cid=''}}
   if(!cid){cid=await ensureCloudProjectFor({templateId,projectId:project.id,name:project.name||state.eventName||'未命名活动'});localSyncReport.uploaded++}
   let baseVersion='';try{const current=await loadCloudConfig(cid);baseVersion=current?.version||current?.project?.version||current?.project?.updatedAt||''}catch{}
   await saveCloudConfig({projectId:cid,config:{...state,templateId},baseVersion});
   project.cloudProjectId=cid;project.localProjectId=project.id;project.updatedAt=new Date().toISOString();
   setCloudProjectId(templateId,project.id,cid);changed=true;
  }catch(err){localSyncReport.failed++;console.warn('[admin] local project upload failed',project.id,err)}
 }
 if(changed)writeProjects(projects);
}
async function runCloudImport(){
 loadOverview();
 if(!readCloudSession())return;
 cloudImporting=true;
 const ep=$('#emptyProjects'),eb=ep?.querySelector('b'),epP=ep?.querySelector('p');
 if(!projects.length&&ep){ep.hidden=false;if(eb)eb.textContent='正在同步账号里的活动…';if(epP)epP.textContent='稍等，正在从云端拉取活动。'}
 let remote=[];try{remote=await listCloudProjects()}catch{cloudImporting=false;cloudImportDone=true;return}
 await pushLocalOnlyProjects(new Set(remote.map(p=>p.id)));
 try{remote=await listCloudProjects()}catch{}
 const remoteIds=new Set(remote.map(p=>p.id));
 const staleShared=projects.filter(p=>p.shared&&!remoteIds.has(p.cloudProjectId||p.id));
 if(staleShared.length){writeProjects(projects.filter(p=>!staleShared.includes(p)));try{renderProjects($('#projectSearch').value)}catch(e){}}
 const known=new Set([...projects,...trash].map(p=>p.cloudProjectId||getCloudProjectId(p.templateId||DEFAULT_TEMPLATE_ID,p.id)).filter(Boolean));
 const templateIds=new Set(listTemplates().map(t=>t.id));
 const added=[];
 const restorePublication=async item=>{
  if(!item.visitorSiteUrl)return;
  const key='onlyevent-studio-publish:'+item.templateId+':'+(projects.find(p=>(p.cloudProjectId||getCloudProjectId(p.templateId||DEFAULT_TEMPLATE_ID,p.id))===item.id)?.id||item.id)+':iframe';
  try{if(JSON.parse(localStorage.getItem(key)||'{}').siteId)return}catch{}
  if(item.siteId){try{localStorage.setItem(key,JSON.stringify({siteId:item.siteId,cloudProjectId:item.id,slug:(String(item.visitorSiteUrl||'').replace(/^https?:\/\//,'').split('.onlyevent.cn')[0])||'',url:item.visitorSiteUrl,publishedAt:item.updatedAt}))}catch{};return}
  try{const site=await getCloudSite(item.id);if(site)localStorage.setItem(key,JSON.stringify({siteId:site.id,cloudProjectId:item.id,slug:site.slug,url:site.url,publishedAt:site.updated_at}))}catch{}
 };
 const localTemplateByCloud=new Map(),localTemplateByLocalId=new Map();
 for(const p of [...projects,...trash]){const cid=p.cloudProjectId||getCloudProjectId(p.templateId||DEFAULT_TEMPLATE_ID,p.id);if(cid)localTemplateByCloud.set(cid,p.templateId||'');if(p.localProjectId)localTemplateByLocalId.set(p.localProjectId,p.templateId||'')}
 const remoteResolved=remote.map(item=>{let tpl=item.templateId;if(!tpl){tpl=localTemplateByCloud.get(item.id)||localTemplateByLocalId.get(item.localProjectId)||''}return {...item,templateId:tpl,_backfill:!!tpl&&!item.templateId}});
 const knownHits=remoteResolved.filter(item=>known.has(item.id)||projects.some(p=>p.id===item.id));
 await Promise.all(knownHits.map(restorePublication));
 const candidates=remoteResolved.filter(item=>!known.has(item.id)&&!projects.some(p=>p.id===item.id));
 await Promise.all(candidates.map(async item=>{
  try{
   let config=item.config||await loadCloudConfig(item.id);
   if(!config||typeof config!=='object')return;
   const resolvedTemplate=(item.templateId&&templateIds.has(item.templateId))?item.templateId:((config.templateId&&templateIds.has(config.templateId))?config.templateId:DEFAULT_TEMPLATE_ID);
   if(item._backfill&&!config.templateId){config={...config,templateId:resolvedTemplate};try{await saveCloudConfig({projectId:item.id,config})}catch(e){}}
   localStorage.setItem('onlyevent-studio-v8:'+resolvedTemplate+':'+item.id+':iframe',JSON.stringify({...config,projectId:item.id,templateId:resolvedTemplate}));
   setCloudProjectId(resolvedTemplate,item.id,item.id);
   await restorePublication({...item,templateId:resolvedTemplate});
   added.push({id:item.id,name:item.name||config.eventName||'未命名活动',templateId:resolvedTemplate,status:item.visitorSiteUrl?'published':'draft',siteUrl:item.visitorSiteUrl||'',updatedAt:item.updatedAt,cloudProjectId:item.id,shared:!!item.shared});
  }catch(e){}
 }));
 if(added.length){writeProjects([...projects,...added]);renderProjects($('#projectSearch').value);try{const active=document.querySelector('[data-admin-page].active')?.dataset.adminPage;if(active&&active!=='projects')showPage(active)}catch(e){}}
 cloudImporting=false;cloudImportDone=true;
 if(eb)eb.textContent='还没有活动项目';if(epP)epP.textContent='还没有活动，先去模板库挑一个模板。';cloudImporting=false;cloudImportDone=true;cloudImportDone=true;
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

let templateFilter='all';
function renderTemplateFilters(){
  const all=listTemplates(),row=$('#templateFilters');row.innerHTML='';
  const options=[{id:'all',label:'全部',count:all.length},...TEMPLATE_GROUPS.map(g=>({id:g.id,label:g.label,count:all.filter(t=>t.group===g.id).length})).filter(g=>g.count)];
  options.forEach(o=>{
    const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.filter=o.id;
    b.className=o.id===templateFilter?'active':'';b.setAttribute('aria-selected',String(o.id===templateFilter));
    b.innerHTML='<span></span><i></i>';b.firstChild.textContent=o.label;b.lastChild.textContent=String(o.count);
    row.appendChild(b);
  });
}
function renderTemplates(){
  renderTemplateFilters();
  const templates=listTemplates().filter(t=>templateFilter==='all'||t.group===templateFilter),grid=$('#templateGrid');grid.innerHTML='';
  templates.forEach(template=>{
    const card=document.createElement('article');
    card.className='template-card template-art-'+String(template.artDirection||'default').replace(/[^a-z0-9-]/gi,'');
    card.dataset.templateId=template.id;card.dataset.group=template.group||'';
    const label=template.label.replace(/[<>&"]/g,'');
    card.innerHTML='<button class="template-cover" type="button" data-preview="'+template.id+'" aria-label="预览 '+label+'"><img src="/admin/covers/template-'+template.id.slice(0,2)+'.png" alt="'+label+' 的首页" loading="lazy"><span class="template-cover-hint">点击预览</span></button>'+
      '<div class="template-card-body"><span>模板 '+template.id.slice(0,2)+'</span><h2>'+label+'</h2><p></p><div class="template-card-footer"><span class="template-tag"></span><div class="template-card-actions"><button class="preview-template" data-preview="'+template.id+'" type="button">预览</button><button class="use-template" data-template="'+template.id+'" type="button">使用此模板</button></div></div></div>';
    card.querySelector('p').textContent=template.description;
    card.querySelector('.template-tag').textContent=templateTag(template);
    grid.appendChild(card);
  });
}
// Preview: the real template with its sample content, on a desktop or a phone width, without creating a project.
function openPreview(templateId){
  const t=getTemplate(templateId);previewTemplateId=t.id;
  $('#previewTitle').textContent=t.label;$('#previewText').textContent=templateTag(t);
  qa('[data-preview-device]').forEach(b=>b.classList.toggle('active',b.dataset.previewDevice==='desktop'));
  $('#previewStage').classList.remove('mobile');
  $('#previewFrame').src='/v8/preview.html?template='+encodeURIComponent(t.id)+'&project=default&embed=1';
  $('#previewDialog').showModal();
}
function closePreview(){$('#previewDialog').close();$('#previewFrame').src='about:blank'}
let previewTemplateId='';
// Start-page numbers: the local ones are always known, the cloud ones arrive after sign-in.
let overviewCloud=null;
const hasUnpublishedChanges=project=>{
  if(!project.siteUrl)return false;
  const at=Date.parse(getPublishRecord(project).publishedAt||''),edited=Date.parse(project.updatedAt||'');
  return Number.isFinite(at)&&Number.isFinite(edited)&&edited-at>60000;
};
let redrawDeadlines=null;
function renderDeadlines(){
  if(!redrawDeadlines)redrawDeadlines=mountDeadlines($('#deadlinePanel'),{getProjects:()=>projects,readState:p=>{try{return JSON.parse(localStorage.getItem(projectStorageKey(p))||'null')}catch{return null}}});
  else redrawDeadlines();
}
function renderOverview(){
  renderDeadlines();
  $('#ovProjects').textContent=String(projects.length);
  $('#ovPublished').textContent=String(projects.filter(p=>p.siteUrl).length);
  const stale=projects.filter(hasUnpublishedChanges).length;
  $('#ovStale').hidden=!stale;$('#ovStaleCount').textContent=String(stale);
  const cloud=overviewCloud;
  $('#ovPendingBtn').hidden=!cloud||!cloud.pendingCircles;
  $('#ovViewsBtn').hidden=!cloud||!cloud.views7;
  if(cloud){
    $('#ovPending').textContent=String(cloud.pendingCircles);$('#ovViews').textContent=String(cloud.views7);
    const badge=$('#collectCount');badge.hidden=!cloud.pendingCircles;badge.textContent=String(cloud.pendingCircles);
  }
}
async function loadOverview(){
  if(!readCloudSession())return;
  try{overviewCloud=await getOverview();renderOverview()}catch{}
}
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
function dedupeProjects(list){
  const seen=new Set(),out=[];
  for(const p of [...list].sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||'')))){
    const keys=[p.cloudProjectId&&'c:'+p.cloudProjectId,p.localProjectId&&'l:'+p.localProjectId,'i:'+p.id].filter(Boolean);
    if(keys.some(k=>seen.has(k)))continue;
    keys.forEach(k=>seen.add(k));out.push(p);
  }
  return out;
}
function renderProjects(filter=''){
  const unique=dedupeProjects(projects);
  if(unique.length!==projects.length){projects=unique;writeProjects(projects)}
  const term=filter.trim().toLocaleLowerCase(),grid=$('#projectGrid'),empty=$('#emptyProjects');
  grid.innerHTML='';
  const visible=projects.filter(p=>!term||String(p.name||'').toLocaleLowerCase().includes(term));
  visibleIds=visible.map(p=>p.id);
  $('#projectCount').textContent=String(projects.length);
  renderOverview();
  empty.hidden=projects.length>0;
  visible.sort((a,b)=>String(b.updatedAt||'').localeCompare(String(a.updatedAt||''))).forEach(project=>{
    const frag=$('#projectCardTemplate').content.cloneNode(true),card=frag.querySelector('.project-card');
    const status=project.siteUrl?'published':'draft';
    card.dataset.projectId=project.id;
    card.classList.toggle('is-selected',selected.has(project.id));
    const pick=card.querySelector('.card-select'),pickInput=pick.querySelector('input');
    pick.hidden=!selectMode;pickInput.checked=selected.has(project.id);
    pickInput.onchange=()=>{pickInput.checked?selected.add(project.id):selected.delete(project.id);card.classList.toggle('is-selected',pickInput.checked);updateSelectBar()};
    card.querySelector('.duplicate-project').onclick=async()=>{await duplicateProjects([project])};
     const collabBtn=card.querySelector('.collab-project');if(collabBtn)collabBtn.onclick=()=>manageCollaborators(project);
    card.querySelector('.project-card-title b').textContent=project.name||'未命名活动';
    card.querySelector('.project-card-title span').textContent=project.siteUrl||'尚未发布游客网站';
     if(project.shared){const sb=document.createElement('span');sb.className='shared-badge';sb.textContent='共享';card.querySelector('.project-card-title b').after(sb)}
    card.querySelector('.project-template').textContent=getTemplate(project.templateId)?.label||project.templateId||'模板';
    const timeEl=card.querySelector('.project-time');timeEl.textContent='更新 '+formatTime(project.updatedAt);
    
    const st=card.querySelector('.project-status'),stale=hasUnpublishedChanges(project);st.textContent=stale?'有未发布修改':status==='published'?'已发布':'草稿';st.classList.toggle('published',status==='published'&&!stale);st.classList.toggle('stale-pill',stale);
    card.querySelector('.edit-project').onclick=()=>location.href=studioUrl(project);
    const open=card.querySelector('.open-site'),unpublish=card.querySelector('.unpublish-site');
    if(project.siteUrl){
      open.hidden=false;open.href=project.siteUrl;unpublish.hidden=false;
      open.addEventListener('click',e=>{
        e.preventDefault();
        const url=String(project.siteUrl||'').trim();
        if(!/^https?:\/\//i.test(url)){alert('这个项目没有有效的游客网站地址。');return}
        const win=window.open(url,'_blank','noopener');
        if(!win)location.href=url;
      });
    }
    unpublish.onclick=()=>unpublishProject(project);
    card.querySelector('.delete-project').onclick=()=>moveToTrash([project]);
    grid.appendChild(frag);
  });
  if(!visible.length&&projects.length){grid.innerHTML='<div class="empty-projects" style="grid-column:1/-1"><b>没有找到匹配项目</b><p>换一个关键词试试。</p></div>'}
  updateSelectBar();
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
$('#templateFilters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;templateFilter=b.dataset.filter;renderTemplates()});
qa('[data-preview-device]').forEach(b=>b.onclick=()=>{
  qa('[data-preview-device]').forEach(x=>x.classList.toggle('active',x===b));
  $('#previewStage').classList.toggle('mobile',b.dataset.previewDevice==='mobile');
});
$('#previewClose').onclick=closePreview;
$('#previewDialog').addEventListener('cancel',()=>{$('#previewFrame').src='about:blank'});
$('#previewUse').onclick=()=>{const id=previewTemplateId;closePreview();openCreate(id)};
$('#createCancel').onclick=()=>$('#createDialog').close();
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
$('#collectEnable').onclick=async()=>{try{collectForm=(await manageCollect(collectCloudId,'enable')).form;renderCollect()}catch(err){collectMsg(authNetworkMessage(err),'error')}};
$('#collectToggle').onclick=async()=>{try{collectForm=(await manageCollect(collectCloudId,collectForm.open?'close':'open')).form;renderCollect()}catch(err){collectMsg(authNetworkMessage(err),'error')}};
$('#collectReset').onclick=async()=>{if(!confirm('换新链接后，已经发出去的旧链接会马上失效。继续吗？'))return;try{collectForm=(await manageCollect(collectCloudId,'reset')).form;renderCollect()}catch(err){collectMsg(authNetworkMessage(err),'error')}};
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
$('#diagRefreshBtn')?.addEventListener('click',syncFromDiagnostics);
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
$('#collectExport').onclick=()=>exportCollect();


/* -------------------------------------------------------------------------- */
/* Organizer accounts v2.0.0 — stored in the convention-publisher Worker (D1). */
/* -------------------------------------------------------------------------- */
function authSetMessage(id,text,type=''){
  const el=$('#'+id);if(!el)return;
  el.textContent=text||'';
  el.className='auth-message'+(type?' '+type:'');
}
function authNormalizeName(v){return String(v||'').trim().replace(/\s+/g,' ')}
function authShowAdmin(session){
  $('#authShell').hidden=true;
  $('#adminShell').hidden=false;
  $('#authAccountActions').hidden=false;
  $('#authCurrentUser').textContent=session?.username||'主办方';
  const fbBtn=$('#feedbackInboxBtn');if(fbBtn)fbBtn.hidden=String(session?.username||'').toLowerCase()!=='admin';
  document.body.classList.add('auth-signed-in');
}
function authShowGate(){
  $('#authShell').hidden=false;
  $('#adminShell').hidden=true;
  $('#authAccountActions').hidden=true;
  document.body.classList.remove('auth-signed-in');
}
function authShowPage(page){
  document.querySelectorAll('[data-auth-page]').forEach(btn=>btn.classList.toggle('active',btn.dataset.authPage===page));
  document.querySelectorAll('[data-auth-panel]').forEach(panel=>{
    const on=panel.dataset.authPanel===page;
    panel.hidden=!on;panel.classList.toggle('active',on);
  });
  $('#authRecoveryCodeResult').hidden=true;
  if(page!=='recovery'){
    $('#authEmailResetForm').hidden=true;
    $('#authEmailRecoveryForm').hidden=false;
    $('#authDemoMail').hidden=true;
  }
  ['authLoginMessage','authQuickMessage','authEmailMessage','authRecoveryMessage','authRecoveryEmailMessage','authEmailResetMessage'].forEach(id=>authSetMessage(id,''));
}
function authSetRegisterMode(mode){
  document.querySelectorAll('[data-register-mode]').forEach(b=>b.classList.toggle('active',b.dataset.registerMode===mode));
  document.querySelectorAll('[data-register-panel]').forEach(p=>p.hidden=p.dataset.registerPanel!==mode);
}
function authSetRecoveryMode(mode){
  document.querySelectorAll('[data-recovery-mode]').forEach(b=>b.classList.toggle('active',b.dataset.recoveryMode===mode));
  document.querySelectorAll('[data-recovery-panel]').forEach(p=>p.hidden=p.dataset.recoveryPanel!==mode);
  $('#authEmailResetForm').hidden=true;
}
function authNetworkMessage(err){
  return err?.status?err.message:'无法连接账号服务，请检查网络后重试。';
}

document.querySelectorAll('[data-auth-page]').forEach(btn=>btn.addEventListener('click',()=>authShowPage(btn.dataset.authPage)));
document.querySelectorAll('[data-register-mode]').forEach(btn=>btn.addEventListener('click',()=>authSetRegisterMode(btn.dataset.registerMode)));
document.querySelectorAll('[data-recovery-mode]').forEach(btn=>btn.addEventListener('click',()=>authSetRecoveryMode(btn.dataset.recoveryMode)));
$('#authForgotBtn')?.addEventListener('click',()=>{authShowPage('recovery');authSetRecoveryMode('code')});
$('#authRecoveryBack')?.addEventListener('click',()=>authShowPage('login'));

$('#authLoginForm')?.addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('authLoginMessage','');
  const btn=e.submitter;btn.disabled=true;
  try{
    const session=await loginAccount({username:authNormalizeName($('#authLoginAccount').value),password:$('#authLoginPassword').value});
    authShowAdmin(session);restoreCloudProjects();syncCloudTrash();
  }catch(err){authSetMessage('authLoginMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});

$('#authQuickRegisterForm')?.addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('authQuickMessage','');
  const btn=e.submitter;btn.disabled=true;
  try{
    const p=$('#authQuickPassword').value,p2=$('#authQuickPassword2').value;
    if(p!==p2)throw Object.assign(new Error('两次输入的密码不一致。'),{status:400});
    const {recoveryCode}=await registerAccount({username:authNormalizeName($('#authQuickName').value),password:p});
    $('#authRecoveryCodeValue').textContent=recoveryCode;
    document.querySelectorAll('[data-auth-panel]').forEach(x=>x.hidden=true);
    $('#authRecoveryCodeResult').hidden=false;
  }catch(err){authSetMessage('authQuickMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});

$('#authEmailRegisterForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  authSetMessage('authEmailMessage','邮箱注册暂未开放，请使用主办方名称注册。','error');
});

$('#authCopyRecoveryCode')?.addEventListener('click',async()=>{
  const code=$('#authRecoveryCodeValue').textContent;
  try{await navigator.clipboard.writeText(code);$('#authCopyRecoveryCode').textContent='已复制'}catch{prompt('复制找回码',code)}
});
$('#authEnterAdmin')?.addEventListener('click',()=>{const session=readCloudSession();if(session){authShowAdmin(session);restoreCloudProjects()}});

$('#authCodeRecoveryForm')?.addEventListener('submit',async e=>{
  e.preventDefault();authSetMessage('authRecoveryMessage','');
  const btn=e.submitter;btn.disabled=true;
  try{
    const p=$('#authRecoveryPassword').value,p2=$('#authRecoveryPassword2').value;
    if(p.length<6)throw Object.assign(new Error('新密码至少需要 6 个字符。'),{status:400});
    if(p!==p2)throw Object.assign(new Error('两次输入的新密码不一致。'),{status:400});
    await recoverAccount({username:authNormalizeName($('#authRecoveryName').value),recoveryCode:$('#authRecoveryCode').value.trim(),newPassword:p});
    authSetMessage('authRecoveryMessage','密码已重设，请使用新密码登录。','ok');
    setTimeout(()=>authShowPage('login'),900);
  }catch(err){authSetMessage('authRecoveryMessage',authNetworkMessage(err),'error')}
  finally{btn.disabled=false}
});

$('#authEmailRecoveryForm')?.addEventListener('submit',e=>{
  e.preventDefault();
  authSetMessage('authRecoveryEmailMessage','邮箱找回暂未开放，请使用找回码。','error');
});
$('#authLogoutBtn')?.addEventListener('click',async()=>{
  await logoutAccount().catch(()=>{});
  authShowGate();authShowPage('login');
  $('#authLoginPassword').value='';
});

let lastCloudRefresh=0;
function refreshAdminCloud(){
 const session=readCloudSession();if(!session)return;
 const now=Date.now();if(now-lastCloudRefresh<3000)return;lastCloudRefresh=now;
 restoreCloudProjects();syncCloudTrash();
}
function authSyncView(){
  const session=readCloudSession();
  if(session)authShowAdmin(session);
  else{authShowGate();authShowPage('login')}
}
async function authVerifySession(){
  if(!readCloudSession())return;
  try{await fetchAccount()}
  catch(err){if(err?.status===401){authSyncView();return}}
  restoreCloudProjects();
}
authSyncView();authVerifySession();
window.addEventListener('pageshow',()=>{authSyncView();refreshAdminCloud()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){authSyncView();refreshAdminCloud()}});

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

async function renderFeedbackPage(){
  const box=$('#feedbackList');if(!box)return;
  box.textContent='加载中…';
  try{
    const data=await listFeedback();
    const items=Array.isArray(data?.items)?data.items:[];
    box.textContent='';
    if(!items.length){const p=document.createElement('p');p.className='auth-message';p.textContent='还没有反馈。';box.append(p);return}
    for(const item of items){
      const art=document.createElement('article');art.className='feedback-item';
      const head=document.createElement('header');const b=document.createElement('b');b.textContent=item.username||'主办方';const t=document.createElement('time');t.textContent=formatTime(item.created_at);head.append(b,t);
      const p=document.createElement('p');p.textContent=item.message||'';
      art.append(head,p);box.append(art);
    }
  }catch(e){box.textContent=(e&&e.message)||'加载失败';}
}
$('#feedbackRefresh')?.addEventListener('click',()=>renderFeedbackPage());
