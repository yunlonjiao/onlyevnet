import { trashTiming } from './state.js';
import { json } from '../core/http.js';
import { requireUser } from '../auth/session.js';
import { currentProjectId } from './access.js';
import { publicUrl } from '../core/http.js';

function publicationState(row) {
  if (row.site_status === 'inactive') return 'inactive';
  if (!row.published_at) return 'draft';
  if (row.draft_version != null) return row.draft_version === row.updated_at ? 'published' : 'changes';
  return Date.parse(row.updated_at) > Date.parse(row.published_at) ? 'changes' : 'published';
}

function projectView(row, context) {
  const {env, req, active, userId, summary} = context;
  let config = {};
  try { config = JSON.parse(row.config_json || '{}'); } catch {}
  const paused=row.site_status==='paused';
  const project = {
    id:row.id, name:row.name, shared:row.user_id !== userId,
    localProjectId:row.local_project_id || null,
    templateId:typeof config.templateId === 'string' ? config.templateId : '',
    createdAt:row.created_at, updatedAt:row.updated_at,
    publishedAt:row.published_at || null, deletedAt:row.deleted_at || null,
    siteId:paused?null:row.site_id || null, siteStatus:paused?null:row.site_status || null,
    siteSlug:paused?null:row.site_slug || null,
    visitorSiteUrl:paused?'':row.site_slug ? publicUrl(env,row.site_slug,req) : (config.visitorSiteUrl || ''),
    publishState:publicationState(row), active:row.id === active
  };
  if (summary) return project;
  return {
    ...project, config, eventDate:config.eventDate || '', eventLocation:config.eventLocation || '',
    heroImage:config.heroImage || '', eventTemplate:config.eventTemplate || 'blank'
  };
}

export async function listProjects(req, env, trashOnly=false) {
  const user = await requireUser(req,env);
  const params = new URL(req.url).searchParams;
  const trash = trashOnly || params.get('trash') === '1';
  const summary = params.get('view') === 'summary';
  const fields = summary
    ? "CASE WHEN json_valid(p.config_json) THEN json_object('templateId',json_extract(p.config_json,'$.templateId'),'visitorSiteUrl',json_extract(p.config_json,'$.visitorSiteUrl')) ELSE '{}' END"
    : 'p.config_json';
  const scope = trash ? 'p.user_id=?' :
    '(p.user_id=? OR EXISTS(SELECT 1 FROM project_members pm WHERE pm.project_id=p.id AND pm.user_id=?))';
  const query = [
    'SELECT p.id,p.name,p.user_id,p.local_project_id,' + fields + ' AS config_json,',
    'p.created_at,p.updated_at,s.id AS site_id,pub.draft_version,ps.published_at,ps.deleted_at,s.status AS site_status,s.slug AS site_slug',
    'FROM projects p LEFT JOIN project_state ps ON ps.project_id=p.id',
    'LEFT JOIN project_publications pub ON pub.project_id=p.id',
    'LEFT JOIN project_sites m ON m.project_id=p.id LEFT JOIN sites s ON s.id=m.site_id',
    'WHERE ' + scope,
    trash ? 'AND ps.deleted_at IS NOT NULL ORDER BY ps.deleted_at DESC' : 'AND ps.deleted_at IS NULL ORDER BY p.updated_at DESC'
  ].join(' ');
  const bindings = trash ? [user.id] : [user.id,user.id];
  const {results=[]} = await env.DB.prepare(query).bind(...bindings).all();
  const context = {req,env,active:currentProjectId(req),userId:user.id,summary};
  const serverTime=new Date().toISOString();
  const projects=results.map(row=>{
    const project=projectView(row,context);
    if(trash)Object.assign(project,trashTiming(row.deleted_at,serverTime));
    return project;
  });
  return json({ok:true,projects});
}
