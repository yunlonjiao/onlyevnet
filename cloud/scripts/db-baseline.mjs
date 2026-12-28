// Offline tools for the frozen OnlyEvent V1 database baseline.
// This module never connects to Cloudflare. `verify` is read-only; `--write`
// is a one-time generation helper and is never called by tests or deploy.
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {REQUIRED_SCHEMA_VERSION} from '../src/core/schema.js';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
export const cloudDir=path.resolve(scriptsDir,'..');
export const baselineName='0018_v1_baseline.sql';
export const officialMigrationsDir=path.join(cloudDir,'db','migrations');
export const baselinePath=path.join(officialMigrationsDir,baselineName);
export const legacyMigrationsDir=path.join(cloudDir,'db','legacy','v0','migrations');

export function deriveBaselineFromSchema(source,{provenance='316a754b' }={}){
  let sql=String(source).replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
  // These three statements only seed the media index for already-existing old
  // rows. A fresh V1 database has no old rows; keeping them would make the
  // baseline look like an upgrade script.
  const before=sql;
  sql=sql.replace(/^INSERT OR IGNORE INTO media_documents\b[\s\S]*?;\n/gm,'');
  if((before.match(/^INSERT OR IGNORE INTO media_documents\b/gm)||[]).length!==3||/^INSERT OR IGNORE INTO media_documents\b/m.test(sql))throw new Error('baseline derivation expected exactly three historical media_documents backfills');
  sql=sql.replace(/^CREATE (TABLE|UNIQUE INDEX|INDEX|TRIGGER|VIEW) IF NOT EXISTS /gm,'CREATE $1 ');
  sql=sql.replace(/INSERT INTO app_schema\(id, version\) VALUES \(1, 18\)\nON CONFLICT\(id\) DO UPDATE SET version = excluded\.version;/,'INSERT INTO app_schema(id, version) VALUES (1, 18);');
  if(/\bIF NOT EXISTS\b/i.test(sql))throw new Error('baseline must not contain IF NOT EXISTS');
  if(/^INSERT OR IGNORE\b/m.test(sql))throw new Error('baseline must not contain historical seed/backfill inserts');
  if(/ON CONFLICT\(id\)\s+DO UPDATE SET version\s*=\s*excluded\.version/.test(sql))throw new Error('baseline must not downgrade or restamp app_schema');
  if(!/INSERT INTO app_schema\(id, version\) VALUES \(1, 18\);/.test(sql))throw new Error('baseline app_schema seed missing');
  const header=[
    '-- OnlyEvent 1.0 frozen database baseline.',
    '-- Source: final v0 schema (commit '+provenance+'), schema version '+REQUIRED_SCHEMA_VERSION+'.',
    '-- Generated once for a NEW empty database. Do not edit and do not apply to an old database.',
    '-- Future schema changes are additive files 0019+ in this directory; v0 history stays in db/legacy/v0/migrations.',
    ''
  ].join('\n');
  return header+sql.trim()+'\n';
}

const normalizeSql=sql=>String(sql||'').replace(/\s+/g,' ').trim();
export function describeDatabase(sqlText){
  const db=new DatabaseSync(':memory:');
  try{
    db.exec(sqlText);
    const tables=db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all().map(row=>row.name);
    const columns=db.prepare('SELECT name,type,"notnull",dflt_value,pk FROM pragma_table_info(?) ORDER BY name');
    const relations=db.prepare('SELECT "table","from","to",on_update,on_delete FROM pragma_foreign_key_list(?) ORDER BY "from"');
    const indexes=db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='index' AND tbl_name=? AND sql IS NOT NULL ORDER BY name");
    const triggers=db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND tbl_name=? ORDER BY name");
    const views=db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='view' ORDER BY name").all().map(row=>({name:row.name,sql:normalizeSql(row.sql)}));
    const described=tables.map(name=>({
      name,
      columns:columns.all(name),
      relations:relations.all(name),
      indexes:indexes.all(name).map(row=>({name:row.name,sql:normalizeSql(row.sql)})),
      triggers:triggers.all(name).map(row=>({name:row.name,sql:normalizeSql(row.sql)}))
    }));
    const marker=db.prepare('SELECT version FROM app_schema WHERE id=1').get()?.version??null;
    const nonEmpty=tables.filter(name=>name!=='app_schema').flatMap(name=>{
      const count=Number(db.prepare('SELECT COUNT(*) AS n FROM "'+name.replaceAll('"','""')+'"').get().n);
      return count?[{table:name,count}]:[];
    });
    const integrity=db.prepare('PRAGMA integrity_check').all().map(row=>row.integrity_check);
    const foreignKeys=db.prepare('PRAGMA foreign_key_check').all();
    return {tables:described,views,marker,nonEmpty,integrity,foreignKeys};
  }finally{db.close()}
}

