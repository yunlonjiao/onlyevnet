// 64I: load real-dimension JPEGs through the gated directory and compare
// original images with 400px thumbnails. Local headless Chromium only.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const fixtures=path.resolve(here,'../../test-results/image-fixtures');
const sizes=['800x800','1200x1600','2000x3000','3000x2000'];
for(const size of sizes)for(const prefix of ['original','thumb_400'])if(!existsSync(path.join(fixtures,`${prefix}_${size}.jpg`)))throw new Error('missing image fixture '+prefix+'_'+size+'.jpg');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--enable-precise-memory-info']});
const rows=[];
const round=v=>Math.round(v*10)/10;
async function measure(size,variant,products=20,tag='first-page'){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const page=await context.newPage();
  const errors=[],requests=[];let bytes=0;
  page.on('pageerror',e=>errors.push(e.message));
  const key='oe-preview-state:01-ip-only:img-'+size+'-'+variant+'-'+tag,project='img-'+size+'-'+variant+'-'+tag;
  await page.addInitScript(()=>{window.__oeLongTasks=[];try{new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__oeLongTasks.push({start:entry.startTime,duration:entry.duration})}).observe({entryTypes:['longtask']})}catch{}});
  await page.goto(origin+'/studio/render.html');
  await page.evaluate(async({key,size,variant,products})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=img-measure'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};state.booths=[];
    for(let b=0;b<Math.ceil(products/10);b++)state.booths.push({id:'b'+b,no:'A'+b,name:'图片社团 '+b,logo:'',type:'circle',intro:'intro',products:Array.from({length:Math.min(10,products-b*10)},(_,j)=>{const p=b*10+j;return{id:'p'+p,name:'图片制品 '+p,tag:'tag',price:'10',note:'',image:'/__real-img/'+(variant==='thumb'?'thumb_400':'original')+'_'+size+'.jpg?p='+p}})});
    localStorage.setItem(key,JSON.stringify(state));
  },{key,size,variant,products});
  await page.route('**/__real-img/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();const body=readFileSync(path.join(fixtures,name));requests.push(name);bytes+=body.length;return route.fulfill({status:200,contentType:'image/jpeg',body})});
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');
  const frame=page.frameLocator('#previewFrame');
  await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());
  await page.waitForTimeout(100);
  const started=performance.now();
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const imgResult=await frame.locator('body').evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#booths [data-directory-card] img')];
    await Promise.all(imgs.map(async img=>{if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});try{await img.decode()}catch{}}));
    return {count:imgs.length,loaded:imgs.filter(img=>img.complete&&img.naturalWidth>0).length,width:imgs[0]?.naturalWidth||0,height:imgs[0]?.naturalHeight||0};
  });
  const readyMs=Math.round(performance.now()-started);
  await page.waitForTimeout(150);
  const heapBeforeLightbox=await (async()=>{const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');return round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576)})();
  await frame.locator('#booths [data-product-lightbox]').first().evaluate(el=>el.click());
  await frame.locator('#oeImagePreview').waitFor({state:'visible',timeout:5000});
  const lightbox=await frame.locator('body').evaluate(async()=>{const d=document.querySelector('#oeImagePreview'),img=d?.querySelector('img');if(img&&!img.complete)await new Promise(r=>img.addEventListener('load',r,{once:true}));try{await img?.decode()}catch{}return{open:!!d?.open,width:img?.naturalWidth||0}});
  await frame.locator('#oeImagePreview .gift-lightbox-close').click();
  await page.waitForTimeout(100);
  const heapAfterLightbox=await (async()=>{const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.collectGarbage');return round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576)})();
  const domNodes=await frame.locator('body').evaluate(()=>document.querySelectorAll('*').length);
  const tasks=await frame.locator('body').evaluate(()=>window.__oeLongTasks||[]);
  let continuous=null;
  if(tag==='continuous'){
    const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');const before=round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576);
    let flips=0;
    for(let i=0;i<20;i++){
      const btn=frame.locator('#booths button[data-directory-page]:not([disabled])').last();if(!(await btn.count()))break;await btn.click();flips++;
      await frame.locator('body').evaluate(async()=>{const imgs=[...document.querySelectorAll('#booths [data-directory-card] img')];await Promise.all(imgs.map(async img=>{if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});try{await img.decode()}catch{}}))});
    }
    await cdp.send('HeapProfiler.collectGarbage');const after=round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576);
    continuous={flips,heapBeforeMB:before,heapAfterMB:after,page:await frame.locator('#booths .booth-directory-rich').getAttribute('data-directory-page')};
  }
  await context.close();
  return {size,variant,products,tag,readyMs,downloadCount:requests.length,downloadBytes:bytes,image:imgResult,domNodes,heapBeforeLightboxMB:heapBeforeLightbox,heapAfterLightboxMB:heapAfterLightbox,lightbox,longTaskTotal:tasks.length,longTaskTotalMs:round(tasks.reduce((s,t)=>s+t.duration,0)),continuous,errors};
}
try{
  for(const size of sizes)for(const variant of ['original','thumb']){const row=await measure(size,variant,20,'first-page');rows.push(row);console.log(JSON.stringify(row))}
  for(const variant of ['original','thumb']){const row=await measure('1200x1600',variant,420,'continuous');rows.push(row);console.log(JSON.stringify({...row,tag:variant+' continuous'}))}
}finally{await browser.close();server.closeAllConnections();server.close()}
writeFileSync('tools/image-loading-probe.json',JSON.stringify({generatedBy:'quality/scripts/measure-image-loading.mjs',environment:'Local headless Chromium 390x844 hasTouch; gated page-only template01; deterministic JPEG fixtures generated locally; original vs 400px-wide thumbnail response (app code unchanged)',limitations:['No real Android/iPhone available; Chromium desktop engine only','Decoded image native/GPU memory is not exposed by browser APIs; JS heap after forced GC is reported separately','JPEG fixtures are gradients and smaller in bytes than typical camera photos'],rows},null,2)+'\n','utf8');
