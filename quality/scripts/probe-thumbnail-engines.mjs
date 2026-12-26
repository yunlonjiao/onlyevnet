// Local cross-engine check for the unwired browser thumbnail prototype.
import {chromium,firefox,webkit} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const file=path.resolve('test-results/image-quality-fixtures/quality_transparent_lineart_1600x1600.png');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port,rows=[];
for(const [name,type] of [['chromium',chromium],['firefox',firefox],['webkit',webkit]]){
  let browser;try{
    browser=await type.launch();const page=await browser.newPage();
    await page.route('**/__engine-thumb/**',route=>route.fulfill({status:200,contentType:'image/png',body:readFileSync(file)}));
    await page.goto(origin+'/studio/render.html');
    const result=await page.evaluate(async()=>{try{const {generateBrowserThumbnailVariants}=await import('/experiments/media/image-thumbnail-prototype.js?v=engine-probe');const blob=await (await fetch('/__engine-thumb/source.png')).blob();const out=await generateBrowserThumbnailVariants(blob,{widths:[400],quality:.82,type:'image/webp'});return{ok:true,originalWidth:out.originalWidth,originalHeight:out.originalHeight,variants:out.variants.map(v=>({width:v.width,height:v.height,bytes:v.bytes,type:v.type}))}}catch(error){return{ok:false,errorName:error?.name||'',errorMessage:error?.message||String(error)}}});
    rows.push({engine:name,...result});
  }catch(error){rows.push({engine:name,ok:false,launchError:String(error?.message||error).split('\n')[0]})}finally{await browser?.close()}
}
writeFileSync('tools/thumbnail-engine-probe.json',JSON.stringify({generatedBy:'quality/scripts/probe-thumbnail-engines.mjs',scope:'Local Playwright headless engines; synthetic transparent PNG; prototype module not wired to upload',rows},null,2)+'\n');console.log(JSON.stringify(rows,null,2));server.closeAllConnections();server.close();
