import { json } from '../core/http.js';
import { bodyJson, cleanText } from '../core/validation.js';
import { now } from '../core/ids.js';
import { requireUser } from '../auth/session.js';
import { projectFor } from './access.js';
import { ensureProjectState } from './state.js';
import { seedProject } from './seed.js';
import { planStateAssetReferences } from '../media/asset-references.js';
import { draftMediaStatements, savedDraftGuard } from '../media/project-media.js';
import { planDraftMediaObjectReferences } from '../media/model.js';

const MAX_PROJECT_CONFIG_BYTES = 1900000;

export async function getConfig(req, env) {
  const user = await requireUser(req,env);
  const project = await projectFor(req,env,user);
  if (!project) return json({ok:false,error:'请先创建一个活动'},404);
  await ensureProjectState(env,project.id,project.user_id);
  let config;
  try { config = JSON.parse(project.config_json); }
  catch { config = seedProject(project.name); }
  const state = await env.DB.prepare('SELECT ps.published_at,pub.draft_version FROM project_state ps LEFT JOIN project_publications pub ON pub.project_id=ps.project_id WHERE ps.project_id=? AND ps.user_id=?')
    .bind(project.id,project.user_id).first();
  const version = project.updated_at;
  const publishedAt = state?.published_at || null;
  return json({
    ok:true, config, version,
    session:{role:'organizer', username:user.username, boothId:null},
    project:{
      id:project.id, createdAt:project.created_at, name:project.name, shared:project.user_id !== user.id, updatedAt:version, version, publishedAt,
      hasUnpublishedChanges:!!publishedAt && (state.draft_version == null ? Date.parse(version) > Date.parse(publishedAt) : state.draft_version !== version)
    }
  });
}

export async function putConfig(req,env){
  const u=await requireUser(req,env),p=await projectFor(req,env,u);
  if(!p)return json({ok:false,error:'请先创建一个漫展'},404);
  return saveDraft(env,p,await bodyJson(req));
}

export function saveDraft(env,p,b,approvalId=null){
  const cfg=b.config&&typeof b.config==='object'?b.config:null;
  if(!cfg)return json({ok:false,error:'配置内容无效'},400);
  const baseVersion=typeof b.baseVersion==='string'?b.baseVersion:'';
  if(!baseVersion)return json({ok:false,code:'VERSION_REQUIRED',error:'缺少配置版本，请刷新页面后重试',version:p.updated_at},409);
  return persistConfig(env,p,cfg,baseVersion,approvalId);
}

async function persistConfig(env,p,cfg,baseVersion,approvalId=null) {
  const configJson=JSON.stringify(cfg);
  if(new TextEncoder().encode(configJson).byteLength>MAX_PROJECT_CONFIG_BYTES)return json({ok:false,error:'项目数据超过 1.9MB，请把图片上传到云端后再保存'},413);
  const name=cleanText(cfg.eventName||p.name,160)||p.name;
  let updated=now();
  if(Date.parse(updated)<=Date.parse(baseVersion))updated=new Date(Date.parse(baseVersion)+1).toISOString();
  // The public address belongs to the site and may change between draft saves.
  const sql = "UPDATE projects SET name=?,config_json=json_set(?, '$.visitorSiteUrl', " +
    "CASE WHEN json_valid(config_json) THEN COALESCE(json_extract(config_json,'$.visitorSiteUrl'),'') ELSE '' END), " +
    "updated_at=? WHERE id=? AND updated_at=?";
  const returning = " RETURNING json_extract(config_json,'$.visitorSiteUrl') AS url";
  const params = [name,configJson,updated,p.id,baseVersion];
  let saved;
  let previousConfigJson=p.config_json;
  if(typeof previousConfigJson!=='string'){
    const previous=await env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(p.id).first();
    previousConfigJson=previous?.config_json||'';
  }
  const mediaStatements = draftMediaStatements(env, {
    projectId: p.id,
    previousConfigJson,
    nextConfigJson: configJson,
    updatedAt: updated
  });
  let guard=savedDraftGuard({projectId:p.id,updatedAt:updated,nextConfigJson:configJson,previousConfigJson});
  if(approvalId!==null){
    guard={sql:guard.sql+" AND EXISTS (SELECT 1 FROM collect_entries WHERE project_id=? AND id=? AND status='approved')",params:[...guard.params,p.id,approvalId]};
  }
  mediaStatements.push(...planDraftMediaObjectReferences(env,{
    projectId:p.id,scopeId:'current',state:cfg,createdAt:updated,guard
  }));
  if(env.ASSET_REGISTRY==='1'){
    const assetPlan=await planStateAssetReferences(env,{
      projectId:p.id,scope:'draft',scopeId:'current',state:cfg,createdAt:updated,
      guard
    });
    mediaStatements.push(...assetPlan.statements);
  }
  if (approvalId === null) {
    const [draft] = await env.DB.batch([
      env.DB.prepare(sql + returning).bind(...params),
      ...mediaStatements
    ]);
    saved = draft.results[0];
  } else {
    // Both statements require the same draft revision and submission in one D1 transaction.
    const [,draft] = await env.DB.batch([
      env.DB.prepare("UPDATE collect_entries SET status='approved' WHERE project_id=? AND id=? " +
        "AND EXISTS (SELECT 1 FROM projects WHERE id=? AND updated_at=?)")
        .bind(p.id,approvalId,p.id,baseVersion),
      env.DB.prepare(sql + " AND EXISTS (SELECT 1 FROM collect_entries WHERE project_id=? AND id=?)" + returning)
        .bind(...params,p.id,approvalId),
      ...mediaStatements
    ]);
    saved = draft.results[0];
  }
  if(!saved){
    const current=await env.DB.prepare('SELECT updated_at,config_json FROM projects WHERE id=?').bind(p.id).first();
    // A lost response can leave the exact requested draft already committed.
    if (current && approvalId === null) {
      const stored = JSON.parse(current.config_json);
      const requested = {...cfg,visitorSiteUrl:stored.visitorSiteUrl};
      if (JSON.stringify(stored) === JSON.stringify(requested)) {
        return json({ok:true,config:stored,version:current.updated_at});
      }
    }
    return json({ok:false,code:'CONFIG_CONFLICT',error:'另一个用户刚刚更新了这个活动，请刷新页面后重试',version:current?.updated_at||null},409);
  }
  return json({ok:true,config:{...cfg,visitorSiteUrl:saved.url},version:updated});
}
