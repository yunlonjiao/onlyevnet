import { ensureProjectState, trashRetentionMs, trashTiming } from './state.js';
import { currentProjectSite } from '../sites/access.js';
import { purgeSiteCache } from '../sites/cache.js';
import { json } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { bodyJson, cleanText } from '../core/validation.js';
import { requireUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { currentProjectId, projectCookie, emptyProjectCookie } from './access.js';
import { seedProject } from './seed.js';
import { mediaKeysFromValue } from '../media/keys.js';
import { collectMediaFieldPaths, replaceStateAssetReferences } from '../media/asset-references.js';
import { runPostCommit } from '../core/maintenance.js';


export async function createProject(req,env) {
  const user = await requireUser(req,env);
  await rateLimit(env,'project:'+user.id,60,3600);
  const body = await bodyJson(req);
  const name = cleanText(body.name,160);
  const localId = cleanText(body.localProjectId,80) || null;
  if (!name) return json({ok:false,error:'请填写活动名称'},400);
  const pid = id('prj'), created = now();
  const template = cleanText(body.template,40);
  const config = seedProject(name,cleanText(body.eventDate,120),cleanText(body.eventLocation,200),template);
  if (template) config.templateId = template;
  const match = 'SELECT p.id,p.name FROM projects p LEFT JOIN project_state ps ON ps.project_id=p.id ' +
    'WHERE p.user_id=? AND p.local_project_id=? AND ps.deleted_at IS NULL';
  await env.DB.batch([
    env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at,local_project_id) ' +
      'SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (' + match + ')')
      .bind(pid,user.id,name,JSON.stringify(config),created,created,localId,user.id,localId),
    env.DB.prepare('INSERT INTO project_state(project_id,user_id,created_at,updated_at) ' +
      'SELECT id,user_id,created_at,updated_at FROM projects WHERE id=?').bind(pid)
  ]);
  const project = localId ? await env.DB.prepare(match+' ORDER BY p.created_at,p.id LIMIT 1').bind(user.id,localId).first() : {id:pid,name};
  const reused = project.id !== pid;
  return json({ok:true,project,...(reused ? {reused:true} : {config})},reused ? 200 : 201,{'set-cookie':projectCookie(project.id)});
}

