import { json } from '../core/http.js';
import { now } from '../core/ids.js';
import { sniffImageType } from '../media/upload.js';
import { mediaObjectUpsertStatement } from '../media/model.js';

// Public forms (circle collection and sign-up) share the existing public
// submission media bucket. `collect` is the schema's only public-form kind;
// the uploads/<folder>/ prefix records which form the file came from.
export async function savePublicFormImage(req,env,{projectId,folder}){
  const form=await req.formData(),file=[...form.values()].find(value=>value instanceof File);
  if(!file)return {error:json({ok:false,error:'没有收到图片文件'},400)};
  if(file.size>5*1024*1024)return {error:json({ok:false,error:'图片不能超过 5MB'},413)};
  const bytes=await file.arrayBuffer(),image=sniffImageType(bytes);
  if(!image)return {error:json({ok:false,error:'文件内容不是有效的 WebP 图片'},415)};
  if(image.mime!=='image/webp')return {error:json({ok:false,error:'图片需要先转换为 WebP，请刷新页面后重试'},415)};
  const key='uploads/'+folder+'/'+projectId+'/'+crypto.randomUUID()+'.'+image.ext;
  await env.SITES.put(key,bytes,{httpMetadata:{contentType:image.mime},customMetadata:{project:projectId,source:folder}});
  await mediaObjectUpsertStatement(env,{objectKey:key,kind:'collect',projectId,bytes:bytes.byteLength,mime:image.mime,at:now()}).run();
  return {ok:true,key,url:'/media/'+key};
}
