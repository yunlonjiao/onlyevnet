import { json, publicUrl } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { requireUser } from '../auth/session.js';
import { projectFor } from '../projects/access.js';
import { currentProjectSite } from './access.js';
import { archiveCurrentSiteVersion, siteUrlStatement } from './history.js';
import { deleteSiteResources } from './resources.js';

export async function listSiteVersions(req,env,siteId){const u=await requireUser(req,env),p=await projectFor(req,env,u),site=p?await currentProjectSite(req,env,u,p):null;if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);const {results=[]}=await env.DB.prepare('SELECT id,size_bytes,created_at FROM site_versions WHERE site_id=? ORDER BY created_at DESC LIMIT 5').bind(siteId).all();return json({ok:true,versions:results})}
export async function rollbackSite(req,env,siteId,versionId){const u=await requireUser(req,env),p=await projectFor(req,env,u);if(p&&p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以管理网站'},403);const site=p?await currentProjectSite(req,env,u,p):null;if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);const ver=await env.DB.prepare('SELECT * FROM site_versions WHERE id=? AND site_id=?').bind(versionId,siteId).first();if(!ver)return json({ok:false,error:'历史版本不存在'},404);
  // Versions contain the base page only. A live or scheduled stage could
  // override it, so never silently report success or discard the schedule.
  const stage = await env.DB.prepare('SELECT 1 AS present FROM site_stages WHERE site_id=? LIMIT 1').bind(siteId).first();
  if (stage) return json({ok:false,code:'STAGES_ACTIVE',error:'此网站仍有分批公开设置，请先取消分批公开再回滚。'},409);
  const obj=await env.SITES.get(ver.object_key);if(!obj)return json({ok:false,error:'历史版本文件不存在'},404);const body=await obj.arrayBuffer();await archiveCurrentSiteVersion(env,site);await env.SITES.put(site.object_key,body,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{owner:u.id,slug:site.slug,project:p.id}});const t=now(),draftTime=new Date(Date.now()+1000).toISOString();await env.DB.batch([env.DB.prepare(`UPDATE sites SET size_bytes=?,status='active',removed_at=NULL,last_viewed_at=?,updated_at=? WHERE id=?`).bind(body.byteLength,t,t,siteId),env.DB.prepare('UPDATE project_state SET published_at=?,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=?').bind(t,t,p.id,u.id),env.DB.prepare('UPDATE projects SET updated_at=? WHERE id=? AND user_id=?').bind(draftTime,p.id,u.id)]);return json({ok:true,site:{...site,status:'active',updated_at:t,url:publicUrl(env,site.slug,req)},onlineRollback:true})}
export async function deleteSite(req,env,siteId){const u=await requireUser(req,env),p=await projectFor(req,env,u);if(p&&p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以管理网站'},403);const site=p?await currentProjectSite(req,env,u,p):null;if(!site||site.id!==siteId)return json({ok:false,error:'这个网站不属于当前活动项目'},404);await deleteSiteResources(env,site);
  const t = now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sites WHERE id=? AND user_id=?').bind(siteId, u.id),
    siteUrlStatement(env, p, ''),
    env.DB.prepare('UPDATE project_state SET published_at=NULL,published_config_json=NULL,updated_at=? WHERE project_id=? AND user_id=?')
      .bind(t, p.id, u.id)
  ]);
  return json({ok:true});
}
