import { json, publicUrl } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { requireUser } from '../auth/session.js';
import { projectFor } from '../projects/access.js';
import { currentProjectSite } from './access.js';
import { archiveStatements, trimHistory, recordDraftVersion } from './history.js';
import { purgeSiteCache } from './cache.js';
import { stageStatements } from './stages.js';
import { removeSiteStatements, releasePages } from './resources.js';
import { scheduleMediaRelease } from '../media/cleanup.js';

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
  const key = 'sites/' + siteId + '/' + id('page') + '.html';
  const {results:stages} = await env.DB.prepare('SELECT at,object_key FROM site_version_stages WHERE version_id=? ORDER BY idx').bind(versionId).all();
  await env.SITES.put(key,obj.body,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{owner:u.id,slug:site.slug,project:p.id}});
  const t=now();
  await env.DB.batch([
    ...archiveStatements(env,site),
    ...stageStatements(env,siteId,stages),
    env.DB.prepare(`UPDATE sites SET object_key=?,size_bytes=?,status='active',removed_at=NULL,last_viewed_at=?,updated_at=? WHERE id=?`).bind(key,obj.size,t,t,siteId),env.DB.prepare('UPDATE project_state SET published_at=?,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=?').bind(t,t,p.id,u.id),recordDraftVersion(env,p.id,'')]);
  await purgeSiteCache(req,env,site.slug);
  await trimHistory(env,siteId);
  return json({ok:true,site:{...site,object_key:key,size_bytes:obj.size,staged:!!stages.length,status:'active',updated_at:t,url:publicUrl(env,site.slug,req)},onlineRollback:true})
}
export async function deleteSite(req,env,siteId){
  const u=await requireUser(req,env),p=await projectFor(req,env,u);
  if(p&&p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以管理网站'},403);
  const site=p?await currentProjectSite(req,env,u,p):null;
  if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);
  const t=now();
  const [pages]=await env.DB.batch([
    ...removeSiteStatements(env,siteId,u.id),
    env.DB.prepare('DELETE FROM project_publications WHERE project_id=?').bind(p.id),
    env.DB.prepare("UPDATE projects SET config_json=json_set(config_json,'$.visitorSiteUrl','') WHERE id=? AND user_id=?").bind(p.id,u.id),
    env.DB.prepare('UPDATE project_state SET published_at=NULL,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=?').bind(t,p.id,u.id),
    // The site is gone (including its history), so media that only lived in
    // draft no longer needs to be kept for archived pages. Release after the
    // commit, through the same reference counter the scheduler uses.
    env.DB.prepare(`INSERT OR IGNORE INTO media_release(object_key)
      SELECT m.object_key FROM project_media m
      WHERE m.project_id=? AND instr((SELECT config_json FROM projects WHERE id=?), m.object_key)=0`).bind(p.id,p.id),
    env.DB.prepare(`DELETE FROM project_media
      WHERE project_id=? AND instr((SELECT config_json FROM projects WHERE id=?), object_key)=0`).bind(p.id,p.id)]);
  await purgeSiteCache(req,env,site.slug);
  await scheduleMediaRelease(env,new Date());
  await releasePages(env,pages.results.map(row=>row.object_key));
  return json({ok:true});
}
