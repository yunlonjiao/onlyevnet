// V1 clean-baseline database gate. This is deliberately separate from the v0
// release gate still used by existing production/staging D1 IDs. Nothing here
// converts, stamps or repairs an old database. `inspect` is read-only;
// `bootstrap`/`release` require an explicit --apply and a validated new D1 config.
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {REQUIRED_SCHEMA_VERSION} from '../src/core/schema.js';
import {parseWranglerRows} from './release.mjs';
import {officialMigrationsDir,legacyMigrationsDir,baselineName,verifyBaseline} from './db-baseline.mjs';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
const cloudDir=path.resolve(scriptsDir,'..');
const wranglerBin=path.join(cloudDir,'node_modules','wrangler','bin','wrangler.js');

// Identity is only accepted from a new explicit config file. Known v0 D1 IDs
// are permanently rejected here so a copied old config cannot cross lineages.
export const LEGACY_DATABASE_IDS=Object.freeze([
  'e0369f12-529b-43a0-bbc0-47ecf52d0acf',
  '131863c3-8ab6-4661-9bab-0c8901a8944a'
]);
const LEGACY_DATABASE_NAMES=Object.freeze(['convention-publisher-db','onlyevent-staging-db']);
const LEGACY_WORKER_NAMES=Object.freeze(['convention-publisher','onlyevent-staging']);
const LEGACY_CONFIG_NAMES=Object.freeze(['wrangler.jsonc','wrangler.staging.jsonc']);
const OFFICIAL_DIR='db/migrations';

export function v1MigrationCatalog(directory=officialMigrationsDir){
  const files=readdirSync(directory).filter(name=>/^\d+.*\.sql$/.test(name)).sort().map(name=>({name,number:Number(/^(\d+)/.exec(name)[1])}));
  if(files[0]?.name!==baselineName)throw new Error(`official V1 migrations must start with ${baselineName}`);
  if(!files.every((file,index)=>Number.isInteger(file.number)&&(index===0||file.number>files[index-1].number)))throw new Error('official V1 migration numbers must be unique and increasing');
  return files;
}
export function legacyMigrationCatalog(){return readdirSync(legacyMigrationsDir).filter(name=>/^\d+.*\.sql$/.test(name)).sort().map(name=>({name}));}

function readConfigFile(configPath){
  const text=readFileSync(configPath,'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
  return JSON.parse(text);
}
export function validateV1Config(config,{configName='' ,legacyIds=LEGACY_DATABASE_IDS}={}){
  const db=config.d1_databases?.find(item=>item.binding==='DB');
  if(!config.name)throw new Error('V1 config needs a Worker name');
  if(LEGACY_WORKER_NAMES.includes(config.name))throw new Error('V1 bootstrap/release must use a new candidate Worker name, not an existing legacy Worker');
  if(LEGACY_CONFIG_NAMES.includes(path.basename(configName)))throw new Error('V1 bootstrap/release must use a new candidate config, not the old production/staging config');
  if(!db)throw new Error('V1 config needs a D1 DB binding');
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(db.database_id||''))throw new Error('V1 config must contain a real newly-created D1 database_id, not a placeholder');
  if(legacyIds.includes(db.database_id)||LEGACY_DATABASE_NAMES.includes(db.database_name))throw new Error('V1 bootstrap/release refuses old v0 D1 database identity');
  if(db.migrations_dir!==OFFICIAL_DIR)throw new Error(`V1 config must explicitly use migrations_dir=${OFFICIAL_DIR}`);
  if(!config.r2_buckets?.some(item=>item.binding==='SITES'&&item.bucket_name))throw new Error('V1 config needs a SITES R2 bucket binding for later staging/release verification');
  return {worker:config.name,database:db.database_name,databaseId:db.database_id,migrationsDir:db.migrations_dir};
}
export function loadV1Target(configArg,{legacyIds=LEGACY_DATABASE_IDS}={}){
  if(!configArg)throw new Error('--config <new isolated V1 wrangler config> is required');
  const configPath=path.isAbsolute(configArg)?configArg:path.resolve(cloudDir,configArg);
  if(!existsSync(configPath))throw new Error('V1 config not found: '+configPath+' (copy an approved example to a new local config first)');
  const config=readConfigFile(configPath);
  return {configPath,...validateV1Config(config,{configName:configPath,legacyIds}),common:['--remote','--config',configPath]};
}

