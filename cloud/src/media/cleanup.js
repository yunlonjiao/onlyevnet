import { backfillPageMedia } from '../sites/page-media.js';
import { indexPendingMedia } from './documents.js';

// An edit invalidates the previous index immediately. Only pending rows
// require text matching while the next batch is being indexed.
function documentReferences(key,project=null){
  const scope=project?' AND d.project_id='+project:'';
  return `SELECT 1 FROM document_media m JOIN media_documents d USING(kind,source_id)
    WHERE m.object_key=${key} AND d.pending=0${scope}
    UNION ALL SELECT 1 FROM pending_media d
    WHERE (instr(d.payload,${key})>0 OR instr(d.payload,char(92)||char(47))>0 OR instr(d.payload,char(92)||'u')>0)${scope}`;
}
const references = `SELECT EXISTS(
  SELECT 1 FROM page_media WHERE object_key=media_release.object_key
  UNION ALL SELECT 1 FROM project_media WHERE object_key=media_release.object_key
  UNION ALL ${documentReferences('media_release.object_key')}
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
    AND NOT EXISTS(${documentReferences('project_media.object_key','project_media.project_id')})`;
  await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO media_release(object_key) SELECT object_key FROM project_media WHERE '+stale).bind(cutoff),
    env.DB.prepare('DELETE FROM project_media WHERE '+stale).bind(cutoff)
  ]);
}

export async function collectReleasedMedia(env,timestamp){
  await indexPendingMedia(env);
  if (!await backfillPageMedia(env)) return;
  await releaseOrphanCollectUploads(env,timestamp);
  await scheduleMediaRelease(env,timestamp);
  const cutoff=new Date(timestamp.getTime()-7*86400000).toISOString();
  const claim='release:'+crypto.randomUUID();
  // Claim and re-check references in the same statement. A draft save clears
  // deleting_at through the trigger, so a claimed row can be taken back.
  const {results=[]}=await env.DB.prepare(`UPDATE media_release SET deleting_at=?
    WHERE unreferenced_at IS NOT NULL AND unreferenced_at<=? AND (${references})=0
    RETURNING object_key`).bind(claim,cutoff).all();
  await deleteClaimedMedia(env,claim,results);
}

// Only registered assets are deletion candidates. A URL pasted into a draft
// does not grant ownership of the underlying object.
export async function deleteAccountWithMedia(env,userId){
  const claim='account:'+crypto.randomUUID();
  const [,,,candidates]=await env.DB.batch([
    env.DB.prepare(`INSERT INTO media_release(object_key,deleting_at)
      SELECT m.object_key,? FROM project_media m JOIN projects p ON p.id=m.project_id
      WHERE p.user_id=? GROUP BY m.object_key
      ON CONFLICT(object_key) DO UPDATE SET deleting_at=excluded.deleting_at
      WHERE media_release.deleting_at IS NULL`).bind(claim,userId),
    env.DB.prepare('DELETE FROM users WHERE id=?').bind(userId),
    env.DB.prepare(`UPDATE media_release SET deleting_at=NULL,unreferenced_at=NULL
      WHERE deleting_at=? AND ((${references})>0 OR EXISTS(
        SELECT 1 FROM retained_pages p WHERE NOT EXISTS(
          SELECT 1 FROM indexed_pages i WHERE i.page_key=p.page_key)))`).bind(claim),
    env.DB.prepare(`UPDATE media_release SET unreferenced_at=?
      WHERE deleting_at=? RETURNING object_key`).bind(new Date().toISOString(),claim)
  ]);
  await deleteClaimedMedia(env,claim,candidates.results||[]);
}

async function deleteClaimedMedia(env,claim,results){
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
      const still=await env.DB.prepare(`DELETE FROM media_release WHERE object_key=? AND deleting_at=? AND (${references})=0 RETURNING object_key`)
        .bind(key,claim).first();
      if(!still&&held){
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
      // A failed restore can leave the recycle copy as the only surviving file.
      if(held)console.warn('[media] check recovery copy',held);
      console.warn('[media] release failed',key,error);
    }
  }
}
