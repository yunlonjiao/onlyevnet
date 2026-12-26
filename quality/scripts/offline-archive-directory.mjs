// Round70 local offline archive writer/restore verifier. Consumes only public
// exported HTML + a local media root; no production DB/R2 calls.
import {mkdir,readFile,writeFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {buildSiteArchive,verifySiteArchive} from '../../cloud/src/archive/site-archive.js';

const exists=async target=>{try{await stat(target);return true}catch{return false}};
const safeRelative=relative=>{const normalized=path.posix.normalize(relative.replaceAll('\\','/'));if(normalized.startsWith('../')||path.posix.isAbsolute(normalized))throw new Error('unsafe archive path '+relative);return normalized};
export async function writeOfflineArchiveDirectory({html,mediaRoot,outDir,createdAt=new Date().toISOString()}){
  if(await exists(outDir)){const entries=await readdir(outDir);if(entries.length)throw new Error('archive output directory must be empty or absent')}
  const archive=await buildSiteArchive({html,getObject:async key=>{try{return new Uint8Array(await readFile(path.join(mediaRoot,...key.split('/'))))}catch(error){if(error?.code==='ENOENT')return null;throw error}},createdAt});
  for(const file of archive.files){const relative=safeRelative(file.path),target=path.join(outDir,...relative.split('/'));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,file.bytes)}
  await writeFile(path.join(outDir,'manifest.json'),JSON.stringify(archive.manifest,null,2)+'\n','utf8');
  return{manifest:archive.manifest,manifestPath:path.join(outDir,'manifest.json')};
}
export async function readOfflineArchiveDirectory(archiveDir){
  const manifest=JSON.parse(await readFile(path.join(archiveDir,'manifest.json'),'utf8')),files=[];
  for(const file of manifest.files){const relative=safeRelative(file.path),bytes=new Uint8Array(await readFile(path.join(archiveDir,...relative.split('/'))));files.push({path:relative,bytes})}
  return{manifest,files};
}
export async function verifyOfflineArchiveDirectory(archiveDir){return verifySiteArchive(await readOfflineArchiveDirectory(archiveDir))}
export async function restoreOfflineArchiveDirectory({archiveDir,outDir}){
  const archive=await readOfflineArchiveDirectory(archiveDir),verification=await verifySiteArchive(archive);if(!verification.ok)throw Object.assign(new Error('archive integrity verification failed'),{errors:verification.errors});
  if(await exists(outDir)){const entries=await readdir(outDir);if(entries.length)throw new Error('restore output directory must be empty or absent')}
  for(const file of archive.files){const relative=safeRelative(file.path),target=path.join(outDir,...relative.split('/'));await mkdir(path.dirname(target),{recursive:true});await writeFile(target,file.bytes)}
  await writeFile(path.join(outDir,'manifest.json'),JSON.stringify(archive.manifest,null,2)+'\n','utf8');
  const restored=await readOfflineArchiveDirectory(outDir);return{outDir,verification:await verifySiteArchive(restored),files:restored.files.length};
}
