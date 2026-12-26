#!/usr/bin/env node
// Read-only D1 snapshot audit. Never opens the database writable, never touches R2,
// and never deletes/releases anything. Run against an exported D1 SQLite snapshot.
import {DatabaseSync} from 'node:sqlite';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';

const uniq=list=>[...new Set(list)].sort();
export function analyzeMediaLifecycle({assets=[],variants=[],references=[],projectMedia=[],pageMedia=[],documentMedia=[]}){
  const assetByKey=new Map(assets.map(asset=>[asset.original_key,asset])),variantByKey=new Map(variants.map(variant=>[variant.object_key,variant])),assetIds=new Set(assets.map(asset=>asset.id)),keys=new Set([...assetByKey.keys(),...variantByKey.keys()]);
  const projectsByKey=new Map(),addProject=(key,project)=>{if(!project)return;if(!projectsByKey.has(key))projectsByKey.set(key,new Set());projectsByKey.get(key).add(project)};
  for(const asset of assets)addProject(asset.original_key,asset.project_id);for(const variant of variants)addProject(variant.object_key,variant.asset_project_id);for(const row of projectMedia)addProject(row.object_key,row.project_id);
  const referenced=new Set(references.map(row=>row.asset_id)),scopesByAsset=new Map();for(const row of references){if(!scopesByAsset.has(row.asset_id))scopesByAsset.set(row.asset_id,new Set());scopesByAsset.get(row.asset_id).add(row.scope)}
  const legacyKeys=new Set([...projectMedia.map(row=>row.object_key),...pageMedia.map(row=>row.object_key),...documentMedia.map(row=>row.object_key)]);
  const variantsByAsset=new Map();for(const variant of variants){if(!variantsByAsset.has(variant.asset_id))variantsByAsset.set(variant.asset_id,[]);variantsByAsset.get(variant.asset_id).push(variant)}
  const orphanCandidates=assets.filter(asset=>!referenced.has(asset.id)&&!(variantsByAsset.get(asset.id)||[]).some(variant=>legacyKeys.has(variant.object_key))&&!legacyKeys.has(asset.original_key)).map(asset=>({assetId:asset.id,projectId:asset.project_id,originalKey:asset.original_key,bytes:Number(asset.bytes||0),status:asset.status}));
  const historyOnly=[...scopesByAsset].filter(([,scopes])=>scopes.size===1&&scopes.has('version')).map(([id])=>assets.find(asset=>asset.id===id)).filter(Boolean).map(asset=>({assetId:asset.id,projectId:asset.project_id,originalKey:asset.original_key}));
  const missingReferences=references.filter(row=>!assetIds.has(row.asset_id)).map(row=>({assetId:row.asset_id,projectId:row.project_id,scope:row.scope,scopeId:row.scope_id}));
  const estimatedReleaseBytes=orphanCandidates.reduce((sum,asset)=>sum+asset.bytes+(variantsByAsset.get(asset.assetId)||[]).reduce((inner,variant)=>inner+Number(variant.bytes||0),0),0);
  return{readOnly:true,automaticDelete:false,r2Checked:false,generatedAt:new Date().toISOString(),counts:{assets:assets.length,variants:variants.length,references:references.length,projectMedia:projectMedia.length,pageMedia:pageMedia.length,documentMedia:documentMedia.length},unregisteredLegacyKeys:uniq([...legacyKeys].filter(key=>!keys.has(key))),registeredKeysMissingLegacyIndex:uniq([...keys].filter(key=>!legacyKeys.has(key))),sharedObjectKeys:[...projectsByKey].filter(([,projects])=>projects.size>1).map(([objectKey,projects])=>({objectKey,projects:[...projects].sort()})).sort((a,b)=>a.objectKey.localeCompare(b.objectKey)),historyOnlyReferences:historyOnly,orphanCandidates,missingReferences,estimatedReleaseBytes,unavailable:['R2对象存在性未在SQLite快照中验证','缺失对象/未注册R2对象需另行只读R2清单核对']};
}
function load(dbPath){
  const db=new DatabaseSync(dbPath,{readOnly:true});
  try{const all=sql=>db.prepare(sql).all();return{assets:all('SELECT id,project_id,original_key,bytes,status FROM assets'),variants:all('SELECT v.asset_id,v.object_key,v.bytes,v.status,a.project_id AS asset_project_id FROM asset_variants v JOIN assets a ON a.id=v.asset_id'),references:all('SELECT project_id,scope,scope_id,asset_id FROM asset_references'),projectMedia:all('SELECT project_id,object_key FROM project_media'),pageMedia:all('SELECT site_id,object_key FROM page_media'),documentMedia:all('SELECT object_key FROM document_media')}}finally{db.close()}
}
async function main(){
  const args=process.argv.slice(2),value=flag=>{const index=args.indexOf(flag);return index>=0?args[index+1]:''},dbPath=value('--db'),out=value('--out');
  if(!dbPath){console.error('用法: node cloud/scripts/media-audit.mjs --db <只读D1 SQLite快照路径> [--out audit.json]');process.exitCode=2;return}
  const report=analyzeMediaLifecycle(load(dbPath)),json=JSON.stringify(report,null,2)+'\n';
  if(out)writeFileSync(out,json,'utf8');else process.stdout.write(json);
  console.error(`media audit (只读): assets=${report.counts.assets}, variants=${report.counts.variants}, orphanCandidates=${report.orphanCandidates.length}, estimatedReleaseBytes=${report.estimatedReleaseBytes}; R2检查未执行`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
