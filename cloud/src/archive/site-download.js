// Authenticated organizer download: current published site + referenced original
// media as one offline ZIP. Only public site HTML/media is read; drafts, private
// signup/collect data and server secrets are never included.
import {requireUser} from '../auth/session.js';
import {projectFor} from '../projects/access.js';
import {currentProjectSite} from '../sites/access.js';
import {json} from '../core/http.js';
import {buildSiteArchive} from './site-archive.js';
import {createZip} from './zip.js';
const encoder=new TextEncoder();
export async function downloadSiteArchive(req,env,projectId){
  const user=await requireUser(req,env),project=await projectFor(req,env,user);
  if(!project||project.id!==projectId)return json({ok:false,error:'活动项目不存在或无权限'},404);
  const site=await currentProjectSite(req,env,user,project);
  if(!site)return json({ok:false,error:'请先发布活动网站，再下载完整离线网站。'},404);
  const page=await env.SITES.get(site.object_key);if(!page)return json({ok:false,error:'当前发布页面文件缺失，请联系维护者处理。'},404);
  const html=await page.text();
  let archive;
  try{archive=await buildSiteArchive({html,sourceName:'public-site-'+site.slug+'.html',getObject:async key=>{const object=await env.SITES.get(key);return object?new Uint8Array(await object.arrayBuffer()):null}})}
  catch(error){if(Array.isArray(error?.missing))return json({ok:false,code:'ARCHIVE_MEDIA_MISSING',error:'离线归档缺少图片文件，暂时无法保证完整下载。',missing:error.missing},409);throw error}
  const manifestBytes=encoder.encode(JSON.stringify(archive.manifest,null,2)+'\n'),zip=createZip([{path:'manifest.json',bytes:manifestBytes},...archive.files]);
  const filename='onlyevent-offline-'+String(site.slug||'site').replace(/[^a-z0-9-]/gi,'-')+'-'+new Date().toISOString().slice(0,10)+'.zip';
  return new Response(zip,{status:200,headers:{'content-type':'application/zip','content-disposition':'attachment; filename="'+filename+'"','cache-control':'no-store','x-content-type-options':'nosniff'}});
}
