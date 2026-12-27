/* Client for the convention-publisher Worker (cloud/src/worker.js).
   Organizer accounts live in D1; the session token is sent as a Bearer header so the
   CMS can run on Pages, the Worker domain or onlyevent.cn without third-party cookies.
   Every site belongs to one cloud project, selected with the X-OnlyEvent-Project header. */
const WORKER_ORIGIN='https://convention-publisher.onlyevents.workers.dev';
// On onlyevent.cn (and the Worker's own address) the editor and the API share one origin; anywhere else
// (Pages previews, local servers) it calls the Worker cross-origin.
// onlyevent.localhost only exists on a developer machine (the Worker run locally with BASE_DOMAIN=onlyevent.localhost).
const SAME_ORIGIN_HOSTS=/^(?:www\.)?onlyevent\.(?:cn|localhost)$|^convention-publisher\.onlyevents\.workers\.dev$/;
export const PUBLISHER_ORIGIN=typeof location!=='undefined'&&SAME_ORIGIN_HOSTS.test(location.hostname)?location.origin:WORKER_ORIGIN;
export const CLOUD_SESSION_KEY='onlyevent-cloud-session-v1';

export function readCloudSession(){
  try{const s=JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY)||'null');return s&&(s.token||s.username||s.userId)?s:null}catch{return null}
}
function writeCloudSession(data){
  const session={token:data.token||'',username:data.user?.username||data.username||'',userId:data.user?.id||'',expiresAt:data.expiresAt||''};
  localStorage.setItem(CLOUD_SESSION_KEY,JSON.stringify(session));
  return session;
}
export function clearCloudSession(){localStorage.removeItem(CLOUD_SESSION_KEY)}

async function readJson(response){
  const text=await response.text();
  let data={};
  try{data=text?JSON.parse(text):{}}catch{data={message:text}}
  if(!response.ok||data?.ok===false){
    const requestId=data?.requestId||response.headers?.get?.('x-request-id')||'';
    const error=/** @type {Error & {status:number,data:any,requestId:string}} */ (new Error((data?.error||data?.message||('发布服务返回 '+response.status))+(requestId?'（错误编号 '+requestId+'）':'')));
    error.status=response.status;
    error.data=data;
    error.requestId=requestId;
    if(response.status===401)clearCloudSession();
    throw error;
  }
  return data;
}

/**
 * @param {string} path
 * @param {{method?: string, body?: unknown, projectId?: string, auth?: boolean, headers?: Record<string,string>}} [options]
 */
async function api(path,{method='GET',body,projectId,auth=true,headers:extraHeaders={}}={}){
  const headers={...extraHeaders};
  if(body!==undefined)headers['Content-Type']='application/json';
  const session=auth?readCloudSession():null;
  if(auth&&!session)throw Object.assign(new Error('请先登录主办方账号'),{status:401});
  if(session)headers.Authorization='Bearer '+session.token;
  if(projectId)headers['X-OnlyEvent-Project']=projectId;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),25000);
  let response;
  try{response=await fetch(PUBLISHER_ORIGIN+path,{method,headers:/** @type {Record<string,string>} */ (/** @type {unknown} */ (headers)),body:body===undefined?undefined:JSON.stringify(body),credentials:session?.token?'omit':'include',signal:controller.signal});}
  catch(err){if(err?.name==='AbortError')throw Object.assign(new Error('网络请求超时，请检查网络后重试'),{status:0,timeout:true});throw err}
  finally{clearTimeout(timer)}
  return readJson(response);
}

export async function registerAccount({username,password}){
  const data=await api('/api/account/register',{method:'POST',body:{username,password},auth:false});
  return {session:writeCloudSession(data),recoveryCode:data.recoveryCode||''};
}
export async function registerEmailAccount({username,email,password}){
  const data=await api('/api/account/register-email',{method:'POST',body:{username,email,password},auth:false});
  return {session:writeCloudSession(data),recoveryCode:data.recoveryCode||''};
}
export async function updateAccountEmail({email,password}){
  return api('/api/account/email',{method:'POST',body:{email,password}});
}
export async function requestEmailReset({email}){
  return api('/api/account/request-reset',{method:'POST',body:{email},auth:false});
}
export async function resetEmailPassword({token,newPassword}){
  return api('/api/account/reset-password',{method:'POST',body:{token,newPassword},auth:false});
}
export async function verifyEmail({token}){
  return api('/api/account/verify-email',{method:'POST',body:{token},auth:false});
}
export async function loginAccount({username,password}){
  return writeCloudSession(await api('/api/account/login',{method:'POST',body:{username,password},auth:false}));
}
export async function recoverAccount({username,recoveryCode,newPassword}){
  return api('/api/account/recover',{method:'POST',body:{username,recoveryCode,newPassword},auth:false});
}
export async function rotateRecoveryCode(){
  return (await api('/api/account/recovery-code',{method:'POST',body:{}})).recoveryCode;
}
export async function fetchAccount(){
  return (await api('/api/me')).user;
}
export async function logoutAccount(){
  try{if(readCloudSession())await api('/api/logout',{method:'POST',body:{}})}
  finally{clearCloudSession()}
}

