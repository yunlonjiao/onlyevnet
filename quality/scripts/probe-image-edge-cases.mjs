// Round66L: orientation and color-profile checks for the browser thumbnail prototype.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const dir=path.resolve('test-results/image-edge-fixtures'),files=['edge_exif_orientation6_1200x800.jpg','edge_srgb_patches_1200x800.png','edge_p3_patches_1200x800.png'].filter(file=>{try{readFileSync(path.join(dir,file));return true}catch{return false}});
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch({headless:true});
try{
  const page=await browser.newPage();await page.route('**/__edge-img/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();return route.fulfill({status:200,contentType:name.endsWith('.jpg')?'image/jpeg':'image/png',body:readFileSync(path.join(dir,name))})});
  await page.goto(origin+'/studio/render.html');const rows=[];
  for(const file of files){
    const result=await page.evaluate(async name=>{
      const {generateBrowserThumbnailVariants}=await import('/experiments/media/image-thumbnail-prototype.js?v=edge-probe');
      const url='/__edge-img/'+name,img=new Image();img.src=url;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject});
      const measure=async(blob,size,w,h)=>{const bitmap=await createImageBitmap(blob);const canvas=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0,w,h);const center=[...ctx.getImageData(Math.floor(w/2),Math.floor(h/2),1,1).data];const top=[...ctx.getImageData(Math.floor(w/2),Math.min(8,h-1),1,1).data];bitmap.close?.();return{size,center,top}};
      const originalBlob=await (await fetch(url)).blob(),generated=await generateBrowserThumbnailVariants(originalBlob,{widths:[400,480],quality:.82,type:'image/webp'}),out=[];
      for(const variant of generated.variants)out.push({width:variant.width,height:variant.height,bytes:variant.bytes,type:variant.type,pixels:await measure(variant.blob,variant.width,variant.height,variant.width,variant.height)});
      return{imgNaturalWidth:img.naturalWidth,imgNaturalHeight:img.naturalHeight,generatedOriginalWidth:generated.originalWidth,generatedOriginalHeight:generated.originalHeight,originalPixels:await measure(originalBlob,'original',img.naturalWidth,img.naturalHeight),variants:out};
    },file);rows.push({file,...result});console.log(file,'img',result.imgNaturalWidth+'x'+result.imgNaturalHeight,'gen',result.generatedOriginalWidth+'x'+result.generatedOriginalHeight,'center',result.originalPixels.center,'variants',result.variants.map(v=>v.width+'x'+v.height+' center '+v.pixels.center));
  }
  writeFileSync('tools/image-edge-probe.json',JSON.stringify({generatedBy:'quality/scripts/probe-image-edge-cases.mjs',environment:'Local headless Chromium; synthetic EXIF-orientation6 JPEG, embedded sRGB and Display-P3 fixtures; first frame only, canvas defaults to sRGB output',rows},null,2)+'\n');
}finally{await browser.close();server.closeAllConnections();server.close()}
