// Authenticated organizer download: current published site + referenced original
// media and variants as one streaming offline ZIP. Reads/hashes one R2 object at
// a time; never stores all assets or the final ZIP in a single buffer.
import {requireUser} from '../auth/session.js';
import {projectFor} from '../projects/access.js';
import {currentProjectSite} from '../sites/access.js';
import {json} from '../core/http.js';
import {archiveHtml,sha256Hex} from './site-archive.js';
import {createZipStream} from './zip-stream.js';
const encoder=new TextEncoder();
const typeFor=key=>key.endsWith('.png')?'image/png':key.endsWith('.jpg')||key.endsWith('.jpeg')?'image/jpeg':key.endsWith('.webp')?'image/webp':key.endsWith('.gif')?'image/gif':key.endsWith('.svg')?'image/svg+xml':'application/octet-stream';
function hasObject(env,key){return env.SITES.head?env.SITES.head(key):env.SITES.get(key)}
async function findMissingMedia(env,keys,concurrency=8){
  const present=new Array(keys.length);let next=0;
  async function worker(){while(next<keys.length){const index=next++;present[index]=!!await hasObject(env,keys[index])}}
  await Promise.all(Array.from({length:Math.min(concurrency,keys.length)},worker));
  return keys.filter((key,index)=>!present[index]);
}

export async function downloadSiteArchive(req,env,projectId){
  const user=await requireUser(req,env),project=await projectFor(req,env,user);
  if(!project||project.id!==projectId)return json({ok:false,error:'活动项目不存在或无权限'},404);
  const site=await currentProjectSite(req,env,user,project);
  if(!site)return json({ok:false,error:'请先发布活动网站，再下载完整离线网站。'},404);
  const page=await env.SITES.get(site.object_key);if(!page)return json({ok:false,error:'当前发布页面文件缺失，请联系维护者处理。'},404);
  const html=await page.text(),normalized=archiveHtml(html),missing=await findMissingMedia(env,normalized.mediaKeys);
  if(missing.length)return json({ok:false,code:'ARCHIVE_MEDIA_MISSING',error:'离线归档缺少图片文件，暂时无法保证完整下载。',missing},409);
  const createdAt=new Date().toISOString(),indexBytes=encoder.encode(normalized.html),sourceBytes=encoder.encode(html),manifest={format:'onlyevent-offline-archive',version:1,createdAt,sourceName:'public-site-'+site.slug+'.html',entry:'index.html',source:'source.html',files:[
    {path:'index.html',bytes:indexBytes.length,sha256:await sha256Hex(indexBytes),contentType:'text/html; charset=utf-8'},
    {path:'source.html',bytes:sourceBytes.length,sha256:await sha256Hex(sourceBytes),contentType:'text/html; charset=utf-8'}
  ]};
  async function* entries(){
    yield{path:'index.html',bytes:indexBytes};yield{path:'source.html',bytes:sourceBytes};
    for(const key of normalized.mediaKeys){
      const object=await env.SITES.get(key);if(!object)throw Object.assign(new Error('media disappeared during archive: '+key),{code:'ARCHIVE_MEDIA_MISSING'});
      const bytes=new Uint8Array(await object.arrayBuffer());manifest.files.push({path:'assets/'+key,bytes:bytes.length,sha256:await sha256Hex(bytes),mediaKey:key,contentType:typeFor(key)});yield{path:'assets/'+key,bytes};
    }
    yield{path:'manifest.json',bytes:encoder.encode(JSON.stringify(manifest,null,2)+'\n')};
  }
  const filename='onlyevent-offline-'+String(site.slug||'site').replace(/[^a-z0-9-]/gi,'-')+'-'+createdAt.slice(0,10)+'.zip';
  return new Response(createZipStream(entries()),{status:200,headers:{'content-type':'application/zip','content-disposition':'attachment; filename="'+filename+'"','cache-control':'no-store','x-content-type-options':'nosniff'}});
}
