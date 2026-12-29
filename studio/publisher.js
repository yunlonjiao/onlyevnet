import {convertImageToWebp} from './shared/image-webp.js';
/* Client for the convention-publisher Worker (cloud/src/worker.js).
   Authentication is same-origin HttpOnly Cookie only; no bearer token is stored
   or sent by browser code. Every site belongs to one cloud project selected by
   the X-OnlyEvent-Project header. */
const NODE_WORKER_ORIGIN='https://convention-publisher.onlyevents.workers.dev';
export const PUBLISHER_ORIGIN=typeof location!=='undefined'?location.origin:NODE_WORKER_ORIGIN;
export const CLOUD_SESSION_KEY='onlyevent-cloud-session-v1';

function newEpoch(){
  try{return globalThis.crypto?.randomUUID?.()||('e'+Date.now().toString(36)+Math.random().toString(36).slice(2))}catch{return 'e'+Date.now().toString(36)+Math.random().toString(36).slice(2)}
}
function notifySessionChanged(){
  try{if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('onlyevent-cloud-session-changed'))}catch{}
}
function storedCloudSession(){
  try{const value=JSON.parse(localStorage.getItem(CLOUD_SESSION_KEY)||'null');return value&&typeof value==='object'?value:null}catch{return null}
}
export function readCloudSession(){
  const session=storedCloudSession();
  return session?.mode==='cookie'&&(session.username||session.userId)?session:null;
}
function writeCookieUser(user,expiresAt=''){
  const previous=readCloudSession();
  if(previous&&previous.userId===user.id)return previous;
  const session={mode:'cookie',username:user?.username||user?.name||'',userId:user?.id||'',expiresAt,epoch:newEpoch()};
  localStorage.setItem(CLOUD_SESSION_KEY,JSON.stringify(session));
  return session;
}
function writeCloudSession(data){
  return writeCookieUser(data.user||{id:data.userId||'',username:data.username||''},data.expiresAt||'');
}
export function clearCloudSession(){try{localStorage.removeItem(CLOUD_SESSION_KEY)}catch{}notifySessionChanged()}
export function sessionEpoch(){
  const s=readCloudSession();
  return s?(s.epoch||s.userId||s.username||''):'';
}

async function readCookieAccount(){
  let response;
  try{response=await fetch(PUBLISHER_ORIGIN+'/api/me',{method:'GET',headers:{accept:'application/json'},credentials:'include'});}
  catch(error){return {status:0,ok:false,network:true,error,data:{}}}
  let data={};try{data=await response.json()}catch{}
  return {status:response.status,ok:response.ok&&data?.ok!==false,data};
}
// Admin calls this on boot: an HttpOnly Cookie can authenticate even when
// localStorage was cleared. Obsolete bearer-era hints are removed.
export async function restoreCloudSession(){
  const stored=storedCloudSession();
  if(stored&&stored.mode!=='cookie'){try{localStorage.removeItem(CLOUD_SESSION_KEY)}catch{}}
  const me=await readCookieAccount();
  if(me.ok&&me.data?.user)return writeCookieUser(me.data.user);
  if(me.status===401){
    if(readCloudSession())clearCloudSession();
    return null;
  }
  return readCloudSession();
}

async function readJson(response,{auth=false,epoch=''}={}){
  const text=await response.text();
  let data={};
  try{data=text?JSON.parse(text):{}}catch{data={message:text}}
  if(!response.ok||data?.ok===false){
    const requestId=data?.requestId||response.headers?.get?.('x-request-id')||'';
    const detail=data?.error||data?.message||('发布服务返回 '+response.status);
    // Keep support IDs on unexpected server failures; ordinary validation/auth
    // messages stay in the concise form the organizer-facing UI expects.
    const error=/** @type {Error & {status:number,data:any,requestId:string}} */ (new Error(detail+(requestId&&response.status>=500?'（错误编号 '+requestId+'）':'')));
    error.status=response.status;
    error.data=data;
    error.requestId=requestId;
    if(response.status===401&&auth&&sessionEpoch()===epoch)clearCloudSession();
    throw error;
  }
  return data;
}

/**
 * @param {string} path
 * @param {{method?: string, body?: unknown, projectId?: string, auth?: boolean, headers?: Record<string,string>, timeoutMs?: number, timeoutMessage?: string}} [options]
 */
