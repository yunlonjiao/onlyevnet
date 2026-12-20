import { now, id } from '../core/ids.js';

// The public URL is site metadata, not an edit of the organizer's draft.
// Patch just that field in the current database row, never the pre-upload snapshot.
export function siteUrlStatement(env, project, url) {
  return env.DB.prepare(`
    UPDATE projects SET config_json=json_set(config_json, '$.visitorSiteUrl', ?)
    WHERE id=? AND user_id=? AND json_valid(config_json)
  `).bind(url, project.id, project.user_id);
}

// Run in the same D1 batch as the site binding. If a collaborator saved during
// upload, the published snapshot is still the old draft. Both project readers
// compare projects.updated_at to published_at to detect unpublished changes.
export function publicationStatements(env, project, url, timestamp) {
  let snapshot;
  try { snapshot = JSON.parse(project.config_json); } catch { snapshot = {}; }
  return [
    siteUrlStatement(env, project, url),
    env.DB.prepare(`
      INSERT INTO project_state(project_id,user_id,created_at,updated_at,published_at,published_config_json)
      SELECT id,user_id,?1,?1,CASE WHEN updated_at=?2 THEN MAX(?1,?2) ELSE ?2 END,?3
      FROM projects WHERE id=?4 AND user_id=?5
      ON CONFLICT(project_id) DO UPDATE SET
        published_at=excluded.published_at,
        published_config_json=excluded.published_config_json,
        updated_at=excluded.updated_at
    `).bind(timestamp, project.updated_at, JSON.stringify({...snapshot, visitorSiteUrl: url}), project.id, project.user_id)
  ];
}

export async function archiveCurrentSiteVersion(env,site){const obj=await env.SITES.get(site.object_key);if(!obj)return;const verId=id('ver'),key=`versions/${site.id}/${Date.now()}.html`,body=await obj.arrayBuffer();await env.SITES.put(key,body,{httpMetadata:{contentType:'text/html; charset=utf-8'}});await env.DB.prepare('INSERT INTO site_versions(id,site_id,object_key,size_bytes,created_at) VALUES(?,?,?,?,?)').bind(verId,site.id,key,body.byteLength,now()).run();const {results=[]}=await env.DB.prepare('SELECT id,object_key FROM site_versions WHERE site_id=? ORDER BY created_at DESC').bind(site.id).all();for(const old of results.slice(5)){await env.SITES.delete(old.object_key);await env.DB.prepare('DELETE FROM site_versions WHERE id=?').bind(old.id).run()}}
