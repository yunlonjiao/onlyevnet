// Count distinct projects, including copies that only contain a URL.
const references = `SELECT COUNT(*) FROM (
  SELECT project_id FROM project_media WHERE object_key=media_release.object_key
  UNION SELECT id FROM projects WHERE instr(config_json,media_release.object_key)>0
  UNION SELECT project_id FROM project_state WHERE instr(published_config_json,media_release.object_key)>0
  UNION SELECT project_id FROM collect_entries WHERE instr(data_json,media_release.object_key)>0
)`;

export function scheduleMediaRelease(env,timestamp){
  return env.DB.prepare(`UPDATE media_release SET deleting_at=NULL, unreferenced_at=
    CASE WHEN (${references})>0 THEN NULL ELSE COALESCE(unreferenced_at,?) END`)
    .bind(timestamp.toISOString()).run();
}

// Collect-form uploads are registered before the submission exists. If the
// visitor abandons the form, release the registration after the same 7-day
// grace used for other media. Keys still present in any draft, published
// config or collect entry are never touched.
export async function releaseOrphanCollectUploads(env,timestamp){
  const cutoff=new Date(timestamp.getTime()-7*86400000).toISOString();
  const stale=`created_at<=?
    AND object_key LIKE 'uploads/collect/%'
    AND NOT EXISTS(SELECT 1 FROM collect_entries ce WHERE ce.project_id=project_media.project_id AND instr(ce.data_json,project_media.object_key)>0)
    AND NOT EXISTS(SELECT 1 FROM projects p WHERE p.id=project_media.project_id AND instr(p.config_json,project_media.object_key)>0)
    AND NOT EXISTS(SELECT 1 FROM project_state ps WHERE ps.project_id=project_media.project_id AND instr(COALESCE(ps.published_config_json,''),project_media.object_key)>0)`;
  const {results=[]}=await env.DB.prepare('SELECT project_id,object_key FROM project_media WHERE '+stale).bind(cutoff).all();
  for(const {project_id,object_key} of results){
    await env.DB.prepare('INSERT OR IGNORE INTO media_release(object_key) VALUES(?)').bind(object_key).run();
    // If any draft, published snapshot or collect entry still names the key,
    // scheduleMediaRelease below clears the release timer again.
    await env.DB.prepare('DELETE FROM project_media WHERE project_id=? AND object_key=?').bind(project_id,object_key).run();
  }
}

export async function collectReleasedMedia(env,timestamp){
  await releaseOrphanCollectUploads(env,timestamp);
  await scheduleMediaRelease(env,timestamp);
  const cutoff=new Date(timestamp.getTime()-7*86400000).toISOString();
  const claim='release:'+timestamp.getTime();
  // Claim and re-check references in the same statement. A draft save clears
  // deleting_at through the trigger, so a claimed row can be taken back.
  const {results=[]}=await env.DB.prepare(`UPDATE media_release SET deleting_at=?
    WHERE unreferenced_at IS NOT NULL AND unreferenced_at<=? AND (${references})=0
    RETURNING object_key`).bind(claim,cutoff).all();
  for(const {object_key:key} of results){
    let held=null;
    try{
      const current=await env.DB.prepare(`SELECT 1 AS ok FROM media_release
        WHERE object_key=? AND deleting_at=? AND unreferenced_at IS NOT NULL AND (${references})=0`)
        .bind(key,claim).first();
      if(!current)continue;
      const object=await env.SITES.get(key);
      if(object){
        // Keep a temporary copy: the storage delete is outside the database
        // transaction and the object may be referenced again while it runs.
        held='recycle/'+claim+'/'+key;
        await env.SITES.put(held,await object.arrayBuffer(),{
          httpMetadata:object.httpMetadata||{},
          customMetadata:object.customMetadata||{}
        });
        await env.SITES.delete(key);
      }
      const still=await env.DB.prepare('SELECT 1 AS ok FROM media_release WHERE object_key=? AND deleting_at=?')
        .bind(key,claim).first();
      if(still){
        await env.DB.prepare('DELETE FROM media_release WHERE object_key=? AND deleting_at=?').bind(key,claim).run();
      }else if(held){
        // The draft referenced the object again during the delete: restore it.
        const copy=await env.SITES.get(held);
        if(copy)await env.SITES.put(key,await copy.arrayBuffer(),{
          httpMetadata:copy.httpMetadata||{},
          customMetadata:copy.customMetadata||{}
        });
      }
      if(held)await env.SITES.delete(held);
      held=null;
    }catch(error){
      if(held)await env.SITES.delete(held).catch(()=>{});
      console.warn('[media] release failed',key,error);
    }
  }
}