async function request(path,{method='GET',body,projectId,auth=true,headers:extraHeaders={},timeoutMs=25000,timeoutMessage='网络请求超时，请检查网络后重试'}={}){
  if(auth&&!readCloudSession())throw Object.assign(new Error('请先登录主办方账号'),{status:401});
  const headers={...extraHeaders};
  const isForm=typeof FormData!=='undefined'&&body instanceof FormData;
  if(body!==undefined&&!isForm)headers['Content-Type']='application/json';
  if(projectId)headers['X-OnlyEvent-Project']=projectId;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeoutMs);
  let response;
  const epoch=auth?sessionEpoch():'';
  try{response=await fetch(PUBLISHER_ORIGIN+path,{method,headers:/** @type {Record<string,string>} */ (/** @type {unknown} */ (headers)),body:body===undefined?undefined:isForm?body:JSON.stringify(body),credentials:'include',signal:controller.signal});}
  catch(err){if(err?.name==='AbortError')throw Object.assign(new Error(timeoutMessage),{status:0,timeout:true});throw err}
  finally{clearTimeout(timer)}
  if(response.status===401&&auth&&sessionEpoch()===epoch)clearCloudSession();
  return {response,epoch};
}
/**
 * @param {string} path
 * @param {{method?: string, body?: unknown, projectId?: string, auth?: boolean, headers?: Record<string,string>}} [options]
 */
async function api(path,{method='GET',body,projectId,auth=true,headers:extraHeaders={}}={}){
  const {response,epoch}=await request(path,{method,body,projectId,auth,headers:extraHeaders});
  return readJson(response,{auth,epoch});
}

export async function registerAccount({username,password}){
  const data=await api('/api/account/register',{method:'POST',body:{username,password},auth:false});
  return {session:writeCloudSession(data),recoveryCode:data.recoveryCode||''};
}
export async function registerEmailAccount({username,email,password}){
  const data=await api('/api/account/register-email',{method:'POST',body:{username,email,password},auth:false});
  return {session:writeCloudSession(data),recoveryCode:data.recoveryCode||'',email:data.email||'',emailSent:!!data.emailSent,devLink:data.devLink||''};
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
export async function resendEmailVerification(){
  return api('/api/account/verify-email/resend',{method:'POST',body:{}});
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
  let response;
  try{
    response=await fetch(PUBLISHER_ORIGIN+'/api/logout',{method:'POST',headers:{'content-type':'application/json'},body:'{}',credentials:'include'});
  }catch{
    throw Object.assign(new Error('无法确认退出：网络不可用，登录状态可能仍然有效，请重试。'),{status:0,code:'LOGOUT_UNCONFIRMED'});
  }
  if(!response.ok){
    throw Object.assign(new Error('无法确认退出（服务返回 '+response.status+'），登录状态可能仍然有效，请重试。'),{status:response.status,code:'LOGOUT_UNCONFIRMED'});
  }
  clearCloudSession();
  return {ok:true};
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
  const uploadBlob=blob.type==='image/webp'?blob:await convertImageToWebp(blob,{quality:.9,maxEdge:2400});
  const uploadName=String(filename).replace(/\.[^./\\]+$/,'')+'.webp';
  const form=new FormData();form.append('file',uploadBlob,uploadName);
  const {response,epoch}=await request('/api/upload',{method:'POST',projectId,body:form,timeoutMs:60000,timeoutMessage:'图片上传超时，请检查网络后重试'});
  const data=await readJson(response,{auth:true,epoch});
  return {url:PUBLISHER_ORIGIN+data.url,assetId:data.assetId||''};
}
export async function uploadCloudImage(options){return (await uploadCloudImageAsset(options)).url}

/** Upload a 480px WebP card variant for an existing cloud asset. */
export async function uploadCloudAssetVariant({blob,projectId,assetId,width=480}){
  const form=new FormData();form.append('width',String(width));form.append('file',blob,'w'+width+'.webp');
  const {response,epoch}=await request('/api/projects/'+encodeURIComponent(projectId)+'/assets/'+encodeURIComponent(assetId)+'/variants',{method:'POST',projectId,body:form});
  const data=await readJson(response,{auth:true,epoch});return{url:PUBLISHER_ORIGIN+data.url,assetId:data.assetId,width:data.width};
}

/** Download the current published site as a self-contained offline ZIP. */
export async function downloadCloudSiteArchive(projectId){
  const {response}=await request('/api/projects/'+encodeURIComponent(projectId)+'/archive',{projectId,timeoutMs:120000,timeoutMessage:'离线网站打包超时，请稍后重试'});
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
