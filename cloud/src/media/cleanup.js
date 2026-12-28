// Unified media cleanup authority. Only media_object_references protect objects.
// media_release remains the delay/claim/recovery queue; media_objects.storage_state
// records the physical result. No legacy page/project/document reference table
// participates in deletion.
const references='EXISTS (SELECT 1 FROM media_object_references r WHERE r.object_key=media_release.object_key)';

export async function scheduleMediaRelease(env,timestamp){
  const at=timestamp.toISOString();
  await env.DB.batch([
    // Old-line rows that have no new-model object are irrelevant.
    env.DB.prepare('DELETE FROM media_release WHERE object_key NOT IN (SELECT object_key FROM media_objects)'),
    // Any current reference cancels a lease/claim immediately.
    env.DB.prepare(`UPDATE media_release SET unreferenced_at=NULL,deleting_at=NULL WHERE ${references}`),
    // Rows inserted by a removed-bookkeeping path may have no timestamp yet.
    env.DB.prepare(`UPDATE media_release SET unreferenced_at=?
      WHERE unreferenced_at IS NULL AND deleting_at IS NULL AND NOT ${references}
        AND object_key IN (SELECT object_key FROM media_objects WHERE storage_state='present')`).bind(at),
    // First observation of unreferenced physical object starts its grace clock.
    env.DB.prepare(`INSERT OR IGNORE INTO media_release(object_key,unreferenced_at)
      SELECT o.object_key,? FROM media_objects o
      WHERE o.storage_state='present'
        AND NOT EXISTS(SELECT 1 FROM media_object_references r WHERE r.object_key=o.object_key)`).bind(at)
  ]);
}

async function deleteClaimedMedia(env,claim,results){
  for(const {object_key:key} of results){
    let held=null;
    try{
      const current=await env.DB.prepare(`SELECT 1 AS ok FROM media_release
        WHERE object_key=? AND deleting_at=? AND unreferenced_at IS NOT NULL AND NOT ${references}`).bind(key,claim).first();
      if(!current)continue;
      const object=await env.SITES.get(key);
      if(object){
        held='recycle/'+claim+'/'+key;
        await env.SITES.put(held,await object.arrayBuffer(),{httpMetadata:object.httpMetadata||{},customMetadata:object.customMetadata||{}});
        await env.SITES.delete(key);
      }
      const still=await env.DB.prepare(`DELETE FROM media_release WHERE object_key=? AND deleting_at=? AND NOT ${references} RETURNING object_key`)
        .bind(key,claim).first();
      if(still){
        await env.DB.prepare("UPDATE media_objects SET storage_state='missing',updated_at=? WHERE object_key=?")
          .bind(new Date().toISOString(),key).run();
      }else if(held){
        // Re-referenced while deleting: restore the physical object and lease.
        const copy=await env.SITES.get(held);
        if(copy)await env.SITES.put(key,await copy.arrayBuffer(),{httpMetadata:copy.httpMetadata||{},customMetadata:copy.customMetadata||{}});
        await env.DB.prepare("UPDATE media_objects SET storage_state='present',updated_at=? WHERE object_key=?")
          .bind(new Date().toISOString(),key).run();
      }
      if(held)await env.SITES.delete(held);
      held=null;
    }catch(error){
      if(held)console.warn('[media] check recovery copy',held);
      console.warn('[media] release failed',key,error);
    }
  }
}

export async function collectReleasedMedia(env,timestamp){
  await scheduleMediaRelease(env,timestamp);
  const cutoff=new Date(timestamp.getTime()-7*86400000).toISOString();
  const claim='release:'+crypto.randomUUID();
  const {results=[]}=await env.DB.prepare(`UPDATE media_release SET deleting_at=?
    WHERE unreferenced_at IS NOT NULL AND unreferenced_at<=? AND deleting_at IS NULL
      AND ${references}=0
      AND object_key IN (SELECT object_key FROM media_objects WHERE storage_state='present')
    RETURNING object_key`).bind(claim,cutoff).all();
  await deleteClaimedMedia(env,claim,results);
}

// Account deletion cascades projects/references in D1. The following sweep
// starts the normal 7-day lease for objects that became unreferenced; this no
// longer performs an immediate R2 delete.
export async function deleteAccountWithMedia(env,userId){
  await env.DB.prepare('DELETE FROM users WHERE id=?').bind(userId).run();
  await scheduleMediaRelease(env,new Date());
}
