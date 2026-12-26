// Round66K prototype only; never imported by upload/runtime yet. Generates
// width-constrained WebP derivatives in the browser without touching original.
// GIF/WebP animation is intentionally out of scope: a bitmap is one frame.
export async function generateBrowserThumbnailVariants(blob,{widths=[400,480],quality=0.82,type='image/webp'}={}){
  let bitmap;
  try{bitmap=await createImageBitmap(blob,{imageOrientation:'from-image'})}catch{bitmap=await createImageBitmap(blob)}
  const out=[],originalWidth=bitmap.width,originalHeight=bitmap.height;
  try{
    for(const maxWidth of widths){
      const scale=Math.min(1,maxWidth/bitmap.width),width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
      const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(width,height):Object.assign(document.createElement('canvas'),{width,height});
      const context=canvas.getContext('2d',{alpha:true});if(!context)throw new Error('2d canvas context unavailable');
      context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.clearRect(0,0,width,height);context.drawImage(bitmap,0,0,width,height);
      const encode=/** @type {any} */ (canvas);
      const result=await new Promise((resolve,reject)=>{try{if(typeof encode.convertToBlob==='function')encode.convertToBlob({type,quality}).then(resolve,reject);else encode.toBlob(result=>result?resolve(result):reject(new Error('canvas encode failed')),type,quality)}catch(error){reject(error)}});
      out.push({width,height,blob:result,bytes:result.size,type:result.type});
    }
  }finally{bitmap.close?.()}
  return{originalWidth,originalHeight,variants:out};
}
