import { id } from '../core/ids.js';
import { releasePages } from './resources.js';
import { ACTIVE_PROJECT_SQL, ensureProjectState } from '../projects/state.js';

export async function publicationStatements(env, project, siteId, urlParts, publishedAt, replacePage) {
  await ensureProjectState(env, project.id, project.user_id);
  // Read the slug after the site mutation, in the same batch as both snapshots.
  const address = env.DB.prepare(`UPDATE projects SET config_json=json_set(config_json,'$.visitorSiteUrl',
    (SELECT ? || slug || ? FROM sites WHERE id=?))
    WHERE id=? AND user_id=? AND EXISTS (SELECT 1 FROM sites WHERE id=?) AND ${ACTIVE_PROJECT_SQL}`)
    .bind(...urlParts,siteId,project.id,project.user_id,siteId,project.id);
  if (!replacePage) return [address];
  return [
    address,
    env.DB.prepare(`INSERT INTO project_publications(project_id,draft_version)
      SELECT ?,? FROM sites WHERE id=? AND ${ACTIVE_PROJECT_SQL}
      ON CONFLICT(project_id) DO UPDATE SET draft_version=excluded.draft_version`)
      .bind(project.id,project.updated_at,siteId,project.id),
    env.DB.prepare(`UPDATE project_state SET published_at=?,
      published_config_json=json_set(?,'$.visitorSiteUrl',
        (SELECT json_extract(config_json,'$.visitorSiteUrl') FROM projects WHERE id=?)),
      updated_at=? WHERE project_id=? AND user_id=? AND EXISTS (SELECT 1 FROM sites WHERE id=?) AND ${ACTIVE_PROJECT_SQL}`)
      .bind(publishedAt,project.config_json,project.id,publishedAt,project.id,project.user_id,siteId,project.id)
  ];
}

// projectId is optional for callers outside the publish path; when given, the
// archive insert is skipped if the project has entered the recycle bin meanwhile.
export function archiveStatements(env,site,projectId=null,meta=null) {
  if (!site) return [];
  const versionId = id('ver');
  if(meta)meta.versionId=versionId;
  const guard = projectId ? ' AND ' + ACTIVE_PROJECT_SQL : '';
  const archive = env.DB.prepare("INSERT INTO site_versions(id,site_id,object_key,size_bytes,created_at) " +
    "SELECT ?,id,object_key,size_bytes,strftime('%Y-%m-%dT%H:%M:%fZ','now') FROM sites WHERE id=? AND status<>'inactive'" + guard)
    .bind(versionId, site.id, ...(projectId ? [projectId] : []));
  return [
    archive,
    env.DB.prepare('INSERT INTO site_version_stages(version_id,idx,at,object_key) SELECT v.id,s.idx,s.at,s.object_key FROM site_stages s JOIN site_versions v ON v.site_id=s.site_id WHERE v.id=?')
      .bind(versionId)
  ];
}

export async function trimHistory(env,siteId) {
  const {results} = await env.DB.prepare(
    'SELECT id FROM site_versions WHERE site_id=? ORDER BY created_at DESC,rowid DESC LIMIT -1 OFFSET 5'
  ).bind(siteId).all();
  if (!results.length) return;
  const ids = JSON.stringify(results.map(version => version.id));
  const statements=[
    env.DB.prepare("DELETE FROM media_object_references WHERE scope='stage' AND scope_id IN (SELECT object_key FROM site_version_stages WHERE version_id IN (SELECT value FROM json_each(?)))").bind(ids),
    env.DB.prepare('DELETE FROM site_version_stages WHERE version_id IN (SELECT value FROM json_each(?)) RETURNING object_key').bind(ids),
    env.DB.prepare('DELETE FROM site_versions WHERE id IN (SELECT value FROM json_each(?)) RETURNING object_key').bind(ids),
    env.DB.prepare("DELETE FROM media_object_references WHERE scope='version' AND scope_id IN (SELECT value FROM json_each(?))").bind(ids)
  ];
  if(env.ASSET_REGISTRY==='1')statements.push(env.DB.prepare("DELETE FROM asset_references WHERE scope='version' AND scope_id IN (SELECT value FROM json_each(?))").bind(ids));
  const [,stages,pages] = await env.DB.batch(statements);
  await releasePages(env,[...pages.results,...stages.results].map(row => row.object_key));
}
