import {generateBrowserThumbnailVariants} from '../shared/image-thumbnail.js';
import {convertImageToWebp} from '../shared/image-webp.js';

async function optimizeUploadBlob(blob){
  try{
    return await convertImageToWebp(blob,{quality:.86,maxEdge:2400});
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
        toast('图片上传失败，原图未更改，请稍后重试');
        throw err;
      }
    }
    return blobToDataUrl(blob);
  };
}
