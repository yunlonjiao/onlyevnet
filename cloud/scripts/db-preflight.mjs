// DB-03 migration inventory. This module is deliberately read-only. It never
// stamps d1_migrations or repairs an unmanaged database automatically.
import {readFileSync,readdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';

const scriptsDir=path.dirname(fileURLToPath(import.meta.url));
// Frozen v0 history: kept read-only for existing databases and evidence, never used to bootstrap V1.
export const migrationsDir=path.resolve(scriptsDir,'../db/legacy/v0/migrations');

export function migrationCatalog(directory=migrationsDir){
  return readdirSync(directory).filter(name=>/^\d+.*\.sql$/.test(name)).sort().map(name=>({name,number:Number(/^(\d+)/.exec(name)[1])}));
}

const isInternalName = name => name === 'd1_migrations' || String(name).startsWith('sqlite_') || String(name).startsWith('_cf_');
function normalizeObjects(rows){
  return rows.filter(row=>row?.type&&row?.name&&!isInternalName(row.name))
    .map(row=>`${row.type}:${row.name}:${row.tbl_name||row.name}`).sort();
}
function normalizeColumns(rows){
  return rows.filter(row=>row?.table_name&&!isInternalName(row.table_name)).map(row=>({table_name:String(row.table_name),cid:Number(row.cid),name:String(row.name),type:String(row.type||''),notnull:Number(row.notnull||0),dflt_value:row.dflt_value??null,pk:Number(row.pk||0)}))
    .sort((a,b)=>a.table_name.localeCompare(b.table_name)||a.cid-b.cid);
}
const same=a=>JSON.stringify(a);

export function snapshotFromDatabase(db){
  const objects=db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all();
  const tables=new Set(objects.filter(row=>row.type==='table').map(row=>row.name));
  const columns=db.prepare("SELECT m.name AS table_name,p.cid,p.name,p.type,p.\"notnull\" AS \"notnull\",p.dflt_value,p.pk FROM sqlite_schema m JOIN pragma_table_info(m.name) p WHERE m.type='table' AND m.name NOT LIKE 'sqlite_%' ORDER BY m.name,p.cid").all();
  const migrations=tables.has('d1_migrations')?db.prepare('SELECT name FROM d1_migrations ORDER BY id').all():null;
  const schemaVersion=tables.has('app_schema')?(db.prepare('SELECT version FROM app_schema WHERE id=1').get()?.version??null):null;
  return{objects,columns,migrations,schemaVersion};
}

const expectedCache=new Map();
export function expectedSchemaForCount(count,files=migrationCatalog()){
  const key=files.map(file=>file.name).join('\n')+'\n'+count;
  if(expectedCache.has(key))return expectedCache.get(key);
  const db=new DatabaseSync(':memory:');
  try{
    for(let i=0;i<count;i++)db.exec(readFileSync(path.join(migrationsDir,files[i].name),'utf8').replace(/^\uFEFF/,''));
    const snapshot=snapshotFromDatabase(db);
    const result={objects:normalizeObjects(snapshot.objects),columns:normalizeColumns(snapshot.columns),schemaVersion:snapshot.schemaVersion};
    expectedCache.set(key,result);return result;
  }finally{db.close()}
}

// Classify what is actually in D1 before any migration runs.
// - fresh: truly empty schema (or only an empty Wrangler history table) -> apply all.
// - managed: history is an exact prefix and real schema/columns match replay -> apply pending.
// - unmanaged-legacy: business schema exists without trustworthy history -> STOP; manual adoption.
// - unknown-history / schema-drift / marker-mismatch -> STOP and inspect/restore manually.
export function classifyInventory(inventory,{files=migrationCatalog()}={}){
  const rawObjects=inventory.objects||[];
  const objects=normalizeObjects(rawObjects),columns=normalizeColumns(inventory.columns||[]);
  const tables=new Set(rawObjects.filter(row=>row?.type==='table'&&!String(row.name).startsWith('sqlite_')).map(row=>row.name));
  const hasHistoryTable=tables.has('d1_migrations');
  const rows=hasHistoryTable&&Array.isArray(inventory.migrations)?inventory.migrations:null;
  const appObjects=objects; // normalizeObjects already excludes d1_migrations/sqlite internals.
  if(!rows||rows.length===0){
    if(appObjects.length===0)return{status:'fresh',applied:0,pending:files.map(file=>file.name),message:'empty database: all numbered migrations are pending'};
    let candidateBaseline=null;
    for(let count=0;count<=files.length;count++){
      const expected=expectedSchemaForCount(count,files);
      if(same(expected.objects)===same(appObjects)&&same(expected.columns)===same(columns)){candidateBaseline=count?files[count-1].name:'empty';break;}
    }
    return{status:'unmanaged-legacy',applied:null,pending:null,candidateBaseline,manualActionRequired:true,
      message:candidateBaseline?'business schema exists without d1_migrations history; exact historical match found but history must be adopted manually after backup/evidence':'business schema exists without a trustworthy d1_migrations history; manual adoption or new-database restore is required'};
  }
  const names=rows.map(row=>String(row.name||''));
  if(names.length>files.length)return{status:'unknown-history',applied:names.length,pending:null,message:'d1_migrations contains more entries than this checkout; refusing to migrate or deploy'};
  for(let i=0;i<names.length;i++){
    if(names[i]!==files[i].name)return{status:'unknown-history',applied:i,pending:null,message:`d1_migrations entry ${i+1} is ${names[i]||'<empty>'}, expected ${files[i].name}; history is not a known contiguous prefix`};
  }
  const expected=expectedSchemaForCount(names.length,files);
  if(same(expected.objects)!==same(appObjects)||same(expected.columns)!==same(columns)){
    return{status:'schema-drift',applied:names.length,pending:null,message:'actual tables/columns do not match a local replay of the recorded migration prefix; refusing automatic migration or stamping'};
  }
  if((expected.schemaVersion??null)!==(inventory.schemaVersion??null)){
    return{status:'marker-mismatch',applied:names.length,pending:null,message:`app_schema version ${inventory.schemaVersion??'<missing>'} does not match expected ${expected.schemaVersion??'<missing>'} for recorded history`};
  }
  return{status:'managed',applied:names.length,pending:files.slice(names.length).map(file=>file.name),currentSchemaVersion:inventory.schemaVersion??null,expectedSchemaVersion:expected.schemaVersion??null};
}
