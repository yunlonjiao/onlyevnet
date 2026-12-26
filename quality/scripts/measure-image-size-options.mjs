// Round66J: compare 400/480/600/800px WebP on the same 2000×3000 original in
// the actual page-only directory cards, at mobile/desktop CSS sizes.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import path from 'node:path';
const widths=[400,480,600,800],size='2000x3000',originals=path.resolve('test-results/image-fixtures'),variants=path.resolve('test-results/image-variants-multi');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});const rows=[];
async function run(width,viewport,dpr){
  const project='size-options-'+width+'-'+viewport.width,key='oe-preview-state:01-ip-only:'+project,context=await browser.newContext({viewport,deviceScaleFactor:dpr});const page=await context.newPage(),errors=[];let requests=[],bytes=0;
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/__size-options/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();const file=name.includes('_w')?path.join(variants,name):path.join(originals,name);const body=readFileSync(file);requests.push(name);bytes+=body.length;return route.fulfill({status:200,contentType:name.endsWith('.webp')?'image/webp':'image/jpeg',body})});
  await page.goto(origin+'/studio/render.html');
  await page.evaluate(async({key,width})=>{const mod=await import('/studio/templates/01-ip-only.js?v=size-options'),s=structuredClone(mod.template01.defaults);s.entryAnimation={...s.entryAnimation,enabled:false};s.modules={...s.modules,booths:true};s.booths=[{id:'b1',no:'A01',name:'尺寸矩阵',logo:'',type:'同人',intro:'',products:Array.from({length:20},(_,i)=>({id:'p'+i,name:'尺寸选项 '+i,tag:'tag',price:'10',note:'',image:'/__size-options/original_2000x3000.jpg?p='+i,imageThumb:'/__size-options/original_2000x3000_w'+width+'.webp?p='+i}))}];localStorage.setItem(key,JSON.stringify(s))},{key,width});
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');const frame=page.frameLocator('#previewFrame');
  await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());await page.waitForTimeout(60);requests=[];bytes=0;
  const started=performance.now();await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const result=await frame.locator('body').evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#booths .directory-product-card img')],errors=[];let decoded=0;
    await Promise.all(imgs.map(async img=>{if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});try{await img.decode();decoded++}catch(e){errors.push({name:e.name,message:e.message,naturalWidth:img.naturalWidth,complete:img.complete,isConnected:img.isConnected})}}));
    const image=document.querySelector('.directory-product-image'),card=document.querySelector('.directory-product-card');
    return{count:imgs.length,decoded,widths:[...new Set(imgs.map(i=>i.naturalWidth))],heights:[...new Set(imgs.map(i=>i.naturalHeight))],errors,imageCssWidth:Math.round(image.getBoundingClientRect().width*10)/10,cardCssWidth:Math.round(card.getBoundingClientRect().width*10)/10};
  });
  const wallMs=Math.round(performance.now()-started);await context.close();
  return{width,viewport,dpr,devicePixelRatio:dpr,requested:requests.length,bytes,wallMs,result,pageErrors:errors};
}
try{
  for(const width of widths){
    const mobile=await run(width,{width:390,height:844},2),desktop=await run(width,{width:1440,height:900},2);
    rows.push({width,mobile,desktop});console.log(width,'mobile',mobile.bytes,mobile.wallMs,mobile.result.decoded+'/'+mobile.result.count,'desktop',desktop.bytes,desktop.wallMs,desktop.result.decoded+'/'+desktop.result.count,'css',mobile.result.imageCssWidth,desktop.result.imageCssWidth);
  }
  const quality=JSON.parse(readFileSync('tools/image-size-matrix-quality.json','utf8'));
  const report={generatedBy:'quality/scripts/measure-image-size-options.mjs',scope:'Local headless Chromium, same 2000×3000 synthetic original, actual page-only product cards, 20 unique URLs per run; variants generated offline Pillow q82. Timings are one local run, not real-device benchmarks.',layout:{mobile:{viewport:390,deviceScaleFactor:2},desktop:{viewport:1440,deviceScaleFactor:2}},rows,qualityRows:quality.rows};
  writeFileSync('tools/image-size-matrix.json',JSON.stringify(report,null,2)+'\n','utf8');
}finally{await browser.close();server.closeAllConnections();server.close()}
