// Official helper (Round69, additive): derive field-level asset references
// from project/public state. Does not delete stale references automatically.
import {putAssetReference} from './assets.js';
import {mediaKeysFromValue} from './keys.js';

async function assetIdsByMediaKey(env,projectId){
  const assets=(await env.DB.prepare('SELECT id,original_key FROM assets WHERE project_id=?').bind(projectId).all()).results||[],variants=(await env.DB.prepare('SELECT v.object_key,v.asset_id FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE a.project_id=?').bind(projectId).all()).results||[],byKey=new Map(assets.map(asset=>[asset.original_key,asset.id]));
  for(const variant of variants)byKey.set(variant.object_key,variant.asset_id);
  return byKey;
}

export function collectMediaFieldPaths(value,path='',out=[]){
  if(typeof value==='string'){for(const key of mediaKeysFromValue(value))out.push({path:path||'$',key});return out}
  if(Array.isArray(value)){value.forEach((item,index)=>collectMediaFieldPaths(item,path?path+'.'+index:String(index),out));return out}
  if(value&&typeof value==='object'){for(const [key,item] of Object.entries(value))collectMediaFieldPaths(item,path?path+'.'+key:key,out);return out}
  return out;
}

export async function linkStateAssetReferences(env,{projectId,scope,scopeId,state,createdAt}){
  const found=collectMediaFieldPaths(state),byKey=await assetIdsByMediaKey(env,projectId);
  const linked=[],unresolved=[];
  for(const {path,key} of found){
    const assetId=byKey.get(key);
    if(!assetId){unresolved.push({path,key});continue}
    const reference=await putAssetReference(env,{projectId,scope,scopeId,ownerType:'field',ownerId:path,field:'media',assetId,createdAt});
    linked.push(reference);
  }
  return{linked,unresolved,total:found.length};
}

// Refresh one scope atomically: stale field references in that exact scope are
// removed, while assets and other scopes (draft/published/history) are never
// deleted. Missing/unregistered media are omitted and reported as unresolved.
export async function replaceStateAssetReferences(env,{projectId,scope,scopeId,state,createdAt}){
  const found=collectMediaFieldPaths(state),byKey=await assetIdsByMediaKey(env,projectId);
  const linked=[],unresolved=[],existing=(await env.DB.prepare('SELECT owner_type,owner_id,field,asset_id FROM asset_references WHERE project_id=? AND scope=? AND scope_id=?').bind(projectId,scope,scopeId).all()).results||[],desired=new Map();
  for(const {path,key} of found){
    const assetId=byKey.get(key);if(!assetId){unresolved.push({path,key});continue}
    desired.set('field\u0000'+path+'\u0000media',{path,assetId});
    linked.push({projectId,scope,scopeId,ownerType:'field',ownerId:path,field:'media',assetId,createdAt});
  }
  const statements=[],current=new Map(existing.map(row=>[row.owner_type+'\u0000'+row.owner_id+'\u0000'+row.field,row]));
  for(const [identity,row] of current){if(!desired.has(identity))statements.push(env.DB.prepare('DELETE FROM asset_references WHERE project_id=? AND scope=? AND scope_id=? AND owner_type=? AND owner_id=? AND field=?').bind(projectId,scope,scopeId,row.owner_type,row.owner_id,row.field))}
  let unchanged=0;
  for(const [identity,{path,assetId}] of desired){const row=current.get(identity);if(row&&row.asset_id===assetId){unchanged++;continue}statements.push(env.DB.prepare('INSERT INTO asset_references(project_id,scope,scope_id,owner_type,owner_id,field,asset_id,created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(project_id,scope,scope_id,owner_type,owner_id,field) DO UPDATE SET asset_id=excluded.asset_id,created_at=excluded.created_at').bind(projectId,scope,scopeId,'field',path,'media',assetId,createdAt))}
  if(statements.length)await env.DB.batch(statements);
  return{linked,unresolved,total:found.length,unchanged,changed:statements.length,removed:existing.filter(row=>!desired.has(row.owner_type+'\u0000'+row.owner_id+'\u0000'+row.field)).length};
}
