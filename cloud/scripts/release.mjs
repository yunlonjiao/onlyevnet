// DB-03 release gate. Targets are fixed allow-list entries; tests inject a
// runner and never reach Cloudflare. Real releases are explicit only.
//
// Order: read-only inventory -> classify actual schema/history -> apply pending
// migrations -> verify app_schema marker -> upload Worker. Unmanaged legacy
// databases are never stamped or repaired automatically.
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {REQUIRED_SCHEMA_VERSION} from '../src/core/schema.js';
import {classifyInventory,migrationCatalog} from './db-preflight.mjs';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
const cloudDir=path.resolve(scriptsDir,'..');
const wranglerBin=path.join(cloudDir,'node_modules','wrangler','bin','wrangler.js');

export const RELEASE_TARGETS=Object.freeze({
  production:{config:'wrangler.jsonc',worker:'convention-publisher',database:'convention-publisher-db',databaseId:'e0369f12-529b-43a0-bbc0-47ecf52d0acf'},
  staging:{config:'wrangler.staging.jsonc',worker:'onlyevent-staging',database:'onlyevent-staging-db',databaseId:'131863c3-8ab6-4661-9bab-0c8901a8944a'}
});

const INVENTORY_SQL=Object.freeze({
  objects:"SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name",
  columns:"SELECT m.name AS table_name,p.cid,p.name,p.type,p.\"notnull\" AS \"notnull\",p.dflt_value,p.pk FROM sqlite_schema m JOIN pragma_table_info(m.name) p WHERE m.type='table' AND m.name NOT LIKE 'sqlite_%' ORDER BY m.name,p.cid",
  migrations:'SELECT name FROM d1_migrations ORDER BY id',
  schemaVersion:'SELECT version FROM app_schema WHERE id=1'
});

function readConfig(name){
  const text=readFileSync(path.join(cloudDir,name),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
  return JSON.parse(text);
}

function targetSpec(target){
  const spec=RELEASE_TARGETS[target];
  if(!spec)throw new Error('release target must be production or staging');
  const config=readConfig(spec.config),db=config.d1_databases?.find(binding=>binding.binding==='DB');
  if(config.name!==spec.worker||db?.database_name!==spec.database||db?.database_id!==spec.databaseId||db?.migrations_dir!=='db/legacy/v0/migrations'){
    throw new Error('release target config does not match its allow-listed Worker/D1/migrations_dir');
  }
  return{...spec,common:['--remote','--config',spec.config]};
}
export function resolveTarget(target){return targetSpec(target);}

function readOnlyStep(target,query,name='inspect-db'){
  const spec=targetSpec(target);
  return{name,query,args:['d1','execute','DB',...spec.common,'--json','--command',INVENTORY_SQL[query]],capture:true};
}

export function releasePlan(target){
  const spec=targetSpec(target);
  return [
    readOnlyStep(target,'objects'),
    {name:'apply-migrations',args:['d1','migrations','apply','DB',...spec.common]},
    {name:'verify-schema',args:['d1','execute','DB',...spec.common,'--json','--command',INVENTORY_SQL.schemaVersion],capture:true},
    {name:'deploy',args:['deploy','--config',spec.config]}
  ];
}

export function parseWranglerRows(stdout){
  const text=String(stdout||'').trim(),start=text.indexOf('[');
  if(start<0)throw new Error('Wrangler returned no JSON');
  let data;
  try{data=JSON.parse(text.slice(start));}catch{throw new Error('Wrangler returned invalid JSON');}
  const rows=[];
  const visit=value=>{
    if(Array.isArray(value)){for(const item of value)visit(item);return;}
    if(!value||typeof value!=='object')return;
    if(Array.isArray(value.results))for(const row of value.results)if(row&&typeof row==='object'&&!Array.isArray(row))rows.push(row);
  };
  visit(data);return rows;
}

export function parseSchemaVersion(stdout){
  const row=parseWranglerRows(stdout).find(item=>item.version!==undefined);
  const version=Number(row?.version);
  if(!Number.isInteger(version)||version<1)throw new Error('app_schema.version is missing or invalid');
  return version;
}

function defaultRunner(step){
  const result=spawnSync(process.execPath,[wranglerBin,...step.args],{
    cwd:cloudDir,encoding:'utf8',
    stdio:step.capture?['ignore','pipe','pipe']:'inherit'
  });
  if(result.error)throw result.error;
  return result;
}

function runStep(step,runner){
  const result=runner(step);
  if(result.error)throw result.error;
  if(result.status!==0){
    if(result.stderr)process.stderr.write(String(result.stderr).slice(0,2000));
    throw new Error(`release step ${step.name} failed with exit code ${result.status}`);
  }
  return result;
}

// Exported for the read-only `inspect` CLI and tests. No statement here writes.
export function inspectDatabase(target,{runner=defaultRunner}={}){
  const objects=parseWranglerRows(runStep(readOnlyStep(target,'objects'),runner).stdout);
  const tables=new Set(objects.filter(row=>row.type==='table'&&!String(row.name).startsWith('sqlite_')).map(row=>String(row.name)));
  const columns=parseWranglerRows(runStep(readOnlyStep(target,'columns','inspect-columns'),runner).stdout);
  const migrations=tables.has('d1_migrations')?parseWranglerRows(runStep(readOnlyStep(target,'migrations','inspect-migrations'),runner).stdout):null;
  let schemaVersion=null;
  if(tables.has('app_schema')){
    const row=parseWranglerRows(runStep(readOnlyStep(target,'schemaVersion','inspect-schema-version'),runner).stdout)[0];
    schemaVersion=row?.version===undefined?null:Number(row.version);
  }
  const inventory={objects,columns,migrations,schemaVersion};
  return{inventory,classification:classifyInventory(inventory,{files:migrationCatalog()})};
}

export function runRelease(target,{runner=defaultRunner}={}){
  const plan=releasePlan(target);
  let preflight=null;
  for(const step of plan){
    if(step.name==='inspect-db'){
      const inspected=inspectDatabase(target,{runner});
      preflight=inspected.classification;
      if(preflight.status!=='fresh'&&preflight.status!=='managed'){
        const hint=preflight.status==='unmanaged-legacy'
          ?' Run "node scripts/release.mjs inspect <target>" (read-only) and follow db/legacy/v0/migrations/README.md. History is never stamped or repaired automatically.'
          :' Inspect/restore the database manually; automatic migration and deploy are blocked.';
        throw new Error(`database migration preflight blocked: ${preflight.status}: ${preflight.message}.${hint}`);
      }
      continue;
    }
    const result=runStep(step,runner);
    if(step.name==='verify-schema'){
      const version=parseSchemaVersion(result.stdout);
      if(version!==REQUIRED_SCHEMA_VERSION)throw new Error(`schema version ${version} does not match Worker requirement ${REQUIRED_SCHEMA_VERSION}; deploy blocked`);
    }
  }
  return{ok:true,target,schemaVersion:REQUIRED_SCHEMA_VERSION,preflight,steps:plan.map(step=>step.name)};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  try{
    if(process.argv[2]==='inspect'){
      const result=inspectDatabase(process.argv[3]);
      console.log(JSON.stringify(result.classification,null,2));
    }else{
      const result=runRelease(process.argv[2]);
      console.log(`release complete: ${result.target}, schema ${result.schemaVersion}, preflight ${result.preflight.status}`);
    }
  }catch(error){console.error(error?.message||error);process.exitCode=1;}
}
