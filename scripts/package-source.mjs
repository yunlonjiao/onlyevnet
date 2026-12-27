#!/usr/bin/env node
// Build a clean source delivery archive from Git-tracked files only. The local
// test-results/ environment files, backups, dependencies and generated web
// output are never considered even if they exist in the working directory.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createProjectZip} from '../studio/shared/zip.js';

const EXCLUDED_DIRS = ['.git','node_modules','test-results','playwright-report','.wrangler','coverage','dist','.cache','.pnpm-store'];
const EXCLUDED_NAMES = [/^(?:\.env(?:\..*)?|\.dev\.vars(?:\..*)?)$/i,/\.(?:log|sqlite|sqlite3|zip)$/i,/^d1-backup-.*\.sql$/i,/\.sql\.backup$/i,/^staging-.*-(?:body|response)\.(?:json|txt)$/i];
export function excludedSourcePath(file){
  const normalized=file.replace(/\\/g,'/');
  if(normalized==='cloud/web'||normalized.startsWith('cloud/web/'))return true;
  if(normalized==='quality/test-results'||normalized.startsWith('quality/test-results/'))return true;
  if(normalized==='quality/visual-review'||normalized.startsWith('quality/visual-review/'))return true;
  if(EXCLUDED_DIRS.some(dir=>normalized.split('/').includes(dir)))return true;
  return EXCLUDED_NAMES.some(pattern=>pattern.test(path.posix.basename(normalized)));
}
export function trackedSourceFiles(repo){
  return execFileSync('git',['ls-files','-z'],{cwd:repo,encoding:'utf8',maxBuffer:64*1024*1024}).split('\0').filter(Boolean).map(file=>file.replace(/\\/g,'/')).filter(file=>!excludedSourcePath(file)).sort();
}
export function buildSourcePackage(repo,outFile){
  const files=trackedSourceFiles(repo),entries=[],manifest=[];
  for(const relative of files){const bytes=readFileSync(path.join(repo,relative));entries.push({path:relative,bytes});manifest.push({path:relative,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})}
  const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'}).trim();
  const meta={format:'onlyevent-source-package',version:1,commit,files:manifest};
  entries.push({path:'SOURCE_MANIFEST.json',bytes:Buffer.from(JSON.stringify(meta,null,2)+'\n')});
  const bytes=createProjectZip(entries);
  mkdirSync(path.dirname(outFile),{recursive:true});writeFileSync(outFile,bytes);
  return{file:outFile,commit,files:entries.length,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(fileURLToPath(import.meta.url))){
  const repo=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
  const arg=process.argv.indexOf('--out'),out=path.resolve(arg>=0&&process.argv[arg+1]?process.argv[arg+1]:path.join(repo,'dist','onlyevent-source.zip'));
  const result=buildSourcePackage(repo,out);process.stdout.write(JSON.stringify(result,null,2)+'\n');
}
