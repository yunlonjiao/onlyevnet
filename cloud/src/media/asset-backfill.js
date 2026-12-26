// Read-only planning helper for migrating legacy project_media rows into the
// additive assets registry. It never writes/deletes R2 or D1 objects.
import {imageDigest} from './assets.js';

export async function planLegacyAssetBackfill(env,projectId,{createdAt=new Date().toISOString()}={}){
  const media=(await env.DB.prepare('SELECT object_key FROM project_media WHERE project_id=? ORDER BY object_key').bind(projectId).all()).results||[];
  const assets=(await env.DB.prepare('SELECT id,original_key,content_hash FROM assets WHERE project_id=?').bind(projectId).all()).results||[];
  const byKey=new Map(assets.map(asset=>[asset.original_key,asset])),byHash=new Map(assets.map(asset=>[asset.content_hash,asset])),plan=[],missing=[],duplicates=[];
  for(const row of media){
    const key=row.object_key;
    if(byKey.has(key)){plan.push({action:'registered',objectKey:key,assetId:byKey.get(key).id});continue}
    const object=await env.SITES.get(key);
    if(!object){missing.push(key);plan.push({action:'missing-object',objectKey:key});continue}
    const bytes=new Uint8Array(await object.arrayBuffer()),hash=await imageDigest(bytes),existing=byHash.get(hash);
    if(existing){duplicates.push({objectKey:key,existingAssetId:existing.id,contentHash:hash});plan.push({action:'duplicate-content',objectKey:key,existingAssetId:existing.id,contentHash:hash});continue}
    const suggestion={id:'asset-'+hash.slice(0,24),projectId,contentHash:hash,originalKey:key,bytes:bytes.length,mimeType:object.httpMetadata?.contentType||'application/octet-stream',createdAt};
    plan.push({action:'register',objectKey:key,asset:suggestion});byKey.set(key,suggestion);byHash.set(hash,{id:suggestion.id,original_key:key,content_hash:hash});
  }
  return{projectId,dryRun:true,writesPerformed:false,legacyObjects:media.length,registered:plan.filter(item=>item.action==='registered').length,toRegister:plan.filter(item=>item.action==='register').length,duplicates,missing,plan};
}