async function copyAssetResourcesForDuplicate(env,sourceProjectId,newProjectId,cfg,created){
  const wanted=new Set(collectMediaFieldPaths(cfg).map(item=>item.key));
  const sourceAssets=(await env.DB.prepare('SELECT * FROM assets WHERE project_id=?').bind(sourceProjectId).all()).results||[];
  const allVariants=(await env.DB.prepare('SELECT v.* FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE a.project_id=?').bind(sourceProjectId).all()).results||[];
  const variantsByAsset=new Map();for(const row of allVariants){if(!variantsByAsset.has(row.asset_id))variantsByAsset.set(row.asset_id,[]);variantsByAsset.get(row.asset_id).push(row)}
  const assetInserts=[],variantInserts=[],variantMedia=new Map(),nowCreated=created;
  for(const row of sourceAssets){
    const wantedVariants=(variantsByAsset.get(row.id)||[]).filter(variant=>wanted.has(variant.object_key));
    if(!wanted.has(row.original_key)&&!wantedVariants.length)continue;
    const newAssetId=id('asset');
    assetInserts.push(env.DB.prepare('INSERT OR IGNORE INTO assets(id,project_id,content_hash,original_key,bytes,mime_type,width,height,status,variant_version,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(newAssetId,newProjectId,row.content_hash,row.original_key,row.bytes,row.mime_type,row.width,row.height,row.status,row.variant_version,nowCreated));
    for(const variant of wantedVariants){
      variantInserts.push(env.DB.prepare('INSERT OR IGNORE INTO asset_variants(asset_id,width,format,variant_version,object_key,bytes,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)').bind(newAssetId,variant.width,variant.format,variant.variant_version,variant.object_key,variant.bytes,variant.status,nowCreated,nowCreated));
      variantMedia.set(variant.object_key,variant.object_key);
    }
  }
  const writes=[...assetInserts,...variantInserts,...[...variantMedia.keys()].map(key=>env.DB.prepare('INSERT OR IGNORE INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(newProjectId,key,nowCreated))];
  if(writes.length)await env.DB.batch(writes);
  await replaceStateAssetReferences(env,{projectId:newProjectId,scope:'draft',scopeId:'current',state:cfg,createdAt:created});
}
const DUPLICATE_SOURCE_SQL = 'SELECT p.* FROM projects p LEFT JOIN project_state ps ON ps.project_id=p.id WHERE p.id=? AND p.user_id=? AND (ps.project_id IS NULL OR ps.deleted_at IS NULL)';
async function loadDuplicateSource(req,env,pid){
  const user=await requireUser(req,env),source=await env.DB.prepare(DUPLICATE_SOURCE_SQL).bind(pid,user.id).first();
  return{user,source};
}
function duplicatePlan(source){
  let cfg={};try{cfg=JSON.parse(source.config_json||'{}')}catch{cfg=seedProject(source.name)}
  cfg.visitorSiteUrl='';
  const name=cleanText((source.name||'活动')+' - 副本',160);
  cfg.eventName=name;
  return{cfg,name};
}
async function insertProjectCopy(env,{user,newId,name,cfg,created}){
  await env.DB.batch([
    env.DB.prepare('INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind(newId,user.id,name,JSON.stringify(cfg),created,created),
    env.DB.prepare('INSERT INTO project_state(project_id,user_id,created_at,updated_at) VALUES(?,?,?,?)').bind(newId,user.id,created,created)
  ]);
  const mediaStatements=[...mediaKeysFromValue(cfg)].map(key=>env.DB.prepare('INSERT OR IGNORE INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)').bind(newId,key,created));
  if(mediaStatements.length)await env.DB.batch(mediaStatements);
}
async function rollbackProjectCopy(env,pid){
  try{await env.DB.prepare('DELETE FROM projects WHERE id=?').bind(pid).run();return true}
  catch(error){console.warn('[projects] duplicate rollback failed',error?.message||error);return false}
}
function duplicateRequestKey(req){const key=String(req.headers.get('idempotency-key')||'').trim();return /^[A-Za-z0-9_.:-]{8,120}$/.test(key)?key:''}
async function claimCopyOperation(env,{userId,requestKey,targetId,created}){
  const claim=env.DB.prepare('INSERT OR IGNORE INTO project_copy_operations(user_id,request_key,target_project_id,status,created_at,updated_at) VALUES(?,?,?,?,?,?)').bind(userId,requestKey,targetId,'copying',created,created);
  await claim.run();
  const row=await env.DB.prepare('SELECT * FROM project_copy_operations WHERE user_id=? AND request_key=?').bind(userId,requestKey).first();
  if(row.target_project_id===targetId)return null;
  if(row.status==='ready'){
    const existing=await env.DB.prepare('SELECT p.id,p.name FROM projects p JOIN project_state ps ON ps.project_id=p.id WHERE p.id=? AND p.user_id=? AND ps.deleted_at IS NULL').bind(row.target_project_id,userId).first();
    if(existing)return json({ok:true,project:existing,reused:true},200);
    await env.DB.prepare('DELETE FROM project_copy_operations WHERE user_id=? AND request_key=? AND target_project_id=?').bind(userId,requestKey,row.target_project_id).run();
    return claimCopyOperation(env,{userId,requestKey,targetId,created});
  }
  if(row.status==='rollback_failed')return json({ok:false,code:'DUPLICATE_NEEDS_RECOVERY',error:'上次项目复制中断且自动回滚未完成，请联系维护者处理。',targetProjectId:row.target_project_id},409);
  return json({ok:false,code:'DUPLICATE_IN_PROGRESS',error:'该复制请求正在处理中，请稍后重试。'},409);
}
export async function duplicateProject(req,env,pid){
  const{user,source}=await loadDuplicateSource(req,env,pid);
  if(!source)return json({ok:false,error:'活动项目不存在'},404);
  const{cfg,name}=duplicatePlan(source),newId=id('prj'),created=now(),requestKey=duplicateRequestKey(req);
  if(requestKey){const existing=await claimCopyOperation(env,{userId:user.id,requestKey,targetId:newId,created});if(existing)return existing}
  try{
    await insertProjectCopy(env,{user,newId,name,cfg,created});
    if(env.ASSET_REGISTRY==='1')await copyAssetResourcesForDuplicate(env,pid,newId,cfg,created);
  }catch(error){
    console.warn('[projects] duplicate failed',error?.message||error);
    const rolledBack=await rollbackProjectCopy(env,newId);
    if(requestKey&&rolledBack)await env.DB.prepare('DELETE FROM project_copy_operations WHERE user_id=? AND request_key=? AND target_project_id=?').bind(user.id,requestKey,newId).run();
    if(requestKey&&!rolledBack)await env.DB.prepare("UPDATE project_copy_operations SET status='rollback_failed',updated_at=? WHERE user_id=? AND request_key=? AND target_project_id=?").bind(now(),user.id,requestKey,newId).run();
    return json({ok:false,code:rolledBack?'DUPLICATE_ASSET_COPY_FAILED':'DUPLICATE_ROLLBACK_FAILED',error:rolledBack?'项目复制未完成，请重试。':'项目复制中断且自动回滚未完成，请联系维护者处理。'},500);
  }
  if(requestKey)await env.DB.prepare("UPDATE project_copy_operations SET status='ready',updated_at=? WHERE user_id=? AND request_key=? AND target_project_id=?").bind(now(),user.id,requestKey,newId).run();
  return json({ok:true,project:{id:newId,name}},201);
}
export async function openProject(req,env,pid){
  const user=await requireUser(req,env),project=await env.DB.prepare(`SELECT p.id,p.name FROM projects p LEFT JOIN project_state ps ON ps.project_id=p.id WHERE p.id=? AND (p.user_id=? OR EXISTS(SELECT 1 FROM project_members m WHERE m.project_id=p.id AND m.user_id=?)) AND (ps.project_id IS NULL OR ps.deleted_at IS NULL)`).bind(pid,user.id,user.id).first();
  if(!project)return json({ok:false,error:'活动项目不存在'},404);
  return json({ok:true,project},200,{'set-cookie':projectCookie(pid)});
}
export async function deleteProject(req,env,pid){
  const user=await requireUser(req,env);
  const project=await env.DB.prepare('SELECT id,config_json FROM projects WHERE id=? AND user_id=?').bind(pid,user.id).first();
  if(!project)return json({ok:false,error:'活动项目不存在'},404);
  await ensureProjectState(env,pid,user.id);
  const site=await currentProjectSite(req,env,user,project);
  const time=now();
  const changes=[
    env.DB.prepare('UPDATE project_state SET deleted_at=COALESCE(deleted_at,?),published_at=NULL,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=? RETURNING deleted_at').bind(time,time,pid,user.id),
    env.DB.prepare('DELETE FROM project_publications WHERE project_id=?').bind(pid),
    env.DB.prepare("UPDATE projects SET config_json=json_set(config_json,'$.visitorSiteUrl','') WHERE id=?").bind(pid)
  ];
  if(site)changes.push(env.DB.prepare("UPDATE sites SET status='paused',updated_at=? WHERE id=?").bind(time,site.id));
  const [removed]=await env.DB.batch(changes);
  const failed=site?await runPostCommit([{name:'cache-purge',warning:'[projects] cache purge failed after commit',run:async()=>{await purgeSiteCache(req,env,site.slug);return true}}]):[];
  return json({ok:true,deletedAt:removed.results[0].deleted_at,...trashTiming(removed.results[0].deleted_at,time),...(failed.length?{maintenance:{failed}}:{})},200,currentProjectId(req)===pid?{'set-cookie':emptyProjectCookie()}:{});
}
export async function restoreProject(req,env,pid){
  const user=await requireUser(req,env);
  const cutoff=new Date(Date.now()-trashRetentionMs).toISOString();
  const restored=await env.DB.prepare(
    'UPDATE project_state SET deleted_at=NULL,updated_at=? WHERE project_id=? AND user_id=? AND deleted_at>? RETURNING project_id'
  ).bind(now(),pid,user.id,cutoff).first();
  if(!restored)return json({ok:false,error:'回收站中没有这个项目或已超过 30 天'},404);
  return json({ok:true});
}
