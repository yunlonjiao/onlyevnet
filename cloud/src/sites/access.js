import { projectFor } from '../projects/access.js';

export async function currentProjectSite(req,env,u,p=null){
  p=p||await projectFor(req,env,u);
  if(!p)return null;
  return env.DB.prepare(`SELECT s.* FROM project_sites ps JOIN sites s ON s.id=ps.site_id WHERE ps.project_id=? AND ps.user_id=? LIMIT 1`).bind(p.id,u.id).first();
}
