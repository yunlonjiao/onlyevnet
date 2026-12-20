import {canvasToBlob} from './studio-canvas-download.js';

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
  ensureCloudProjectFor, uploadCloudImage, toast, blobToDataUrl
}) {
  return async function storeCroppedImage(blob) {
    blob=await optimizeUploadBlob(blob);
    if (cloudAvailable()) {
      try {
        const cloudProjectId = await ensureCloudProjectFor({
          templateId: getTemplateId(),
          projectId: getProjectId(),
          name: getEventName()
        });
        return await uploadCloudImage({blob, projectId: cloudProjectId});
      } catch (err) {
        console.warn('[OnlyEvent image upload]', err);
        toast('云端上传失败，图片已保存在本机');
      }
    }
    return blobToDataUrl(blob);
  };
}
