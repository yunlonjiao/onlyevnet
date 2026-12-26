import {canvasToBlob} from './studio-canvas-download.js';
import {generateBrowserThumbnailVariants} from '../shared/image-thumbnail.js';

async function optimizeUploadBlob(blob){
  if(!(blob instanceof Blob)||blob.size<=600*1024)return blob;
  try{
    const bitmap=await createImageBitmap(blob);
    const long=Math.max(bitmap.width,bitmap.height);
    const max=2400;
    if(!long||long<=max){bitmap.close?.();return blob}
    const scale=max/long,w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0,w,h);
    bitmap.close?.();
    const out=await canvasToBlob(canvas,'image/webp',.86);
    return out.size<blob.size?out:blob;
  }catch(err){console.warn('[OnlyEvent image optimize]',err);return blob}
}

export function createCroppedImageStore({
  cloudAvailable, getTemplateId, getProjectId, getEventName,
  ensureCloudProjectFor, uploadCloudImageAsset, uploadCloudImage=null, uploadCloudAssetVariant, toast, blobToDataUrl
}) {
  return async function storeCroppedImage(blob,{variant=false}={}) {
    blob=await optimizeUploadBlob(blob);
    if (cloudAvailable()) {
      try {
        const cloudProjectId = await ensureCloudProjectFor({
          templateId: getTemplateId(),
          projectId: getProjectId(),
          name: getEventName()
        });
        const uploaded=uploadCloudImageAsset?await uploadCloudImageAsset({blob, projectId: cloudProjectId}):{url:await uploadCloudImage({blob, projectId:cloudProjectId}),assetId:''};
        let imageThumb='';
        if(variant&&uploaded.assetId){
          try{
            const generated=await generateBrowserThumbnailVariants(blob,{widths:[480],quality:.82,type:'image/webp'}),card=generated.variants[0];
            const result=await uploadCloudAssetVariant({blob:card.blob,projectId:cloudProjectId,assetId:uploaded.assetId,width:480});imageThumb=result.url;
          }catch(error){console.warn('[OnlyEvent card thumbnail]',error);toast('缩略图生成失败，将使用原图');}
        }
        return variant?{url:uploaded.url,imageThumb}:uploaded.url;
      } catch (err) {
        console.warn('[OnlyEvent image upload]', err);
        toast('云端上传失败，图片已保存在本机');
      }
    }
    return blobToDataUrl(blob);
  };
}
