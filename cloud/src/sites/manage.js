import { json, publicUrl } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { requireUser } from '../auth/session.js';
import { projectFor } from '../projects/access.js';
import { ACTIVE_PROJECT_SQL } from '../projects/state.js';
import { currentProjectSite } from './access.js';
import { archiveStatements, trimHistory } from './history.js';
import { stageStatements } from './stages.js';
import { removeSiteStatements, releasePages } from './resources.js';
import { scheduleMediaRelease } from '../media/cleanup.js';
import { planStateAssetReferences } from '../media/asset-references.js';
import { releaseDraftUnreferencedMedia } from '../media/project-media.js';
import { runPostCommit } from '../core/maintenance.js';
import { htmlMediaObjectReferences, planMediaObjectReferencesForScope, planStageMediaObjectReferences } from '../media/model.js';

export async function listSiteVersions(req,env,siteId){
  const u=await requireUser(req,env),p=await projectFor(req,env,u),site=p?await currentProjectSite(req,env,u,p):null;
  if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);
  const {results=[]}=await env.DB.prepare('SELECT id,size_bytes,created_at FROM site_versions WHERE site_id=? ORDER BY created_at DESC,rowid DESC LIMIT 5').bind(siteId).all();
  return json({ok:true,versions:results})
}
export async function rollbackSite(req,env,siteId,versionId){
  const u=await requireUser(req,env),p=await projectFor(req,env,u);
  if(p&&p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以管理网站'},403);
  const site=p?await currentProjectSite(req,env,u,p):null;
  if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);
  const ver=await env.DB.prepare('SELECT * FROM site_versions WHERE id=? AND site_id=?').bind(versionId,siteId).first();
  if(!ver)return json({ok:false,error:'历史版本不存在'},404);
  const obj=await env.SITES.get(ver.object_key);
  if(!obj)return json({ok:false,error:'历史版本文件不存在'},404);
  const targetHtml=await obj.text();
  const key = 'sites/' + siteId + '/' + id('page') + '.html';
  const {results:stages} = await env.DB.prepare('SELECT at,object_key FROM site_version_stages WHERE version_id=? ORDER BY idx').bind(versionId).all();
  for(const stage of stages){
    const archived=await env.SITES.get(stage.object_key);
    if(archived)stage.html=await archived.text();
  }
  const t=now();
  const siteGuard={sql:"EXISTS (SELECT 1 FROM sites WHERE id=? AND updated_at=? AND object_key=? AND status='active')",params:[siteId,t,key]};
  const rollbackArchive={};
  try{
    await env.SITES.put(key,targetHtml,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{owner:u.id,slug:site.slug,project:p.id}});
    // The rollback writes the same lifecycle-sensitive rows as a publish. Every
    // statement is conditional on the project still being live at commit time.
    const siteUpdate=env.DB.prepare(`UPDATE sites SET object_key=?,size_bytes=?,status='active',removed_at=NULL,last_viewed_at=?,updated_at=? WHERE id=? AND ${ACTIVE_PROJECT_SQL} RETURNING id`)
      .bind(key,obj.size,t,t,siteId,p.id);
    const statements=[
      ...archiveStatements(env,site,p.id,rollbackArchive),
      ...stageStatements(env,siteId,stages,p.id),
      siteUpdate,
      env.DB.prepare(`INSERT OR IGNORE INTO page_media(site_id,page_key,object_key)
        SELECT site_id,?,object_key FROM page_media WHERE page_key=? AND site_id=?
        AND EXISTS(SELECT 1 FROM sites WHERE id=? AND object_key=?)`).bind(key,ver.object_key,siteId,siteId,key),
      env.DB.prepare(`UPDATE project_state SET published_at=?,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=? AND ${ACTIVE_PROJECT_SQL}`)
        .bind(t,t,p.id,u.id,p.id),
      env.DB.prepare(`INSERT INTO project_publications(project_id,draft_version) SELECT ?,? FROM sites WHERE id=? AND ${ACTIVE_PROJECT_SQL} ON CONFLICT(project_id) DO UPDATE SET draft_version=excluded.draft_version`).bind(p.id,'',siteId,p.id)
    ];
    statements.push(...planMediaObjectReferencesForScope(env,{
      projectId:p.id,scope:'published',scopeId:siteId,references:htmlMediaObjectReferences(targetHtml),createdAt:t,guard:siteGuard
    }));
    statements.push(...planStageMediaObjectReferences(env,{projectId:p.id,siteId,stages,createdAt:t,guard:siteGuard}));
    let previousHtml='';
    if(rollbackArchive.versionId&&site.object_key){
      const previous=await env.SITES.get(site.object_key);
      if(previous)previousHtml=await previous.text();
    }
    if(previousHtml){
      const versionGuard={sql:'EXISTS (SELECT 1 FROM site_versions WHERE id=? AND site_id=?)',params:[rollbackArchive.versionId,siteId]};
      statements.push(...planMediaObjectReferencesForScope(env,{
        projectId:p.id,scope:'version',scopeId:rollbackArchive.versionId,references:htmlMediaObjectReferences(previousHtml),createdAt:t,guard:versionGuard
      }));
      if(env.ASSET_REGISTRY==='1'){
        const versionPlan=await planStateAssetReferences(env,{projectId:p.id,scope:'version',scopeId:rollbackArchive.versionId,state:{html:previousHtml},createdAt:t,guard:versionGuard});
        statements.push(...versionPlan.statements);
      }
    }
    const committed=await env.DB.batch(statements);
    const applied=committed[statements.indexOf(siteUpdate)];
    if(!applied?.results?.length){
      await releasePages(env,[key]);
      return json({ok:false,code:'PROJECT_STATE_CHANGED',error:'项目刚刚被移入回收站或已发生变化，请刷新后重试。'},409);
    }
  }catch(error){
    await releasePages(env,[key]).catch(cleanupError=>console.warn('[rollback] release failed',cleanupError));
    throw error;
  }
  const failed = await runPostCommit([
    {name:'history-trim',warning:'[rollback] history trim failed after commit',run:()=>trimHistory(env,siteId)}
  ]);
  return json({ok:true,site:{...site,object_key:key,size_bytes:obj.size,staged:!!stages.length,status:'active',updated_at:t,url:publicUrl(env,site.slug,req)},onlineRollback:true,...(failed.length?{maintenance:{failed}}:{})})
}
export async function deleteSite(req,env,siteId){
  const u=await requireUser(req,env),p=await projectFor(req,env,u);
  if(p&&p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以管理网站'},403);
  const site=p?await currentProjectSite(req,env,u,p):null;
  if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);
  const t=now();
  const lifecycleAssetRefs=env.ASSET_REGISTRY==='1'?[
    env.DB.prepare("DELETE FROM asset_references WHERE project_id=? AND scope='published' AND scope_id=?").bind(p.id,siteId),
    env.DB.prepare("DELETE FROM asset_references WHERE project_id=? AND scope='version' AND scope_id IN (SELECT id FROM site_versions WHERE site_id=?)").bind(p.id,siteId)
  ]:[];
  const shadowRefs=env.DB.prepare("DELETE FROM media_object_references WHERE project_id=? AND (scope='stage' OR (scope='published' AND scope_id=?) OR (scope='version' AND scope_id IN (SELECT id FROM site_versions WHERE site_id=?)))").bind(p.id,siteId,siteId);
  const batchResults=await env.DB.batch([...lifecycleAssetRefs,
    shadowRefs,
    ...removeSiteStatements(env,siteId,u.id),
    env.DB.prepare('DELETE FROM project_publications WHERE project_id=?').bind(p.id),
    env.DB.prepare("UPDATE projects SET config_json=json_set(config_json,'$.visitorSiteUrl','') WHERE id=? AND user_id=?").bind(p.id,u.id),
    env.DB.prepare('UPDATE project_state SET published_at=NULL,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=?').bind(t,p.id,u.id)]);
  const pages=batchResults[lifecycleAssetRefs.length+1];
  // The site (including its history) is already gone. Media/page maintenance
  // tasks are independent: each is attempted and failures are returned as
  // degraded maintenance, never as a false 500.
  const failed = await runPostCommit([
    {name:'draft-media',warning:'[sites] draft media reconciliation deferred after site deletion',run:()=>releaseDraftUnreferencedMedia(env,p.id)},
    {name:'media-release',warning:'[sites] media release scheduling failed after commit',run:()=>scheduleMediaRelease(env,new Date())},
    {name:'page-release',warning:'[sites] page object release failed after commit',run:()=>releasePages(env,pages.results.map(row=>row.object_key))}
  ]);
  return json({ok:true,...(failed.length?{maintenance:{failed}}:{})});
}