/* Local project -> cloud project mapping, shared by sync, uploads and publishing. */
const cloudProjectKey=(templateId,projectId)=>'onlyevent-cloud-project:'+templateId+':'+projectId;
export function getCloudProjectId(templateId,projectId){
  try{return localStorage.getItem(cloudProjectKey(templateId,projectId))||''}catch{return ''}
}
export function setCloudProjectId(templateId,projectId,cloudProjectId){
  try{localStorage.setItem(cloudProjectKey(templateId,projectId),cloudProjectId)}catch(error){console.warn('[OnlyEvent]',error)}
}
const ensureProjectRequests=new Map();
export async function ensureCloudProjectFor({templateId,projectId,name}){
 if(/^prj_/.test(String(projectId||'')))return projectId;
 const stored=getCloudProjectId(templateId,projectId);
 if(stored)return stored;
 const key=String(templateId||'')+'\n'+String(projectId||'');
 if(ensureProjectRequests.has(key))return ensureProjectRequests.get(key);
 const request=api('/api/projects',{method:'POST',body:{name:String(name||'OnlyEvent').slice(0,160),template:String(templateId||'blank'),localProjectId:String(projectId||'')}})
  .then(data=>{
   const id=data.project.id;
   setCloudProjectId(templateId,projectId,id);
   return id;
  })
  .catch(error=>{
   ensureProjectRequests.delete(key);
   throw error;
  });
 ensureProjectRequests.set(key,request);
 return request;
}
/* The site (if any) published from a cloud project, so any signed-in device can update or take it down. */
export async function getCloudSite(projectId){
  const {sites=[]}=await api('/api/sites',{projectId});
  return sites[0]||null;
}
export async function listProjectMembers(projectId){return api('/api/projects/'+encodeURIComponent(projectId)+'/members',{projectId})}
export async function addProjectMember(projectId,username){return api('/api/projects/'+encodeURIComponent(projectId)+'/members',{method:'POST',projectId,body:{username}})}
export async function removeProjectMember(projectId,userId){return api('/api/projects/'+encodeURIComponent(projectId)+'/members/'+encodeURIComponent(userId),{method:'DELETE',projectId})}
export async function listCloudTrash(){return (await api('/api/projects?trash=1')).projects||[]}
export async function listCloudProjects({summary = false} = {}){
  return (await api(summary ? '/api/projects?view=summary' : '/api/projects')).projects||[];
}
const CONFIG_VERSION_KEY='onlyevent-cloud-config-version:';
export function getCloudConfigVersion(projectId){
  try{return localStorage.getItem(CONFIG_VERSION_KEY+projectId)||''}catch{return ''}
}
export function setCloudConfigVersion(projectId,version){
  try{if(version)localStorage.setItem(CONFIG_VERSION_KEY+projectId,String(version))}catch(error){console.warn('[OnlyEvent]',error)}
}
export async function loadCloudConfig(projectId){
  return api('/api/config',{projectId});
}
export async function saveCloudConfig({projectId,config,baseVersion}){
  const data=await api('/api/config',{method:'PUT',projectId,body:{config,baseVersion}});
  setCloudConfigVersion(projectId,data.version);
  return data;
}
export async function restoreCloudProject(projectId){
  return api('/api/projects/'+encodeURIComponent(projectId)+'/restore',{method:'POST',body:{}});
}
export async function purgeCloudProject(projectId){
  return api('/api/projects/'+encodeURIComponent(projectId)+'/purge',{method:'DELETE'});
}
export async function deleteAccount({password}){
  return api('/api/account/delete',{method:'POST',body:{password}});
}
export async function changeAccountPassword({oldPassword,newPassword}){
  return api('/api/account/password',{method:'POST',body:{oldPassword,newPassword}});
}
// Tagged links for the places organizers promote on; the key goes in ?from= and is counted per visit.
export const PROMO_CHANNELS=[{key:'weibo',label:'微博'},{key:'bilibili',label:'B站'},{key:'xhs',label:'小红书'},{key:'qq',label:'QQ群'},{key:'wechat',label:'微信'}];
export const channelLabel=key=>PROMO_CHANNELS.find(c=>c.key===key)?.label||key;
// Later versions of the visitor site that go live at a set time: [{at:ISO string,html}]. [] clears them.
export const signupLink=token=>PUBLISHER_ORIGIN+'/signup/?t='+token;
const sg=cid=>'/api/projects/'+encodeURIComponent(cid)+'/signups';
export const listSignups=cid=>api(sg(cid));
export const createSignup=(cid,kind,config)=>api(sg(cid),{method:'POST',body:{kind,config}});
export const updateSignup=(cid,fid,patch)=>api(sg(cid)+'/'+encodeURIComponent(fid),{method:'POST',body:patch});
export const deleteSignup=(cid,fid)=>api(sg(cid)+'/'+encodeURIComponent(fid),{method:'DELETE'});
export const listSignupEntries=(cid,fid)=>api(sg(cid)+'/'+encodeURIComponent(fid)+'/entries');
export const setSignupEntryStatus=(cid,fid,eid,status)=>api(sg(cid)+'/'+encodeURIComponent(fid)+'/entries/'+encodeURIComponent(eid),{method:'POST',body:{status}});
export const deleteSignupEntry=(cid,fid,eid)=>api(sg(cid)+'/'+encodeURIComponent(fid)+'/entries/'+encodeURIComponent(eid),{method:'DELETE'});
export async function setSiteStages(siteId,stages,projectId){
  return api('/api/sites/'+encodeURIComponent(siteId)+'/stages',{method:'PUT',projectId,body:{stages}});
}
export async function getQuestions(cloudProjectId){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/questions');
}
export async function setQuestionsEnabled(cloudProjectId,enabled){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/questions',{method:'POST',body:{enabled}});
}
export async function answerQuestion(cloudProjectId,questionId,{answer,published}){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/questions/'+encodeURIComponent(questionId),{method:'POST',body:{answer,published}});
}
export async function deleteQuestion(cloudProjectId,questionId){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/questions/'+encodeURIComponent(questionId),{method:'DELETE'});
}
export async function sendFeedback(message){
  return api('/api/feedback',{method:'POST',body:{message}});
}
export async function listFeedback(){
  return api('/api/feedback');
}
export async function getOverview(){
  return api('/api/overview');
}
export async function getProjectStats(cloudProjectId){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/stats');
}
export async function getCollect(cloudProjectId){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/collect');
}
export async function manageCollect(cloudProjectId,action){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/collect',{method:'POST',body:{action}});
}
export async function setCollectEntryStatus(cloudProjectId,entryId,status,draft){
  const data=await api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/collect/entries/'+encodeURIComponent(entryId),{method:'POST',body:{status,...draft}});
  if(data.version)setCloudConfigVersion(cloudProjectId,data.version);
  return data;
}
export async function deleteCollectEntry(cloudProjectId,entryId){
  return api('/api/projects/'+encodeURIComponent(cloudProjectId)+'/collect/entries/'+encodeURIComponent(entryId),{method:'DELETE'});
}
export const collectLink=token=>PUBLISHER_ORIGIN+'/collect/?t='+token;
export const cloudMediaUrl=url=>/^\/media\//.test(url||'')?PUBLISHER_ORIGIN+url:(url||'');
export async function duplicateCloudProject(sourceProjectId,idempotencyKey){
  const data=await api('/api/projects/'+encodeURIComponent(sourceProjectId)+'/duplicate',{method:'POST',headers:{'Idempotency-Key':idempotencyKey}});
  return data.project;
}
export async function deleteCloudProject(projectId){
  return api('/api/projects/'+encodeURIComponent(projectId),{method:'DELETE'});
}
/* Uploads an image to R2 and returns its absolute, publicly cacheable URL. */
export async function uploadCloudImageAsset({blob,projectId,filename='image.webp'}){
  const session=readCloudSession();
  if(!session)throw Object.assign(new Error('请先登录主办方账号'),{status:401});
  const form=new FormData();form.append('file',blob,filename);
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),60000);
  let response;
  try{response=await fetch(PUBLISHER_ORIGIN+'/api/upload',{method:'POST',headers:{Authorization:'Bearer '+session.token,'X-OnlyEvent-Project':projectId},body:form,signal:controller.signal});}
  catch(err){if(err?.name==='AbortError')throw Object.assign(new Error('图片上传超时，请检查网络后重试'),{status:0,timeout:true});throw err}
  finally{clearTimeout(timer)}
  const data=await readJson(response);
  return {url:PUBLISHER_ORIGIN+data.url,assetId:data.assetId||''};
}
export async function uploadCloudImage(options){return (await uploadCloudImageAsset(options)).url}

