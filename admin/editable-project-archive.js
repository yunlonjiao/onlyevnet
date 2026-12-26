import {createProjectZip,readProjectZip} from '../studio/shared/zip.js';
import {exportProjectBackup} from './project-backup.js';
const encoder=new TextEncoder(),decoder=new TextDecoder(),MEDIA=/\/?media\/((?:uploads|variants)\/[A-Za-z0-9_\/-]+\.[A-Za-z0-9]+)/g;
const escapeRegExp=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
async function sha256Hex(bytes){const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('')}
function collectMedia(value,out=new Set()){
  if(typeof value==='string'){for(const match of value.matchAll(MEDIA))out.add(match[1]);return out}
  if(Array.isArray(value)){for(const item of value)collectMedia(item,out);return out}
  if(value&&typeof value==='object')for(const item of Object.values(value))collectMedia(item,out);
  return out;
}
function toBase64(bytes){if(typeof Buffer!=='undefined')return Buffer.from(bytes).toString('base64');let out='';for(let i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(out)}
export function mediaTypeForKey(key){return key.endsWith('.png')?'image/png':key.endsWith('.webp')?'image/webp':key.endsWith('.gif')?'image/gif':key.endsWith('.jpg')||key.endsWith('.jpeg')?'image/jpeg':'application/octet-stream'}
export async function makeEditableProjectArchive(projects,storage,{loadRemote,loadProjectMedia,loadRemoteConfig,createdAt=new Date().toISOString()}={}){
  const backup=await exportProjectBackup(projects,storage,{includePublisherCredentials:false,loadRemote:loadRemoteConfig});
  const keys=[...collectMedia(backup)].sort(),files=[{path:'project.json',bytes:encoder.encode(JSON.stringify(backup,null,2)+'\n')}],media=[];let total=files[0].bytes.length;
  for(const key of keys){
    const bytes=loadProjectMedia?await loadProjectMedia(key):await loadRemote(key);if(!(bytes instanceof Uint8Array))throw new Error('无法读取项目图片：'+key);
    files.push({path:'media/'+key,bytes});media.push({path:'media/'+key,mediaKey:key,bytes:bytes.length,sha256:await sha256Hex(bytes),contentType:mediaTypeForKey(key)});total+=bytes.length;
  }
  const manifest={format:'onlyevent-editable-project-archive',version:1,createdAt,entry:'project.json',privateDataIncluded:false,containsPublisherCredentials:false,records:backup.records?.length||0,files:[{path:'project.json',bytes:files[0].bytes.length,sha256:await sha256Hex(files[0].bytes)},...media]};
  return createProjectZip([{path:'manifest.json',bytes:encoder.encode(JSON.stringify(manifest,null,2)+'\n')},...files]);
}
export async function prepareRestoreFromEditableArchive(input,{createdAt}={}){
  const entries=readProjectZip(input),byPath=new Map(entries.map(file=>[file.path,file.bytes])),manifestBytes=byPath.get('manifest.json'),projectBytes=byPath.get('project.json');
  if(!manifestBytes||!projectBytes)throw new Error('不是完整的 OnlyEvent 可编辑项目包：缺少 manifest 或 project.json');
  let manifest;try{manifest=JSON.parse(decoder.decode(manifestBytes))}catch{throw new Error('项目包 manifest 无法解析')}
  if(manifest.format!=='onlyevent-editable-project-archive'||manifest.version!==1||manifest.entry!=='project.json')throw new Error('不支持的项目包格式');
  if(manifest.privateDataIncluded!==false||manifest.containsPublisherCredentials!==false)throw new Error('项目包含有账号/私密数据标记，拒绝自动恢复');
  for(const file of manifest.files||[]){const bytes=byPath.get(file.path);if(!bytes||bytes.length!==file.bytes||await sha256Hex(bytes)!==file.sha256)throw new Error('项目包完整性校验失败：'+file.path)}
  const listed=new Set((manifest.files||[]).map(file=>file.path));for(const file of entries)if(file.path!=='manifest.json'&&!listed.has(file.path))throw new Error('项目包含有未登记文件：'+file.path);
  let backup;try{backup=JSON.parse(decoder.decode(projectBytes))}catch{throw new Error('项目内容 JSON 无法解析')}
  const replacements=new Map();
  for(const item of manifest.files||[]){if(!item.path.startsWith('media/'))continue;const bytes=byPath.get(item.path),dataUrl='data:'+(item.contentType||mediaTypeForKey(item.mediaKey)) +';base64,'+toBase64(bytes);replacements.set(item.mediaKey,dataUrl)}
  const rewrite=value=>{
    if(typeof value==='string'){let text=value;for(const [key,url] of replacements){const escaped=escapeRegExp(key);text=text.replace(new RegExp('(?:https?:)?\\/\\/[A-Za-z0-9._:-]+\\/media\\/'+escaped,'g'),url).replace(new RegExp('\\/?media\\/'+escaped,'g'),url)}return text}
    if(Array.isArray(value))return value.map(rewrite);
    if(value&&typeof value==='object'){const out={};for(const [key,item] of Object.entries(value))out[key]=rewrite(item);return out}
    return value;
  };
  const restored=rewrite(backup);if(typeof restored!=='object'||!Array.isArray(restored.records))throw new Error('项目备份缺少 records');
  return{backup:restored,manifest,mediaCount:replacements.size};
}
