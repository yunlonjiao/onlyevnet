// Official helper (Round69, additive): derive field-level asset references
// from project/public state. Does not delete stale references automatically.
import {putAssetReference} from './assets.js';

export function collectMediaFieldPaths(value,path='',out=[]){
  if(typeof value==='string'){for(const match of value.matchAll(/\/?media\/(uploads\/[a-zA-Z0-9_\/-]+\.[a-zA-Z0-9]+)/g))out.push({path:path||'$',key:match[1]});return out}
  if(Array.isArray(value)){value.forEach((item,index)=>collectMediaFieldPaths(item,path?path+'.'+index:String(index),out));return out}
  if(value&&typeof value==='object'){for(const [key,item] of Object.entries(value))collectMediaFieldPaths(item,path?path+'.'+key:key,out);return out}
  return out;
}

export async function linkStateAssetReferences(env,{projectId,scope,scopeId,state,createdAt}){
  const found=collectMediaFieldPaths(state),assets=(await env.DB.prepare('SELECT id,original_key FROM assets WHERE project_id=?').bind(projectId).all()).results||[],byKey=new Map(assets.map(asset=>[asset.original_key,asset.id]));
  const linked=[],unresolved=[];
  for(const {path,key} of found){
    const assetId=byKey.get(key);
    if(!assetId){unresolved.push({path,key});continue}
    const reference=await putAssetReference(env,{projectId,scope,scopeId,ownerType:'field',ownerId:path,field:'media',assetId,createdAt});
    linked.push(reference);
  }
  return{linked,unresolved,total:found.length};
}