/** Upload a 480px WebP card variant for an existing cloud asset. */
export async function uploadCloudAssetVariant({blob,projectId,assetId,width=480}){
  const session=readCloudSession();if(!session)throw Object.assign(new Error('请先登录主办方账号'),{status:401});
  const form=new FormData();form.append('width',String(width));form.append('file',blob,'w'+width+'.webp');
  const response=await fetch(PUBLISHER_ORIGIN+'/api/projects/'+encodeURIComponent(projectId)+'/assets/'+encodeURIComponent(assetId)+'/variants',{method:'POST',headers:{Authorization:'Bearer '+session.token,'X-OnlyEvent-Project':projectId},body:form});
  const data=await readJson(response);return{url:PUBLISHER_ORIGIN+data.url,assetId:data.assetId,width:data.width};
}

/** Download the current published site as a self-contained offline ZIP. */
export async function downloadCloudSiteArchive(projectId){
  const session=readCloudSession();if(!session)throw Object.assign(new Error('请先登录主办方账号'),{status:401});
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),120000);
  let response;
  try{response=await fetch(PUBLISHER_ORIGIN+'/api/projects/'+encodeURIComponent(projectId)+'/archive',{headers:{Authorization:'Bearer '+session.token,'X-OnlyEvent-Project':projectId},signal:controller.signal})}
  catch(error){if(error?.name==='AbortError')throw Object.assign(new Error('离线网站打包超时，请稍后重试'),{status:0,timeout:true});throw error}
  finally{clearTimeout(timer)}
  if(!response.ok){let data={};try{data=JSON.parse(await response.text())}catch{}const error=Object.assign(new Error(data?.error||('下载失败（'+response.status+'）')),{status:response.status,data});throw error}
  const disposition=response.headers.get('content-disposition')||'',match=/filename="([^"]+\.zip)"/i.exec(disposition),filename=match?match[1]:'onlyevent-offline-site.zip';
  return{blob:await response.blob(),filename};
}

