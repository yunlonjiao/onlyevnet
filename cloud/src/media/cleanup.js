// Count distinct projects, including copies that only contain a URL.
const references = `SELECT COUNT(*) FROM (
  SELECT project_id FROM project_media WHERE object_key=media_release.object_key
  UNION SELECT id FROM projects WHERE instr(config_json,media_release.object_key)>0
  UNION SELECT project_id FROM project_state WHERE instr(published_config_json,media_release.object_key)>0
  UNION SELECT project_id FROM collect_entries WHERE instr(data_json,media_release.object_key)>0
)`;

export function scheduleMediaRelease(env,timestamp){
  return env.DB.prepare(`UPDATE media_release SET unreferenced_at=
    CASE WHEN (${references})>0 THEN NULL ELSE COALESCE(unreferenced_at,?) END`)
    .bind(timestamp.toISOString()).run();
}

export async function collectReleasedMedia(env,timestamp){
  await scheduleMediaRelease(env,timestamp);
  const cutoff=new Date(timestamp.getTime()-7*86400000).toISOString();
  const {results}=await env.DB.prepare(
    'SELECT object_key FROM media_release WHERE unreferenced_at<=?'
  ).bind(cutoff).all();
  for(const {object_key:key} of results){
    await env.SITES.delete(key);
    await env.DB.prepare('DELETE FROM media_release WHERE object_key=?').bind(key).run();
  }
}
