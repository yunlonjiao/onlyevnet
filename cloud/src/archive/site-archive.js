// Official offline archive primitives (Round70 foundation). Input must be the
// public exported HTML only; this module never reads project drafts, account
// data, collect private fields, or database tables.
import {mediaKeysFromValue} from '../media/keys.js';

const encoder=new TextEncoder();
const typeFor=key=>key.endsWith('.png')?'image/png':key.endsWith('.jpg')||key.endsWith('.jpeg')?'image/jpeg':key.endsWith('.webp')?'image/webp':key.endsWith('.gif')?'image/gif':key.endsWith('.svg')?'image/svg+xml':'application/octet-stream';
export async function sha256Hex(bytes){
  const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
  const digest=await crypto.subtle.digest('SHA-256',data);
  return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

export function archiveHtml(html){
  const keys=[...mediaKeysFromValue(html)];
  const local=html.replace(/(?<![A-Za-z0-9_-])(?:(?:https?:)?\/\/[a-z0-9.-]+)?\/?media\/(uploads\/[a-zA-Z0-9_\/-]+\.[a-zA-Z0-9]+)/gi,'./assets/$1');
  return{html:local,mediaKeys:keys};
}

export async function buildSiteArchive({html,getObject,createdAt=new Date().toISOString(),sourceName='public-export.html'}){
  const normalized=archiveHtml(html),files=[],missing=[],hashFiles=[];
  for(const [path,text] of [['index.html',normalized.html],['source.html',html]]){
    const bytes=encoder.encode(text);files.push({path,bytes});hashFiles.push({path,bytes:bytes.length,sha256:await sha256Hex(bytes),contentType:'text/html; charset=utf-8'});
  }
  for(const key of normalized.mediaKeys){
    const value=await getObject(key);if(value==null){missing.push(key);continue}
    const bytes=value instanceof Uint8Array?value:new Uint8Array(value);files.push({path:'assets/'+key,bytes});hashFiles.push({path:'assets/'+key,bytes:bytes.length,sha256:await sha256Hex(bytes),mediaKey:key,contentType:typeFor(key)});
  }
  if(missing.length)throw Object.assign(new Error('offline archive incomplete: '+missing.join(', ')),{missing});
  return{manifest:{format:'onlyevent-offline-archive',version:1,createdAt,sourceName,entry:'index.html',source:'source.html',files:hashFiles},files};
}

export async function verifySiteArchive(archive){
  const errors=[],byPath=new Map((archive.files||[]).map(file=>[file.path,file.bytes]));if(!archive.manifest||archive.manifest.version!==1)errors.push('unsupported archive manifest');
  const files=archive.manifest?.files;if(!Array.isArray(files)||!files.length)errors.push('archive manifest has no files');
  for(const field of ['entry','source']){const target=archive.manifest?.[field];if(!target||!files?.some(file=>file.path===target))errors.push('missing '+field+' file: '+String(target||''));if(target&&!byPath.has(target))errors.push('missing '+field+' bytes: '+target)}
  for(const file of archive.manifest?.files||[]){
    const bytes=byPath.get(file.path);if(!bytes){errors.push('missing file: '+file.path);continue}
    const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    if(data.length!==file.bytes)errors.push('size mismatch: '+file.path);
    if(await sha256Hex(data)!==file.sha256)errors.push('sha256 mismatch: '+file.path);
  }
  for(const path of byPath.keys())if(!(archive.manifest?.files||[]).some(file=>file.path===path))errors.push('unlisted file: '+path);
  return{ok:errors.length===0,errors};
}
