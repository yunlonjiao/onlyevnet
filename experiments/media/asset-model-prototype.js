// Round66M/N/O design prototype (NOT wired to D1/R2/upload/cleanup).
// It models the minimum asset/reference relationships needed to validate
// retention rules before any automatic deletion policy is considered.
export const ASSET_STATUSES=Object.freeze(['pending','processing','ready','partial','failed']);
export const VARIANT_STATUSES=Object.freeze(['pending','processing','ready','failed']);

export function createAssetRegistryPrototype(){
  const projects=new Map(),assets=new Map(),variants=new Map(),draftRefs=new Map(),versionRefs=new Map(),versions=new Map(),published=new Map();
  let sequence=0;
  const refKey=(projectId,ownerType,ownerId,field)=>projectId+':'+ownerType+':'+ownerId+':'+field;
  const scopeKey=(projectId,scopeId)=>projectId+':'+scopeId;
  function project(projectId){if(!projects.has(projectId))projects.set(projectId,{id:projectId,status:'active'});return projects.get(projectId)}
  function registerOrReuseAsset({projectId,contentHash,originalKey,bytes,mimeType,width,height,createdAt='2026-12-26T00:00:00Z'}){
    project(projectId);
    const existing=[...assets.values()].find(asset=>asset.projectId===projectId&&asset.contentHash===contentHash);
    if(existing)return{asset:existing,reused:true};
    const asset={assetId:'asset-'+(++sequence),projectId,contentHash,original:{objectKey:originalKey,bytes,mimeType,width,height},variants:[],status:'ready',variantVersion:'v1',createdAt};
    assets.set(asset.assetId,asset);return{asset,reused:false};
  }
  function addVariant(assetId,{width,format='webp',variantVersion='v1',objectKey,bytes,status='ready'}){
    const asset=assets.get(assetId);if(!asset)throw new Error('unknown asset '+assetId);
    const existing=asset.variants.find(v=>v.width===width&&v.format===format&&v.variantVersion===variantVersion);
    if(existing)return existing;
    const variant={assetId,width,format,variantVersion,objectKey,bytes,status};variants.set(assetId+':'+width+':'+format+':'+variantVersion,variant);asset.variants.push(variant);
    if(status==='failed')asset.status='partial';else if(asset.status==='partial'&&asset.variants.every(v=>v.status==='ready'))asset.status='ready';
    return variant;
  }
  function refs(scope,projectId,scopeId){const map=scope==='draft'?draftRefs:versionRefs,key=scopeKey(projectId,scopeId);if(!map.has(key))map.set(key,new Map());return map.get(key)}
  function addReference(scope,projectId,scopeId,{ownerType,ownerId,field,assetId}){
    if(!assets.has(assetId))throw new Error('unknown asset '+assetId);if(assets.get(assetId).projectId!==projectId)throw new Error('cross-project reference rejected');
    const reference={id:refKey(projectId,ownerType,ownerId,field),projectId,scope,scopeId,ownerType,ownerId,field,assetId};refs(scope,projectId,scopeId).set(reference.id,reference);return reference;
  }
  function removeReference(scope,projectId,scopeId,referenceId){return refs(scope,projectId,scopeId).delete(referenceId)}
  function publish(projectId,versionId,references){
    project(projectId);versions.set(projectId+':'+versionId,{projectId,versionId,references:references.map(r=>({...r}))});
    const map=refs('version',projectId,versionId);map.clear();for(const reference of references){if(!assets.has(reference.assetId)||assets.get(reference.assetId).projectId!==projectId)throw new Error('invalid published reference');map.set(refKey(projectId,reference.ownerType,reference.ownerId,reference.field),{...reference,projectId,scope:'version',scopeId:versionId})}
    published.set(projectId,versionId);
  }
  function restoreVersion(projectId,versionId){
    const source=refs('version',projectId,versionId),draft=refs('draft',projectId,'current');if(![...source.values()].length)throw new Error('version not found');
    draft.clear();for(const reference of source.values())draft.set(reference.id,{...reference,scope:'draft',scopeId:'current'});return [...draft.values()].map(r=>r.assetId);
  }
  function unpublish(projectId){published.delete(projectId)}
  function trashProject(projectId){project(projectId).status='trash'}
  function restoreProject(projectId){project(projectId).status='active'}
  function purgeProject(projectId){
    projects.delete(projectId);draftRefs.delete(scopeKey(projectId,'current'));published.delete(projectId);
    for(const key of [...versions.keys()])if(versions.get(key).projectId===projectId){versions.delete(key);versionRefs.delete(scopeKey(projectId,key.split(':')[1]))}
    for(const [assetId,asset] of [...assets])if(asset.projectId===projectId){assets.delete(assetId);for(const variant of asset.variants)variants.delete(assetId+':'+variant.width+':'+variant.format+':'+variant.variantVersion)}
  }
  function allReferences(){return [...draftRefs.values(),...versionRefs.values()].flatMap(map=>[...map.values()])}
  function retainedAssetIds(){return new Set(allReferences().filter(ref=>projects.has(ref.projectId)).map(ref=>ref.assetId))}
  function deleteUnreferenced(){const retained=retainedAssetIds(),deleted=[];for(const assetId of [...assets.keys()])if(!retained.has(assetId)){const asset=assets.get(assetId);assets.delete(assetId);for(const variant of asset.variants)variants.delete(assetId+':'+variant.width+':'+variant.format+':'+variant.variantVersion);deleted.push(assetId)}return deleted}
  function resolveProductImage(assetId,variantWidth=400){const asset=assets.get(assetId);if(!asset)return null;const variant=asset.variants.find(v=>v.width===variantWidth&&v.status==='ready');return{src:variant?.objectKey||asset.original.objectKey,source:variant?'variant':'original',fallbackOriginal:variant?asset.original.objectKey:null}}
  return{projects,assets,variants,registerOrReuseAsset,addVariant,addReference,removeReference,publish,restoreVersion,unpublish,trashProject,restoreProject,purgeProject,retainedAssetIds,deleteUnreferenced,resolveProductImage,allReferences,draftRefs,versionRefs,published,versions};
}