function legacySqlFiles(directory=legacyMigrationsDir){
  return readdirSync(directory).filter(name=>/^\d+.*\.sql$/.test(name)).sort().map(name=>({name,path:path.join(directory,name)}));
}

export function verifyBaseline({sql=readFileSync(baselinePath,'utf8'),legacyDirectory=legacyMigrationsDir}={}){
  const baseline=describeDatabase(sql);
  const files=legacySqlFiles(legacyDirectory);
  const legacy=describeDatabase(files.map(file=>readFileSync(file.path,'utf8')).join('\n'));
  const errors=[];
  if(baseline.integrity.join(',')!=='ok')errors.push('baseline integrity_check failed: '+baseline.integrity.join(','));
  if(baseline.foreignKeys.length)errors.push('baseline foreign_key_check reported '+baseline.foreignKeys.length+' violations');
  if(baseline.marker!==REQUIRED_SCHEMA_VERSION)errors.push(`baseline marker ${baseline.marker} != required ${REQUIRED_SCHEMA_VERSION}`);
  if(baseline.nonEmpty.length)errors.push('baseline seeded business rows: '+JSON.stringify(baseline.nonEmpty.slice(0,5)));
  if(JSON.stringify(baseline.tables)!==JSON.stringify(legacy.tables))errors.push('baseline tables/columns/FKs/indexes/triggers do not match semantic replay of '+files.length+' v0 migrations');
  if(JSON.stringify(baseline.views)!==JSON.stringify(legacy.views))errors.push('baseline views do not match v0 replay');
  if(legacy.marker!==baseline.marker)errors.push('legacy replay marker does not match baseline');
  if(errors.length)throw new Error('V1 baseline verification failed:\n- '+errors.join('\n- '));
  // The baseline is first-install only: repeating it must fail, not silently
  // no-op or reset app_schema.
  const repeated=new DatabaseSync(':memory:');
  try{
    repeated.exec(sql);
    let failed=false;
    try{repeated.exec(sql)}catch{failed=true}
    if(!failed)throw new Error('V1 baseline verification failed: a second execution unexpectedly succeeded');
  }finally{repeated.close()}
  return {ok:true,context:'offline node:sqlite only; no remote connection',marker:baseline.marker,tables:baseline.tables.length,indexes:baseline.tables.reduce((sum,table)=>sum+table.indexes.length,0),triggers:baseline.tables.reduce((sum,table)=>sum+table.triggers.length,0),views:baseline.views.length,legacyMigrations:files.length};
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  try{
    if(process.argv.includes('--write')){
      mkdirSync(officialMigrationsDir,{recursive:true});
      const source=readFileSync(path.join(cloudDir,'schema.sql'),'utf8');
      const output=deriveBaselineFromSchema(source,{provenance:process.argv.find(arg=>arg.startsWith('--provenance='))?.slice(13)||'316a754b'});
      writeFileSync(baselinePath,output,{encoding:'utf8',flag:'wx'});
      console.log('wrote frozen V1 baseline: '+path.relative(cloudDir,baselinePath));
    }else{
      console.log(JSON.stringify(verifyBaseline(),null,2));
    }
  }catch(error){console.error(error?.message||error);process.exitCode=1;}
}