const INVENTORY_SQL=Object.freeze({
  objects:"SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name",
  columns:"SELECT m.name AS table_name,p.cid,p.name,p.type,p.\"notnull\" AS \"notnull\",p.dflt_value,p.pk FROM sqlite_schema m JOIN pragma_table_info(m.name) p WHERE m.type='table' AND m.name NOT LIKE 'sqlite_%' ORDER BY m.name,p.cid",
  migrations:'SELECT name FROM d1_migrations ORDER BY id',
  schemaVersion:'SELECT version FROM app_schema WHERE id=1'
});
const isInternalName=name=>name==='d1_migrations'||String(name).startsWith('sqlite_')||String(name).startsWith('_cf_');
const normalizeSql=sql=>String(sql||'').replace(/\s+/g,' ').trim();
function normalizedInventory(inventory){
  const objects=(inventory.objects||[]).filter(row=>row?.type&&row?.name&&!isInternalName(row.name)).map(row=>({type:String(row.type),name:String(row.name),tbl_name:String(row.tbl_name||row.name),sql:normalizeSql(row.sql)})).sort((a,b)=>a.type.localeCompare(b.type)||a.name.localeCompare(b.name));
  const columns=(inventory.columns||[]).filter(row=>row?.table_name&&!isInternalName(row.table_name)).map(row=>({table_name:String(row.table_name),name:String(row.name),type:String(row.type||''),notnull:Number(row.notnull||0),dflt_value:row.dflt_value??null,pk:Number(row.pk||0)})).sort((a,b)=>a.table_name.localeCompare(b.table_name)||a.name.localeCompare(b.name));
  return {objects,columns,schemaVersion:inventory.schemaVersion??null};
}
const expectedV1Cache=new Map();
export function expectedV1Schema(count,files=v1MigrationCatalog()){
  const key=files.map(file=>file.name).join('\n')+'\n'+count;
  if(expectedV1Cache.has(key))return expectedV1Cache.get(key);
  const db=new DatabaseSync(':memory:');
  try{
    for(let i=0;i<count;i++)db.exec(readFileSync(path.join(officialMigrationsDir,files[i].name),'utf8').replace(/^\uFEFF/,''));
    const objects=db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
    const columns=db.prepare("SELECT m.name AS table_name,p.cid,p.name,p.type,p.\"notnull\" AS \"notnull\",p.dflt_value,p.pk FROM sqlite_schema m JOIN pragma_table_info(m.name) p WHERE m.type='table' AND m.name NOT LIKE 'sqlite_%' ORDER BY m.name,p.cid").all();
    const marker=db.prepare('SELECT version FROM app_schema WHERE id=1').get()?.version??null;
    const result=normalizedInventory({objects,columns,schemaVersion:marker});expectedV1Cache.set(key,result);return result;
  }finally{db.close()}
}
const same=a=>JSON.stringify(a);
function legacyPrefix(names,legacy){
  return names.length<=legacy.length&&names.every((name,index)=>name===legacy[index].name);
}

// - fresh: no business objects; only explicit bootstrap-v1 may initialize it.
// - managed-v1: official history starts at the frozen baseline, schema matches exactly.
// - legacy-v0: recorded history is the archived old lineage; never auto-upgraded.
export function classifyV1Inventory(inventory,{files=v1MigrationCatalog(),legacy=legacyMigrationCatalog()}={}){
  const raw=inventory.objects||[],actual=normalizedInventory(inventory);
  const tables=new Set(raw.filter(row=>row?.type==='table'&&!String(row.name).startsWith('sqlite_')).map(row=>String(row.name)));
  const rows=tables.has('d1_migrations')&&Array.isArray(inventory.migrations)?inventory.migrations:null;
  const names=rows?rows.map(row=>String(row.name||'')):[];
  if(names.length&&legacyPrefix(names,legacy))return {status:'legacy-v0',applied:names.length,pending:null,allowed:false,message:'archived v0 migration history: this is an old database and is never converted or stamped as V1'};
  if(names.length>0){
    const officialNames=files.map(file=>file.name);
    if(names.length>files.length||!names.every((name,index)=>name===officialNames[index]))return {status:'unknown-history',applied:0,pending:null,allowed:false,message:'d1_migrations is not a strict ordered prefix of official V1 migrations'};
    const expected=expectedV1Schema(names.length,files);
    if(same(expected.objects)!==same(actual.objects)||same(expected.columns)!==same(actual.columns))return {status:'schema-drift',applied:names.length,pending:null,allowed:false,message:'actual full schema does not match replay of official V1 migration prefix'};
    if((expected.schemaVersion??null)!==(inventory.schemaVersion??null))return {status:'marker-mismatch',applied:names.length,pending:null,allowed:false,message:`app_schema version ${inventory.schemaVersion??'<missing>'} does not match expected ${expected.schemaVersion??'<missing>'}`};
    return {status:'managed-v1',applied:names.length,pending:files.slice(names.length).map(file=>file.name),allowed:true};
  }
  if(actual.objects.length===0)return {status:'fresh',applied:0,pending:files.map(file=>file.name),allowed:true,bootstrapOnly:true,message:'empty database: explicit bootstrap-v1 only; ordinary release will not initialize it'};
  return {status:'unmanaged-legacy',applied:null,pending:null,allowed:false,message:'business schema without trustworthy official V1 history; manual inspection/restore only'};
}

