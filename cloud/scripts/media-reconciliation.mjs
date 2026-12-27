// Controlled compensation for project_media registrations whose release was
// missed in the short gap between applying migration 0016 (dropping the old
// trigger) and deploying the new Worker. It never deletes R2 objects and never
// touches projects that have a bound site. The precise workflow takes a
// read-only snapshot BEFORE migration, then plans/applies only keys that were
// registered+referenced in the snapshot and are still registered but no longer
// referenced now. This avoids releasing uploads that were never saved in config.
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolveTarget} from './release.mjs';
import {parseWranglerRows} from './release.mjs';
import {mediaKeysFromConfig} from '../src/media/project-media.js';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
const cloudDir=path.resolve(scriptsDir,'..');
const wranglerBin=path.join(cloudDir,'node_modules','wrangler','bin','wrangler.js');
const QUERIES={
  projects:'SELECT id,config_json,updated_at FROM projects ORDER BY id',
  projectMedia:'SELECT project_id,object_key FROM project_media ORDER BY project_id,object_key',
  projectSites:'SELECT project_id FROM project_sites ORDER BY project_id'
};

export function snapshotFromRows({projects=[],projectMedia=[],projectSites=[],capturedAt=new Date().toISOString()}){
  const sites=new Set(projectSites.map(row=>row.project_id));
  const media=new Map();
  for(const row of projectMedia){if(!media.has(row.project_id))media.set(row.project_id,[]);media.get(row.project_id).push(row.object_key);}
  return{
    kind:'onlyevent-media-reconciliation-snapshot',version:1,capturedAt,
    projects:projects.map(row=>({id:row.id,updatedAt:row.updated_at||'',hasSite:sites.has(row.id),configKeys:[...mediaKeysFromConfig(row.config_json)].sort(),registeredKeys:[...(media.get(row.id)||[])].sort()}))
  };
}

export function planMediaReconciliation(before,snapshotAfter){
  if(before?.kind!=='onlyevent-media-reconciliation-snapshot'||before.version!==1)throw new Error('invalid media reconciliation snapshot');
  const after=new Map((snapshotAfter.projects||[]).map(project=>[project.id,project]));
  const candidates=[];
  for(const project of before.projects){
    if(project.hasSite)continue;
    const current=after.get(project.id);
    if(!current||current.hasSite)continue;
    const currentConfig=new Set(current.configKeys),currentRegistered=new Set(current.registeredKeys),beforeRegistered=new Set(project.registeredKeys),beforeConfig=[...new Set(project.configKeys)].sort();
    for(const objectKey of beforeConfig){
      if(beforeRegistered.has(objectKey)&&!currentConfig.has(objectKey)&&currentRegistered.has(objectKey))candidates.push({projectId:project.id,objectKey});
    }
  }
  candidates.sort((a,b)=>a.projectId.localeCompare(b.projectId)||a.objectKey.localeCompare(b.objectKey));
  return{kind:'onlyevent-media-reconciliation-plan',version:1,basedOn:before.capturedAt,currentSnapshotAt:snapshotAfter.capturedAt||null,candidates};
}

// Local/Worker-environment application used by tests and controlled maintenance
// jobs. Each item is guarded by the exact current config and absence of a site.
export async function applyMediaReconciliationPlan(env,plan){
  const applied=[],skipped=[];
  for(const candidate of plan.candidates||[]){
    const project=await env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(candidate.projectId).first();
    if(!project){skipped.push({...candidate,reason:'project-missing'});continue;}
    const keys=new Set(mediaKeysFromConfig(project.config_json));
    if(keys.has(candidate.objectKey)){skipped.push({...candidate,reason:'referenced-again'});continue;}
    const site=await env.DB.prepare('SELECT 1 AS x FROM project_sites WHERE project_id=?').bind(candidate.projectId).first();
    if(site){skipped.push({...candidate,reason:'project-has-site'});continue;}
    const guard='AND EXISTS (SELECT 1 FROM projects p WHERE p.id=? AND p.config_json=?) AND NOT EXISTS (SELECT 1 FROM project_sites s WHERE s.project_id=?)';
    const statements=[
      env.DB.prepare('INSERT OR IGNORE INTO media_release(object_key) SELECT m.object_key FROM project_media m WHERE m.project_id=? AND m.object_key=? '+guard)
        .bind(candidate.projectId,candidate.objectKey,candidate.projectId,project.config_json,candidate.projectId),
      env.DB.prepare('DELETE FROM project_media WHERE project_id=? AND object_key=? '+guard)
        .bind(candidate.projectId,candidate.objectKey,candidate.projectId,project.config_json,candidate.projectId)
    ];
    await env.DB.batch(statements);
    applied.push({...candidate});
  }
  return{applied,skipped};
}

