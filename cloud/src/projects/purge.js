import { json } from '../core/http.js';
import { requireUser } from '../auth/session.js';
import { currentProjectId, emptyProjectCookie } from './access.js';
import { currentProjectSite } from '../sites/access.js';
import { removeSiteStatements, releasePages } from '../sites/resources.js';
import { scheduleMediaRelease } from '../media/cleanup.js';

export async function purgeProject(req, env, pid) {
  const user = await requireUser(req,env);
  const project = await env.DB.prepare(
    'SELECT p.* FROM projects p JOIN project_state ps ON ps.project_id=p.id ' +
    'WHERE p.id=? AND p.user_id=? AND ps.deleted_at IS NOT NULL'
  ).bind(pid,user.id).first();
  if (!project) return json({ok:false,error:'回收站中没有这个项目'},404);

  const site = await currentProjectSite(req,env,user,project);
  const [, pages] = await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO media_release(object_key) SELECT object_key FROM project_media WHERE project_id=?').bind(pid),
    ...(site ? removeSiteStatements(env,site.id,user.id) : []),
    env.DB.prepare('DELETE FROM projects WHERE id=? AND user_id=?').bind(pid,user.id)
  ]);

  if (site) await releasePages(env,pages.results.map(row => row.object_key));
  await scheduleMediaRelease(env,new Date());
  const extra = currentProjectId(req) === pid ? {'set-cookie':emptyProjectCookie()} : {};
  return json({ok:true},200,extra);
}
