// Round66K: exercise the browser Thumbnail prototype on representative local
// fixtures. Not wired to upload; headless Chromium CPU timing is not a phone.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const sourceDir=path.resolve('test-results/image-quality-fixtures'),outDir=path.resolve('test-results/browser-variants');mkdirSync(outDir,{recursive:true});
const manifest=JSON.parse(readFileSync('test-results/image-quality-variants-multi/manifest.json','utf8'));
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
try{
  const context=await browser.newContext({viewport:{width:800,height:600}}),page=await context.newPage();
  await page.route('**/__browser-thumb-src/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();return route.fulfill({status:200,contentType:name.endsWith('.png')?'image/png':'application/octet-stream',body:readFileSync(path.join(sourceDir,name))})});
  await page.goto(origin+'/studio/render.html');
  const assets=[];
  for(const asset of manifest.assets){
    const result=await page.evaluate(async name=>{
      const {generateBrowserThumbnailVariants}=await import('/experiments/media/image-thumbnail-prototype.js?v=browser-thumb-probe');
      const blob=await (await fetch('/__browser-thumb-src/'+name)).blob(),started=performance.now();
      const generated=await generateBrowserThumbnailVariants(blob,{widths:[400,480,600,800],quality:.82,type:'image/webp'});
      const elapsedMs=performance.now()-started,variants=[];
      for(const variant of generated.variants){const base64=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(variant.blob)});variants.push({width:variant.width,height:variant.height,bytes:variant.bytes,type:variant.type,base64})}
      return{originalWidth:generated.originalWidth,originalHeight:generated.originalHeight,elapsedMs,variants};
    },asset.original);
    const variants=[];
    for(const v of result.variants){const file=asset.original.replace(/\.\w+$/,'')+'_browser_w'+v.width+'.webp';writeFileSync(path.join(outDir,file),Buffer.from(v.base64,'base64'));variants.push({width:v.width,file,bytes:v.bytes,encodedWidth:v.width,encodedHeight:v.height,mode:'RGBA'})}
    assets.push({id:asset.original,original:asset.original,originalBytes:asset.originalBytes,originalWidth:result.originalWidth,originalHeight:result.originalHeight,elapsedMs:Math.round(result.elapsedMs*10)/10,outputTypes:[...new Set(result.variants.map(v=>v.type))],variants});
    console.log(asset.original,'elapsedMs',Math.round(result.elapsedMs),result.variants.map(v=>v.width+'='+v.bytes).join(' '));
  }
  writeFileSync(path.join(outDir,'manifest.json'),JSON.stringify({prototype:'browser-canvas/OffscreenCanvas WebP q0.82',quality:82,format:'image/webp',assets},null,2));
  writeFileSync('tools/browser-thumbnail-probe.json',JSON.stringify({generatedBy:'quality/scripts/measure-browser-thumbnails.mjs',environment:'Local headless Chromium; synthetic representative fixtures; prototype module not wired to upload; timings not low-end phone benchmarks',userAgent:await page.evaluate(()=>navigator.userAgent),assets},null,2)+'\n');
  await context.close();
}finally{await browser.close();server.closeAllConnections();server.close()}
