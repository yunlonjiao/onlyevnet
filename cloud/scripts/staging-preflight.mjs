// Read-only staging isolation preflight. Never calls Cloudflare, wrangler
// login, create/delete, or deploy. --require-provisioned is for later.
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),repo=path.resolve(here,'../..');
const stripJsonc=text=>text.replace(/^\s*\/\/.*$/gm,'').replace(/,\s*([}\]])/g,'$1');
export function auditStagingIsolation({production=path.join(repo,'cloud/wrangler.jsonc'),staging=path.join(repo,'cloud/wrangler.staging.jsonc'),requireProvisioned=false}={}){
  const prod=JSON.parse(stripJsonc(readFileSync(production,'utf8'))),stage=JSON.parse(stripJsonc(readFileSync(staging,'utf8'))),checks=[],errors=[];
  const check=(name,ok,detail='')=>{checks.push({name,ok:!!ok,detail});if(!ok)errors.push(name+(detail?': '+detail:''))};
  const pd=prod.d1_databases?.[0]||{},sd=stage.d1_databases?.[0]||{},pr=prod.r2_buckets?.[0]||{},sr=stage.r2_buckets?.[0]||{};
  const placeholder=/^0{8}-0{4}-4000-8000-0{12}$/.test(String(sd.database_id||''));
  check('worker names differ and staging is named staging',prod.name!==stage.name&&/staging/.test(String(stage.name||'')),`${prod.name} vs ${stage.name}`);
  check('D1 names differ',pd.database_name!==sd.database_name&&/staging/.test(String(sd.database_name||'')),`${pd.database_name} vs ${sd.database_name}`);
  check('D1 database_id differs from production',Boolean(sd.database_id)&&sd.database_id!==pd.database_id,placeholder?'staging id is still placeholder':'staging id replaced');
  check('R2 buckets differ',pr.bucket_name!==sr.bucket_name&&/staging/.test(String(sr.bucket_name||'')),`${pr.bucket_name} vs ${sr.bucket_name}`);
  check('base domain isolated',stage.vars?.BASE_DOMAIN&&stage.vars.BASE_DOMAIN!==prod.vars?.BASE_DOMAIN&&/^staging\./.test(stage.vars.BASE_DOMAIN),`${prod.vars?.BASE_DOMAIN} vs ${stage.vars?.BASE_DOMAIN}`);
  const stageOrigins=String(stage.vars?.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean),prodOrigins=new Set(String(prod.vars?.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()));
  check('allowed origins do not include production origins',stageOrigins.length>0&&stageOrigins.every(origin=>!prodOrigins.has(origin)&&origin.includes('staging')),stageOrigins.join(','));
  check('staging cron list is empty',(stage.triggers?.crons||[]).length===0,JSON.stringify(stage.triggers?.crons||[]));
  check('staging crons do not overlap production',!(stage.triggers?.crons||[]).some(cron=>(prod.triggers?.crons||[]).includes(cron)));
  const secretLike=Object.keys(stage.vars||{}).filter(key=>/SECRET|TOKEN|PASSWORD|PRIVATE|API_KEY/i.test(key));check('no secret-like values in staging vars',secretLike.length===0,secretLike.join(','));
  check('bindings use same binding names but separate resources',sd.binding==='DB'&&sr.binding==='SITES'&&prod.d1_databases?.[0]?.binding==='DB'&&prod.r2_buckets?.[0]?.binding==='SITES');
  check('production uses official V1 migrations and staging stays on frozen v0 archive',pd.migrations_dir==='db/migrations'&&sd.migrations_dir==='db/legacy/v0/migrations',`${pd.migrations_dir} / ${sd.migrations_dir}`);
  if(requireProvisioned&&placeholder)errors.push('staging D1 placeholder is not provisioned; do not deploy');
  return{ok:errors.length===0&&!!sd.database_id&&stage.name!==prod.name,provisioned:!placeholder&&sd.database_id!==pd.database_id,requireProvisioned,checks,errors,production:{worker:prod.name,d1:pd.database_name,r2:pr.bucket_name,baseDomain:prod.vars?.BASE_DOMAIN},staging:{worker:stage.name,d1:sd.database_name,r2:sr.bucket_name,baseDomain:stage.vars?.BASE_DOMAIN,crons:stage.triggers?.crons||[]},writesPerformed:false,deploymentPerformed:false};
}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const report=auditStagingIsolation({requireProvisioned:process.argv.includes('--require-provisioned')});
  if(process.argv.includes('--report'))writeFileSync(path.join(repo,'tools/staging-isolation-preflight.json'),JSON.stringify(report,null,2)+'\n','utf8');
  console.log(JSON.stringify({ok:report.ok,provisioned:report.provisioned,errors:report.errors,checks:report.checks.map(c=>c.name+': '+(c.ok?'OK':'FAIL'))},null,1));if(!report.ok)process.exitCode=1;
}