const readOnlyStep=(spec,query,name='inspect-db')=>({name,query,args:['d1','execute','DB',...spec.common,'--json','--command',INVENTORY_SQL[query]],capture:true});
const applyStep=spec=>({name:'apply-migrations',args:['d1','migrations','apply','DB',...spec.common]});
const deployStep=spec=>({name:'deploy',args:['deploy','--config',spec.configPath]});
function defaultRunner(step){
  const result=spawnSync(process.execPath,[wranglerBin,...step.args],{cwd:cloudDir,encoding:'utf8',stdio:step.capture?['ignore','pipe','pipe']:'inherit'});
  if(result.error)throw result.error;
  return result;
}
function runStep(step,runner){
  const result=runner(step);
  if(result.error)throw result.error;
  if(result.status!==0){if(result.stderr)process.stderr.write(String(result.stderr).slice(0,2000));throw new Error(`V1 step ${step.name} failed with exit code ${result.status}`);}
  return result;
}
export function inspectV1(configArg,{runner=defaultRunner,legacyIds=LEGACY_DATABASE_IDS}={}){
  const spec=typeof configArg==='string'?loadV1Target(configArg,{legacyIds}):configArg;
  const objects=parseWranglerRows(runStep(readOnlyStep(spec,'objects'),runner).stdout);
  const tables=new Set(objects.filter(row=>row.type==='table'&&!String(row.name).startsWith('sqlite_')).map(row=>String(row.name)));
  const columns=parseWranglerRows(runStep(readOnlyStep(spec,'columns','inspect-columns'),runner).stdout);
  const migrations=tables.has('d1_migrations')?parseWranglerRows(runStep(readOnlyStep(spec,'migrations','inspect-migrations'),runner).stdout):null;
  let schemaVersion=null;
  if(tables.has('app_schema')){
    const row=parseWranglerRows(runStep(readOnlyStep(spec,'schemaVersion','inspect-schema-version'),runner).stdout)[0];
    schemaVersion=row?.version===undefined?null:Number(row.version);
  }
  const inventory={objects,columns,migrations,schemaVersion};
  return {inventory,classification:classifyV1Inventory(inventory)};
}
export function v1ReleasePlan(configArg){const spec=typeof configArg==='string'?loadV1Target(configArg):configArg;return [readOnlyStep(spec,'objects'),applyStep(spec),{name:'verify-schema'},deployStep(spec)];}
export function v1BootstrapPlan(configArg){const spec=typeof configArg==='string'?loadV1Target(configArg):configArg;return [readOnlyStep(spec,'objects'),applyStep(spec),{name:'verify-schema'}];}

export function bootstrapV1(configArg,{runner=defaultRunner,legacyIds=LEGACY_DATABASE_IDS}={}){
  const spec=loadV1Target(configArg,{legacyIds});
  verifyBaseline();
  const before=inspectV1(spec,{runner});
  if(before.classification.status!=='fresh')throw new Error(`V1 bootstrap blocked: ${before.classification.status}: ${before.classification.message||'target is not a fresh database'}`);
  runStep(applyStep(spec),runner);
  const after=inspectV1(spec,{runner});
  if(after.classification.status!=='managed-v1'||after.classification.pending.length)throw new Error('V1 bootstrap post-apply full schema verification failed');
  return {ok:true,action:'bootstrap-v1',databaseId:spec.databaseId,schemaVersion:REQUIRED_SCHEMA_VERSION,preflight:before.classification,after:after.classification};
}
export function runV1Release(configArg,{runner=defaultRunner,legacyIds=LEGACY_DATABASE_IDS}={}){
  const spec=loadV1Target(configArg,{legacyIds});
  verifyBaseline();
  const before=inspectV1(spec,{runner});
  if(before.classification.status!=='managed-v1')throw new Error(`V1 release blocked: ${before.classification.status}: ${before.classification.message||'ordinary release accepts only managed-v1; fresh needs explicit bootstrap'}`);
  runStep(applyStep(spec),runner);
  const after=inspectV1(spec,{runner});
  if(after.classification.status!=='managed-v1'||after.classification.pending.length)throw new Error('V1 release post-apply full schema verification failed; deploy blocked');
  runStep(deployStep(spec),runner);
  return {ok:true,action:'release-v1',databaseId:spec.databaseId,schemaVersion:REQUIRED_SCHEMA_VERSION,preflight:before.classification,after:after.classification,steps:['inspect-db','apply-migrations','verify-schema','deploy']};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  try{
    const [command,...args]=process.argv.slice(2);
    if(command==='verify-local'){console.log(JSON.stringify(verifyBaseline(),null,2));}
    else{
      const configArg=args[args.indexOf('--config')+1];
      if(command==='inspect')console.log(JSON.stringify(inspectV1(configArg).classification,null,2));
      else if(command==='bootstrap'||command==='release'){
        if(!args.includes('--apply'))throw new Error(`${command} requires explicit --apply; inspect first`);
        const result=command==='bootstrap'?bootstrapV1(configArg):runV1Release(configArg);
        console.log(JSON.stringify(result,null,2));
      }else throw new Error('usage: v1-database.mjs inspect|bootstrap|release --config <new-v1-config> [--apply]');
    }
  }catch(error){console.error(error?.message||error);process.exitCode=1;}
}
