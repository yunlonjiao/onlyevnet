import { pageMediaStatements } from './page-media.js';
import { preparePage } from './page.js';
import { json } from '../core/http.js';
import { ApiError } from '../core/errors.js';
import { id, now } from '../core/ids.js';
import { bodyJson } from '../core/validation.js';
import { requireUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { projectFor } from '../projects/access.js';
import { ACTIVE_PROJECT_SQL } from '../projects/state.js';
import { currentProjectSite } from './access.js';
import { releasePages } from './resources.js';
import { planStageMediaObjectReferences } from '../media/model.js';

export const MAX_STAGES = 6;
export const MAX_SITE_HTML_BYTES = 25 * 1024 * 1024;

export function stageStatements(env, siteId, stages, projectId = null) {
  if (projectId) {
    return [
      env.DB.prepare('DELETE FROM site_stages WHERE site_id=? AND ' + ACTIVE_PROJECT_SQL + ' RETURNING object_key')
        .bind(siteId, projectId),
      ...stages.map(({at,object_key},idx) =>
        env.DB.prepare('INSERT INTO site_stages(site_id,idx,at,object_key) SELECT ?,?,?,? WHERE ' + ACTIVE_PROJECT_SQL)
          .bind(siteId, idx, at, object_key, projectId)),
      ...stages.flatMap(stage => stage.mediaStatements || [])
    ];
  }
  return [
    env.DB.prepare('DELETE FROM site_stages WHERE site_id=? RETURNING object_key').bind(siteId),
    ...stages.map(({at,object_key},idx) =>
      env.DB.prepare('INSERT INTO site_stages(site_id,idx,at,object_key) VALUES(?,?,?,?)')
        .bind(siteId,idx,at,object_key))
  ];
}

export async function prepareStages(env, siteId, project, list) {
  if (!Array.isArray(list) || list.length > MAX_STAGES)
    throw new ApiError(400,'INVALID_STAGES','最多设置 6 个公开阶段');
  const clean = list.map(stage => {
    const date = new Date(String(stage?.at || ''));
    const html = preparePage(String(stage?.html || ''));
    if (Number.isNaN(date.getTime()) || !html.trim())
      throw new ApiError(400,'INVALID_STAGE','公开时间或页面内容不完整');
    if (new TextEncoder().encode(html).byteLength > MAX_SITE_HTML_BYTES)
      throw new ApiError(413,'STAGE_SIZE','网站文件超过 25MB，请压缩图片后再发布');
    return {at:date.toISOString(),html};
  }).sort((a,b) => a.at.localeCompare(b.at));
  const stages = [];
  for (const {at,html} of clean) {
    const key = 'sites/' + siteId + '/stage-' + id('page') + '.html';
    try {
      await env.SITES.put(key,html,{
        httpMetadata:{contentType:'text/html; charset=utf-8'},
        customMetadata:{owner:project.user_id,project:project.id}
      });
    } catch (error) {
      await releasePages(env, [...stages.map(stage => stage.object_key), key]);
      throw error;
    }
    stages.push({at,object_key:key,html,mediaStatements:pageMediaStatements(env,siteId,key,html)});
  }
  return stages;
}

export async function putSiteStages(req,env,siteId) {
  const user = await requireUser(req,env);
  await rateLimit(env,'site-stages:'+user.id,60,3600);
  const project = await projectFor(req,env,user);
  if (project && project.user_id!==user.id) return json({ok:false,error:'只有活动创建者可以管理网站'},403);
  const site = project && await currentProjectSite(req,env,user,project);
  if (!site || site.id!==siteId) return json({ok:false,error:'这个网站不属于当前活动项目'},403);
  const body = await bodyJson(req);
  const stages = await prepareStages(env,siteId,project,body.stages);
  const stageRefs=planStageMediaObjectReferences(env,{
    projectId:project.id,siteId:site.id,stages,createdAt:now(),
    guard:{sql:`EXISTS (SELECT 1 FROM sites WHERE id=? AND updated_at=? AND status='active' AND ${ACTIVE_PROJECT_SQL})`,params:[site.id,site.updated_at,project.id]}
  });
  let old;
  try {
    [old] = await env.DB.batch([...stageStatements(env,siteId,stages,project.id),...stageRefs]);
  } catch (error) {
    await releasePages(env,stages.map(stage => stage.object_key));
    throw error;
  }
  const stillActive = await env.DB.prepare('SELECT 1 AS ok FROM project_state WHERE project_id=? AND deleted_at IS NULL')
    .bind(project.id).first();
  if (!stillActive) {
    await releasePages(env,stages.map(stage => stage.object_key));
    return json({ok:false,code:'PROJECT_STATE_CHANGED',error:'项目刚刚被移入回收站或删除，请刷新后重试。'},409);
  }
  await releasePages(env,old.results.map(row => row.object_key));
  return json({ok:true,stages:stages.map(stage => stage.at)});
}
