// Read-only shadow reconciliation. This script never deletes rows/objects and
// never talks to Cloudflare. It compares the old protection set with the new
// media_objects/media_object_references shadow data so operators can review
// gaps before any backfill or cleanup-authority switch.
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {collectMediaOccurrences} from '../src/media/keys.js';

async function rows(db,sql,...params){const result=await db.prepare(sql).bind(...params).all();return result?.results||result||[]}

export async function auditMediaV1(env){
  const db=env.DB;
  const legacy=await rows(db,`SELECT object_key FROM project_media
    UNION SELECT object_key FROM page_media
    UNION SELECT object_key FROM document_media`);
  const legacyProtected=new Set(legacy.map(row=>row.object_key));
  for(const row of await rows(db,'SELECT payload FROM pending_media WHERE payload IS NOT NULL')){
    for(const match of collectMediaOccurrences(String(row.payload)))legacyProtected.add(match.key);
  }
  const objects=(await rows(db,'SELECT object_key,kind,storage_state FROM media_objects ORDER BY object_key'));
  const registered=new Set(objects.map(row=>row.object_key));
  const refs=await rows(db,'SELECT scope,object_key FROM media_object_references');
  const newReferenced=new Set(refs.map(row=>row.object_key));
  const scopeCounts={};for(const row of refs)scopeCounts[row.scope]=(scopeCounts[row.scope]||0)+1;
  const kindCounts={};for(const row of objects)kindCounts[row.kind]=(kindCounts[row.kind]||0)+1;
  const registeredUnreferenced=[...registered].filter(key=>!newReferenced.has(key));
  const legacyOnlyProtected=[...legacyProtected].filter(key=>!newReferenced.has(key));
  const newOnlyReferenced=[...newReferenced].filter(key=>!legacyProtected.has(key));
  const legacyUnregistered=[...legacyProtected].filter(key=>!registered.has(key));
  const missingObjects=objects.filter(row=>row.storage_state==='missing').map(row=>row.object_key);
  const releaseQueue=await rows(db,'SELECT object_key,unreferenced_at,deleting_at FROM media_release ORDER BY object_key');
  return {
    readOnly:true,note:'shadow reconciliation only; legacy cleanup remains the sole deletion authority',
    counts:{objects:objects.length,references:refs.length,legacyProtected:legacyProtected.size,newReferenced:newReferenced.size,releaseQueue:releaseQueue.length},
    kindCounts,scopeCounts,
    gaps:{
      legacyProtectedButUnregistered:legacyUnregistered,
      legacyProtectedButNotNewReferenced:legacyOnlyProtected,
      newReferencedButNotLegacyProtected:newOnlyReferenced,
      registeredButNewUnreferenced:registeredUnreferenced,
      storageStateMissing:missingObjects
    },
    releaseQueue
  };
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
  const fileArg=process.argv.indexOf('--sqlite');
  const file=fileArg>=0?process.argv[fileArg+1]:'';
  if(!file){console.error('usage: media-v1-audit.mjs --sqlite <exported-readonly.sqlite>');process.exitCode=1;}
  else{
    const db=new DatabaseSync(path.resolve(file),{readOnly:true});
    try{console.log(JSON.stringify(await auditMediaV1({DB:db}),null,2));}
    finally{db.close()}
  }
}