/** @param {any} data @param {{slug?:string}} [options] */
function normalizeSite(data,{slug}={}){
  const site=data?.site||data||{};
  const nextSlug=site.slug||slug||'';
  return {siteId:site.id||site.siteId||'',slug:nextSlug,url:site.url||(nextSlug?'https://'+nextSlug+'.onlyevent.cn':''),raw:data};
}

export function cleanSlug(value){
  return String(value||'')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//,'')
    .replace(/\.onlyevent\.cn.*$/,'')
    .replace(/[^a-z0-9-]+/g,'-')
    .replace(/-+/g,'-')
    .replace(/^-|-$/g,'')
    .slice(0,50);
}

export function suggestSlug(eventName,date=''){
  const fromName=cleanSlug(eventName);
  if(fromName.length>=3)return fromName;
  const datePart=String(date||'').replace(/\D/g,'').slice(0,8);
  return 'event'+(datePart?'-'+datePart:'');
}

export function isValidSlug(value){
  const slug=cleanSlug(value);
  return slug.length>=3&&slug.length<=50&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(slug);
}

export async function createSite({html,title,slug,templateId,projectId,stages,version}){
  if(!projectId)throw new Error('缺少云端活动项目');
  return normalizeSite(await api('/api/sites',{method:'POST',projectId,body:{html,title,slug,templateId,stages,version}}),{slug});
}

export async function updateSite({siteId,projectId,html,title,slug,templateId,stages,version}){
  if(!siteId)throw new Error('缺少已发布站点 ID');
  if(!projectId)throw new Error('缺少云端活动项目');
  return normalizeSite(await api('/api/sites/'+encodeURIComponent(siteId),{method:'PUT',projectId,body:{html,title,slug,templateId,stages,version}}),{slug});
}

export async function deleteSite({siteId,projectId}){
  if(!siteId)throw new Error('缺少已发布站点 ID');
  if(!projectId)throw new Error('缺少云端活动项目');
  return api('/api/sites/'+encodeURIComponent(siteId),{method:'DELETE',projectId});
}
