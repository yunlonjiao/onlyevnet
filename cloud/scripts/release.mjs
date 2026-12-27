// DB-03 release gate: apply pending D1 migrations, verify the application schema
// marker, and only then upload the Worker. Targets are fixed allow-list entries;
// tests import the pure plan/runner with an injected process runner and never
// reach Cloudflare. Real releases are intentionally explicit (production/staging).
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';
import {REQUIRED_SCHEMA_VERSION} from '../src/core/schema.js';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
const cloudDir=path.resolve(scriptsDir,'..');
const wranglerBin=path.join(cloudDir,'node_modules','wrangler','bin','wrangler.js');

export const RELEASE_TARGETS=Object.freeze({
  production:{config:'wrangler.jsonc',worker:'convention-publisher',database:'convention-publisher-db',databaseId:'e0369f12-529b-43a0-bbc0-47ecf52d0acf'},
  staging:{config:'wrangler.staging.jsonc',worker:'onlyevent-staging',database:'onlyevent-staging-db',databaseId:'131863c3-8ab6-4661-9bab-0c8901a8944a'}
});

function readConfig(name){
  const text=readFileSync(path.join(cloudDir,name),'utf8').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^\s*\/\/.*$/gm,'');
  return JSON.parse(text);
}

export function releasePlan(target){
  const spec=RELEASE_TARGETS[target];
  if(!spec)throw new Error('release target must be production or staging');
  const config=readConfig(spec.config),db=config.d1_databases?.find(binding=>binding.binding==='DB');
  if(config.name!==spec.worker||db?.database_name!==spec.database||db?.database_id!==spec.databaseId||db?.migrations_dir!=='migrations'){
    throw new Error('release target config does not match its allow-listed Worker/D1/migrations_dir');
  }
  const common=['--remote','--config',spec.config];
  return [
    {name:'apply-migrations',args:['d1','migrations','apply','DB',...common]},
    {name:'verify-schema',args:['d1','execute','DB',...common,'--json','--command','SELECT version FROM app_schema WHERE id=1'],capture:true},
    {name:'deploy',args:['deploy','--config',spec.config]}
  ];
}

export function parseSchemaVersion(stdout){
  const text=String(stdout||'').trim();
  const start=text.indexOf('[');
  if(start<0)throw new Error('schema verification returned no JSON');
  let data;
  try{data=JSON.parse(text.slice(start));}catch{throw new Error('schema verification returned invalid JSON');}
  let version;
  const visit=value=>{
    if(Array.isArray(value)){for(const item of value)visit(item);return;}
    if(!value||typeof value!=='object')return;
    if(value.version!==undefined&&version===undefined)version=Number(value.version);
    if(value.results)visit(value.results);
  };
  visit(data);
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

export function runRelease(target,{runner=defaultRunner}={}){
  const plan=releasePlan(target);
  for(const step of plan){
    const result=runner(step);
    if(result.error)throw result.error;
    if(result.status!==0){
      if(result.stderr)process.stderr.write(String(result.stderr).slice(0,2000));
      throw new Error(`release step ${step.name} failed with exit code ${result.status}`);
    }
    if(step.capture){
      const version=parseSchemaVersion(result.stdout);
      if(version!==REQUIRED_SCHEMA_VERSION)throw new Error(`schema version ${version} does not match Worker requirement ${REQUIRED_SCHEMA_VERSION}; deploy blocked`);
    }
  }
  return {ok:true,target,schemaVersion:REQUIRED_SCHEMA_VERSION,steps:plan.map(step=>step.name)};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  try{
    const result=runRelease(process.argv[2]);
    console.log(`release complete: ${result.target}, schema ${result.schemaVersion}`);
  }catch(error){console.error(error?.message||error);process.exitCode=1;}
}