const sqlString=value=>"'"+String(value).replace(/'/g,"''")+"'";
export function reconciliationSql(plan,currentProjects){
  const exact=new Map(currentProjects.map(row=>[row.id,row.config_json]));
  const lines=[];
  for(const {projectId,objectKey} of plan.candidates||[]){
    if(!exact.has(projectId))continue;
    const config=sqlString(exact.get(projectId)),id=sqlString(projectId),key=sqlString(objectKey);
    const guard=`EXISTS (SELECT 1 FROM projects p WHERE p.id=${id} AND p.config_json=${config}) AND NOT EXISTS (SELECT 1 FROM project_sites s WHERE s.project_id=${id})`;
    lines.push(`INSERT OR IGNORE INTO media_release(object_key) SELECT object_key FROM project_media WHERE project_id=${id} AND object_key=${key} AND ${guard};`);
    lines.push(`DELETE FROM project_media WHERE project_id=${id} AND object_key=${key} AND ${guard};`);
  }
  return lines.join('\n')+(lines.length?'\n':'');
}

function defaultRunner(step){
  const result=spawnSync(process.execPath,[wranglerBin,...step.args],{cwd:cloudDir,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  if(result.error)throw result.error;
  if(result.status!==0){if(result.stderr)process.stderr.write(String(result.stderr).slice(0,2000));throw new Error(`Wrangler ${step.name} failed with exit ${result.status}`);}
  return result.stdout;
}
function queryStep(target,query){
  const spec=resolveTarget(target);
  return{name:'media-reconcile-'+query,args:['d1','execute','DB',...spec.common,'--json','--command',QUERIES[query]]};
}
export async function captureRemote(target,{runner=defaultRunner}={}){
  const read=async query=>parseWranglerRows(runner(queryStep(target,query)));
  const projects=await read('projects'),projectMedia=await read('projectMedia'),projectSites=await read('projectSites');
  return{snapshot:snapshotFromRows({projects,projectMedia,projectSites}),projects};
}
export async function runMediaReconciliation(mode,target,{snapshotPath='',apply=false,confirm=0,runner=defaultRunner}={}){
  if(!['capture','plan','apply'].includes(mode))throw new Error('mode must be capture, plan or apply');
  const current=await captureRemote(target,{runner});
  if(mode==='capture')return{snapshot:current.snapshot};
  if(!snapshotPath)throw new Error('--snapshot <file> is required for plan/apply');
  const before=JSON.parse(readFileSync(snapshotPath,'utf8'));
  const plan=planMediaReconciliation(before,current.snapshot);
  if(mode==='plan'||!apply)return{plan};
  if(!Number.isInteger(confirm)||confirm!==plan.candidates.length)throw new Error(`--confirm must equal the reviewed candidate count (${plan.candidates.length})`);
  if(!plan.candidates.length)return{plan,applied:false};
  const sql=reconciliationSql(plan,current.projects);
  if(!sql.trim())return{plan,applied:false};
  const dir=mkdtempSync(path.join(os.tmpdir(),'onlyevent-media-reconcile-')),file=path.join(dir,'plan.sql');
  try{
    writeFileSync(file,sql,'utf8');
    const spec=resolveTarget(target);
    runner({name:'media-reconcile-apply',args:['d1','execute','DB',...spec.common,'--file',file]});
  }finally{rmSync(dir,{recursive:true,force:true});}
  return{plan,applied:true};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const mode=process.argv[2],target=process.argv[3],arg=name=>{const i=process.argv.indexOf('--'+name);return i>=0?process.argv[i+1]:''};
  try{
    const result=await runMediaReconciliation(mode,target,{snapshotPath:arg('snapshot'),apply:process.argv.includes('--apply'),confirm:Number(arg('confirm')||0)});
    const out=arg('out');
    if(out){writeFileSync(out,JSON.stringify(result.snapshot||result.plan,null,2)+'\n','utf8');console.log('wrote '+out);}
    else console.log(JSON.stringify(mode==='capture'?result.snapshot:result.plan,null,2));
  }catch(error){console.error(error?.message||error);process.exitCode=1;}
}
