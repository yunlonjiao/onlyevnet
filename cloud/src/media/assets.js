// Official resource metadata repository (Round69, additive/unwired).
// Existing uploads remain authoritative until upload/cleanup integration is
// reviewed and exercised in isolated staging. No deletion logic lives here.
export async function imageDigest(bytes){const data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes),digest=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(digest)].map(byte=>byte.toString(16).padStart(2,'0')).join('')}
const assetRow=row=>row?{id:row.id,projectId:row.project_id,contentHash:row.content_hash,originalKey:row.original_key,bytes:row.bytes,mimeType:row.mime_type,width:row.width,height:row.height,status:row.status,variantVersion:row.variant_version,createdAt:row.created_at}:null;
const variantRow=row=>({assetId:row.asset_id,width:row.width,format:row.format,variantVersion:row.variant_version,objectKey:row.object_key,bytes:row.bytes,status:row.status,createdAt:row.created_at,updatedAt:row.updated_at});

export async function createOrReuseAsset(env,{id,projectId,contentHash,originalKey,bytes,mimeType,width=null,height=null,createdAt,status='ready',variantVersion='v1'}){
  await env.DB.prepare('INSERT OR IGNORE INTO assets(id,project_id,content_hash,original_key,bytes,mime_type,width,height,status,variant_version,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)').bind(id,projectId,contentHash,originalKey,bytes,mimeType,width,height,status,variantVersion,createdAt).run();
  const row=await env.DB.prepare('SELECT * FROM assets WHERE project_id=? AND content_hash=?').bind(projectId,contentHash).first();
  return assetRow(row);
}
export async function findAssetByContent(env,projectId,contentHash){return assetRow(await env.DB.prepare('SELECT * FROM assets WHERE project_id=? AND content_hash=?').bind(projectId,contentHash).first())}
export async function getAsset(env,projectId,assetId){return assetRow(await env.DB.prepare('SELECT * FROM assets WHERE project_id=? AND id=?').bind(projectId,assetId).first())}
export async function listAssetVariants(env,projectId,assetId){
  const rows=await env.DB.prepare('SELECT v.* FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE a.project_id=? AND v.asset_id=? ORDER BY v.width,v.format,v.updated_at DESC,v.variant_version DESC').bind(projectId,assetId).all();
  return (rows.results||[]).map(variantRow);
}
export async function putAssetVariant(env,projectId,assetId,{width,format='webp',variantVersion='v1',objectKey,bytes,status='pending',updatedAt}){
  const exists=await getAsset(env,projectId,assetId);if(!exists)throw new Error('asset not found in project');
  await env.DB.prepare('INSERT INTO asset_variants(asset_id,width,format,variant_version,object_key,bytes,status,created_at,updated_at) SELECT ?,?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM assets WHERE id=? AND project_id=?) ON CONFLICT(asset_id,width,format,variant_version) DO UPDATE SET object_key=excluded.object_key,bytes=excluded.bytes,status=excluded.status,updated_at=excluded.updated_at').bind(assetId,width,format,variantVersion,objectKey,bytes,status,updatedAt,updatedAt,assetId,projectId).run();
  const row=await env.DB.prepare('SELECT * FROM asset_variants WHERE asset_id=? AND width=? AND format=? AND variant_version=?').bind(assetId,width,format,variantVersion).first();
  return variantRow(row);
}
export async function putAssetReference(env,{projectId,scope,scopeId,ownerType,ownerId,field,assetId,createdAt}){
  const asset=await getAsset(env,projectId,assetId);if(!asset)throw new Error('cross-project or missing asset reference rejected');
  await env.DB.prepare('INSERT INTO asset_references(project_id,scope,scope_id,owner_type,owner_id,field,asset_id,created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(project_id,scope,scope_id,owner_type,owner_id,field) DO UPDATE SET asset_id=excluded.asset_id,created_at=excluded.created_at').bind(projectId,scope,scopeId,ownerType,ownerId,field,assetId,createdAt).run();
  return{projectId,scope,scopeId,ownerType,ownerId,field,assetId,createdAt};
}
export async function resolveAssetForUse(env,projectId,assetId,{width=null}={}){
  const asset=await getAsset(env,projectId,assetId);if(!asset)return null;
  if(width!=null){const rows=await listAssetVariants(env,projectId,assetId),variant=rows.find(v=>v.width===width&&v.status==='ready');if(variant)return{src:variant.objectKey,source:'variant',assetId,bytes:variant.bytes};}
  return{src:asset.originalKey,source:'original',assetId,bytes:asset.bytes};
}
