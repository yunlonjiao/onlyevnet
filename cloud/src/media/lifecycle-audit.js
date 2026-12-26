// Round86 read-only compatibility check. Compares legacy media indexes with the
// Asset registry. It never writes, releases, deletes or changes retention.
export async function auditProjectAssetConsistency(env,projectId){
  const legacy=(await env.DB.prepare('SELECT object_key FROM project_media WHERE project_id=?').bind(projectId).all()).results||[];
  const assets=(await env.DB.prepare('SELECT id,original_key,status FROM assets WHERE project_id=?').bind(projectId).all()).results||[];
  const variants=(await env.DB.prepare('SELECT v.asset_id,v.object_key,v.width,v.status FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE a.project_id=?').bind(projectId).all()).results||[];
  const references=(await env.DB.prepare('SELECT asset_id,scope,scope_id,owner_id FROM asset_references WHERE project_id=?').bind(projectId).all()).results||[];
  const mismatched=await env.DB.prepare('SELECT COUNT(*) AS n FROM asset_references r LEFT JOIN assets a ON a.id=r.asset_id WHERE r.project_id=? AND (a.id IS NULL OR a.project_id<>r.project_id)').bind(projectId).first();
  const legacyKeys=new Set(legacy.map(row=>row.object_key)),originalKeys=new Set(assets.map(row=>row.original_key)),variantKeys=new Set(variants.map(row=>row.object_key)),referencedIds=new Set(references.map(row=>row.asset_id));
  const legacyKeysNotRegistered=[...legacyKeys].filter(key=>!originalKeys.has(key)&&!variantKeys.has(key)).sort();
  const registeredKeysMissingLegacyIndex=[...originalKeys,...variantKeys].filter(key=>!legacyKeys.has(key)).sort();
  const variantKeysMissingLegacyIndex=[...variantKeys].filter(key=>!legacyKeys.has(key)).sort();
  const assetsWithoutReferences=assets.filter(asset=>!referencedIds.has(asset.id)).map(asset=>({assetId:asset.id,status:asset.status})).sort((a,b)=>String(a.assetId).localeCompare(String(b.assetId)));
  const findings={legacyKeysNotRegistered,registeredKeysMissingLegacyIndex,variantKeysMissingLegacyIndex,assetsWithoutReferences,referenceProjectMismatches:Number(mismatched?.n||0)};
  return{readOnly:true,automaticAction:false,projectId,counts:{legacyKeys:legacyKeys.size,assets:assets.length,variants:variants.length,references:references.length},consistent:Object.values(findings).every(value=>Array.isArray(value)?value.length===0:value===0),findings};
}
