import { mediaKeysFromValue } from './keys.js';

// Parse only for reference extraction. Invalid legacy JSON has no trustworthy key
// set, so it must not release anything.
export function mediaKeysFromConfig(configOrJson) {
  let value = configOrJson;
  if (typeof value === 'string') {
    try { value = JSON.parse(value); }
    catch { return []; }
  }
  return [...mediaKeysFromValue(value)];
}

// Media maintenance is appended to the same D1 batch as the optimistic config
// update. This guard makes every maintenance statement a no-op when another save
// won the race or was already committed with different content.
const SAVED_DRAFT_GUARD = `EXISTS (
  SELECT 1 FROM projects
  WHERE id=? AND updated_at=?
    AND config_json=json_set(?, '$.visitorSiteUrl',
      CASE WHEN json_valid(?) THEN COALESCE(json_extract(?,'$.visitorSiteUrl'),'') ELSE '' END)
)`;

export function savedDraftGuard({projectId, updatedAt, nextConfigJson, previousConfigJson}) {
  return {sql: SAVED_DRAFT_GUARD, params: [projectId, updatedAt, nextConfigJson, previousConfigJson, previousConfigJson]};
}

// Replace only the reference bookkeeping previously done by draft_media_release.
// project_media remains the ownership/registration set; media_release remains the
// delayed release queue. No second resource model is introduced and all lookups
// on release candidates use their object_key primary key.
export function draftMediaStatements(env, { projectId, previousConfigJson, nextConfigJson, updatedAt }) {
  const previousKeys = new Set(mediaKeysFromConfig(previousConfigJson));
  const nextKeys = new Set(mediaKeysFromConfig(nextConfigJson));
  const removed = [...previousKeys].filter(key => !nextKeys.has(key));
  const statements = [];
  const guard = SAVED_DRAFT_GUARD;
  const guardParams = savedDraftGuard({projectId, updatedAt, nextConfigJson, previousConfigJson}).params;
  if (nextKeys.size) {
    statements.push(env.DB.prepare(
      'UPDATE media_release SET unreferenced_at=NULL,deleting_at=NULL ' +
      'WHERE object_key IN (SELECT value FROM json_each(?)) ' +
      "AND (unreferenced_at IS NOT NULL OR deleting_at IS NOT NULL) AND " + guard
    ).bind(JSON.stringify([...nextKeys]), ...guardParams));
  }
  if (removed.length) {
    const removedJson = JSON.stringify(removed);
    statements.push(
      env.DB.prepare(
        'INSERT OR IGNORE INTO media_release(object_key) ' +
        'SELECT m.object_key FROM project_media m ' +
        'WHERE m.project_id=? AND m.object_key IN (SELECT value FROM json_each(?)) ' +
        'AND NOT EXISTS (SELECT 1 FROM project_sites s WHERE s.project_id=m.project_id) AND ' + guard
      ).bind(projectId, removedJson, ...guardParams),
      env.DB.prepare(
        'DELETE FROM project_media ' +
        'WHERE project_id=? AND object_key IN (SELECT value FROM json_each(?)) ' +
        'AND NOT EXISTS (SELECT 1 FROM project_sites s WHERE s.project_id=project_media.project_id) AND ' + guard
      ).bind(projectId, removedJson, ...guardParams)
    );
  }
  return statements;
}

// Removing a published site removes the archive reason that kept draft-only
// registrations alive. Re-read the latest draft before each attempt so a save
// racing this maintenance can never release a key the newer draft references.
export async function releaseDraftUnreferencedMedia(env, projectId) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const project = await env.DB.prepare('SELECT config_json FROM projects WHERE id=?').bind(projectId).first();
    if (!project) return false;
    const keysJson = JSON.stringify(mediaKeysFromConfig(project.config_json));
    const unchanged = 'EXISTS (SELECT 1 FROM projects p WHERE p.id=? AND p.config_json=?)';
    const [, , check] = await env.DB.batch([
      env.DB.prepare(
        'INSERT OR IGNORE INTO media_release(object_key) ' +
        'SELECT m.object_key FROM project_media m ' +
        'WHERE m.project_id=? AND m.object_key NOT IN (SELECT value FROM json_each(?)) AND ' + unchanged
      ).bind(projectId, keysJson, projectId, project.config_json),
      env.DB.prepare(
        'DELETE FROM project_media ' +
        'WHERE project_id=? AND object_key NOT IN (SELECT value FROM json_each(?)) AND ' + unchanged
      ).bind(projectId, keysJson, projectId, project.config_json),
      env.DB.prepare('SELECT 1 AS ok FROM projects WHERE id=? AND config_json=?').bind(projectId, project.config_json)
    ]);
    if (check.results?.length) return true;
  }
  return false;
}
