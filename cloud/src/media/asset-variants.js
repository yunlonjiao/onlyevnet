// Round75 official variant intake (gated by ASSET_REGISTRY). The client uploads
// an already-generated WebP; this module validates/stores metadata and bytes.
// Exactly one official card width is accepted for now: 480.
import {json} from '../core/http.js';
import {now} from '../core/ids.js';
import {requireUser} from '../auth/session.js';
import {projectFor} from '../projects/access.js';
import {getAsset,imageDigest,putAssetVariant} from './assets.js';
import {mediaObjectUpsertStatement} from './model.js';
export const OFFICIAL_CARD_VARIANT_WIDTH=480;
const MAX_VARIANT_BYTES=4*1024*1024;
export async function uploadAssetVariant(req,env,projectId,assetId){
  if(env.ASSET_REGISTRY!=='1')return json({ok:false,error:'资源变体功能尚未启用'},409);
  const user=await requireUser(req,env),project=await projectFor(req,env,user);
  if(!project||project.id!==projectId)return json({ok:false,error:'活动项目不存在或无权限'},404);
  const asset=await getAsset(env,project.id,assetId);if(!asset)return json({ok:false,error:'图片资源不存在'},404);
  const form=await req.formData(),file=[...form.values()].find(value=>value instanceof File),width=Number(form.get('width'));
  if(!file)return json({ok:false,error:'没有收到变体图片文件'},400);
  if(file.size>MAX_VARIANT_BYTES)return json({ok:false,error:'缩略图文件过大'},413);
  if(file.type!=='image/webp')return json({ok:false,error:'缩略图必须是 WebP'},415);
  if(width!==OFFICIAL_CARD_VARIANT_WIDTH)return json({ok:false,error:'当前仅支持480px卡片缩略图'},400);
  const bytes=await file.arrayBuffer(),digest=await imageDigest(new Uint8Array(bytes)),variantVersion='h'+digest.slice(0,16),key=`variants/${project.id}/${asset.id}/${variantVersion}/w${width}.webp`,at=now();
  await env.SITES.put(key,bytes,{httpMetadata:{contentType:'image/webp'},customMetadata:{owner:user.id,project:project.id,assetId:asset.id,width:String(width)}});
  const variant=await putAssetVariant(env,project.id,asset.id,{width,format:'webp',variantVersion,objectKey:key,bytes:bytes.byteLength,status:'ready',updatedAt:at});
  await mediaObjectUpsertStatement(env,{objectKey:key,kind:'variant',contentHash:digest,bytes:bytes.byteLength,mime:'image/webp',at}).run();
  return json({ok:true,url:`/media/${key}`,assetId:asset.id,width:variant.width,format:variant.format,status:variant.status,bytes:variant.bytes},201);
}
