// Round66A/B: corrected image-loading measurement.
// Card phase and lightbox phase have separate byte/request/timing windows.
// The variants mode seeds imageThumb for cards while data-product-lightbox
// stays pointng at the original image. Decode/load errors are recorded, not
// swallowed. Local headless Chromium only; no real-device/decoded-memory claim.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..');
const fixtures=path.resolve(root,'test-results/image-fixtures');
const variantsDir=path.resolve(root,'test-results/image-variants');
const sizes=['800x800','1200x1600','2000x3000','3000x2000'];
const variantFile=(size)=>path.join(variantsDir,`original_${size}_w400.webp`);
for(const size of sizes)if(!existsSync(path.join(fixtures,`original_${size}.jpg`)))throw new Error('missing image fixture '+size);
for(const size of sizes)if(!existsSync(variantFile(size)))throw new Error('missing WebP variant '+size+'; run generate-image-variants.py first');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--enable-precise-memory-info']});
const rows=[];
const round=v=>Math.round(v*10)/10;
const sum=(list,key)=>list.reduce((total,item)=>total+item[key],0);
async function seed(page,{key,mode,size,products}){
  await page.evaluate(async({key,mode,size,products})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=image-round66'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};state.booths=[];
    for(let b=0;b<Math.ceil(products/10);b++)state.booths.push({id:'b'+b,no:'A'+b,name:'图片社团 '+b,logo:'',type:'circle',intro:'intro',products:Array.from({length:Math.min(10,products-b*10)},(_,j)=>{const p=b*10+j,product={id:'p'+p,name:'图片制品 '+p,tag:'tag',price:'10',note:'',image:'/__real-img/original_'+size+'.jpg?p='+p};if(mode==='variants')product.imageThumb='/__real-img/original_'+size+'_w400.webp?p='+p;return product})});
    localStorage.setItem(key,JSON.stringify(state));
  },{key,mode,size,products});
}
async function heap(context,page){const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');return round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576)}
async function measure(size,mode,products=20,tag='first-page'){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const page=await context.newPage();
  const errors=[],pageErrors=[];let requests=[],bytes=0;
  page.on('pageerror',e=>pageErrors.push(e.message));
  const key='oe-preview-state:01-ip-only:image66-'+size+'-'+mode+'-'+tag,project='image66-'+size+'-'+mode+'-'+tag;
  await page.addInitScript(()=>{window.__oeLongTasks=[];try{new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__oeLongTasks.push({start:entry.startTime,duration:entry.duration})}).observe({entryTypes:['longtask']})}catch{}});
  await page.goto(origin+'/studio/render.html');await seed(page,{key,mode,size,products});
  await page.route('**/__real-img/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();const file=name.includes('_w400')?path.join(variantsDir,name):path.join(fixtures,name);if(!existsSync(file))return route.fulfill({status:404,body:''});const body=readFileSync(file);requests.push({name,bytes:body.length});bytes+=body.length;return route.fulfill({status:200,contentType:name.endsWith('.webp')?'image/webp':'image/jpeg',body})});
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');
  const frame=page.frameLocator('#previewFrame');
  await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());await page.waitForTimeout(80);
  requests=[];bytes=0;const started=performance.now();
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const card=await frame.locator('body').evaluate(async()=>{
    const imgs=[...document.querySelectorAll('#booths .directory-product-card img')],errors=[];
    const results=await Promise.all(imgs.map(async img=>{let loaded=false,decoded=false,error='';if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});loaded=img.complete&&img.naturalWidth>0;if(loaded){try{await img.decode();decoded=true}catch(e){error=String(e)}}else error='load failed';if(error)errors.push({src:img.getAttribute('src'),error});return{src:img.getAttribute('src'),loaded,decoded,width:img.naturalWidth,height:img.naturalHeight}}));
    const first=document.querySelector('#booths .directory-product-card');const image=first?.querySelector('.directory-product-image');
    return{count:imgs.length,loaded:results.filter(x=>x.loaded).length,decoded:results.filter(x=>x.decoded).length,errors,all:results.every(x=>x.loaded&&x.decoded),widths:[...new Set(results.map(x=>x.width))],heights:[...new Set(results.map(x=>x.height))],cardCssWidth:first?Math.round(first.getBoundingClientRect().width*10)/10:0,imageCssWidth:image?Math.round(image.getBoundingClientRect().width*10)/10:0,lightboxTargets:[...document.querySelectorAll('#booths [data-product-lightbox]')].slice(0,2).map(x=>x.dataset.productLightbox)};
  });
  const cardWallMs=Math.round(performance.now()-started);await page.waitForTimeout(120);
  const cardRequests=requests.slice(),cardBytes=bytes,heapAfterCardMB=await heap(context,page);
  // New accounting window starts only after the card phase finishes.
  requests=[];bytes=0;const lightboxStarted=performance.now();
  await frame.locator('#booths [data-product-lightbox]').first().evaluate(el=>el.click());
  await frame.locator('#oeImagePreview').waitFor({state:'visible',timeout:5000});
  const lightbox=await frame.locator('body').evaluate(async()=>{const d=document.querySelector('#oeImagePreview'),img=d?.querySelector('img'),errors=[];if(img&&!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});let decoded=false;try{await img?.decode();decoded=true}catch(e){errors.push(String(e))}return{open:!!d?.open,loaded:!!img&&img.complete&&img.naturalWidth>0,decoded,width:img?.naturalWidth||0,height:img?.naturalHeight||0,src:img?.getAttribute('src')||'',errors}});
  const lightboxWallMs=Math.round(performance.now()-lightboxStarted),lightboxRequests=requests.slice(),lightboxBytes=bytes;
  await frame.locator('#oeImagePreview .gift-lightbox-close').click();await page.waitForTimeout(80);
  const heapAfterLightboxMB=await heap(context,page);
  const domNodes=await frame.locator('body').evaluate(()=>document.querySelectorAll('*').length),tasks=await frame.locator('body').evaluate(()=>window.__oeLongTasks||[]);
  let continuous=null;
  if(tag==='continuous'){
    requests=[];bytes=0;const heapBeforeMB=await heap(context,page);let flips=0,decodeErrors=[];
    for(let i=0;i<20;i++){
      const btn=frame.locator('#booths button[data-directory-page]:not([disabled])').last();if(!(await btn.count()))break;await btn.click();flips++;
      const step=await frame.locator('body').evaluate(async()=>{const imgs=[...document.querySelectorAll('#booths .directory-product-card img')],errors=[];await Promise.all(imgs.map(async img=>{if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});if(!(img.complete&&img.naturalWidth>0)){errors.push('load failed');return}try{await img.decode()}catch(e){errors.push(String(e))}}));return{count:imgs.length,widths:[...new Set(imgs.map(img=>img.naturalWidth))],errors}});
      if(!step.errors.length){}else decodeErrors.push(...step.errors.map(error=>({flip:flips,error})));
      if(flips===1)var firstFlip={count:step.count,widths:step.widths};
    }
    await page.waitForTimeout(80);const heapAfterMB=await heap(context,page);
    continuous={flips,page:await frame.locator('#booths .booth-directory-rich').getAttribute('data-directory-page'),flipRequests:requests.length,flipBytes:bytes,decodeErrors,firstFlip,heapBeforeMB,heapAfterMB};
  }
  await context.close();
  const errorsAll=[...pageErrors,...card.errors.map(x=>'card:'+x.error),...(lightbox.errors||[]).map(x=>'lightbox:'+x),...(continuous?.decodeErrors||[]).map(x=>'flip:'+x.error)];
  const expectedCardWidth=mode==='variants'?400:card.widths[0],expectedLightboxWidth=Number(size.split('x')[0]);
  const protocolValid=pageErrors.length===0&&card.count===Math.min(20,products)&&card.loaded===card.count&&card.widths.every(w=>w===expectedCardWidth)&&lightbox.open&&lightbox.loaded&&lightbox.width===expectedLightboxWidth&&(!continuous||(continuous.flips===20&&continuous.decodeErrors.length===0||mode==='original'));
  return{size,mode,tag,products,cardWallMs,cardDownloadCount:cardRequests.length,cardDownloadBytes:cardBytes,cardRequests:cardRequests.map(x=>x.name),card,heapAfterCardMB,lightboxWallMs,lightboxDownloadCount:lightboxRequests.length,lightboxDownloadBytes:lightboxBytes,lightboxRequests:lightboxRequests.map(x=>x.name),lightbox,heapAfterLightboxMB,domNodes,longTaskTotal:tasks.length,longTaskTotalMs:round(tasks.reduce((s,t)=>s+t.duration,0)),continuous,pageErrors,errors:errorsAll,allDecoded:errorsAll.length===0&&card.decoded===card.count&&lightbox.decoded&&(!continuous||continuous.decodeErrors.length===0),protocolValid};
}
async function layoutProbe(){
  const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();const project='image66-layout';
  await page.goto(origin+'/studio/render.html');await seed(page,{key:'oe-preview-state:01-ip-only:'+project,mode:'variants',size:'1200x1600',products:20});
  await page.route('**/__real-img/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop();const file=name.includes('_w400')?path.join(variantsDir,name):path.join(fixtures,name);return route.fulfill({status:200,contentType:name.endsWith('.webp')?'image/webp':'image/jpeg',body:readFileSync(file)})});
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');const frame=page.frameLocator('#previewFrame');
  await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const widths=await frame.locator('body').evaluate(()=>[...document.querySelectorAll('.directory-product-card')].slice(0,20).map(el=>Math.round(el.querySelector('.directory-product-image').getBoundingClientRect().width*10)/10));
  await context.close();return{viewport:{width:1440,height:900},dpr:1,visibleImageCssWidths:[...new Set(widths)],firstPageCards:widths.length};
}
async function mobileLayout(){const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});const page=await context.newPage(),project='image66-mobile-layout';await page.goto(origin+'/studio/render.html');await seed(page,{key:'oe-preview-state:01-ip-only:'+project,mode:'variants',size:'1200x1600',products:20});await page.route('**/__real-img/**',route=>{const name=new URL(route.request().url()).pathname.split('/').pop(),file=name.includes('_w400')?path.join(variantsDir,name):path.join(fixtures,name);return route.fulfill({status:200,contentType:name.endsWith('.webp')?'image/webp':'image/jpeg',body:readFileSync(file)})});await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');const frame=page.frameLocator('#previewFrame');await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());const width=await frame.locator('body').evaluate(()=>Math.round(document.querySelector('.directory-product-image').getBoundingClientRect().width*10)/10);await context.close();return{viewport:{width:390,height:844},dpr:2,imageCssWidth:width,requiredDevicePixels:Math.ceil(width*2)}}
try{
  for(const size of sizes)for(const mode of ['original','variants']){const row=await measure(size,mode,20,'first-page');rows.push(row);console.log(JSON.stringify({size,mode,cardWallMs:row.cardWallMs,cardBytes:row.cardDownloadBytes,cardWidths:row.card.widths,cardDecoded:row.card.decoded,lightboxMs:row.lightboxWallMs,lightboxBytes:row.lightboxDownloadBytes,lightboxWidth:row.lightbox.width,errors:row.errors.length,allDecoded:row.allDecoded,protocolValid:row.protocolValid}))}
  for(const mode of ['original','variants']){const row=await measure('1200x1600',mode,420,'continuous');rows.push(row);console.log(JSON.stringify({mode,tag:'continuous',flips:row.continuous.flips,flipBytes:row.continuous.flipBytes,errors:row.errors.length,allDecoded:row.allDecoded,protocolValid:row.protocolValid}))}
  const layout={mobile:await mobileLayout(),desktop:await layoutProbe()};
  const report={generatedBy:'quality/scripts/measure-image-loading.mjs',environment:'Local headless Chromium; gated page-only template01; originals=800–3000px JPEG; variants=400px-wide WebP produced by generate-image-variants.py',methodology:{cardWindow:'click products until all card images loaded and img.decode settled',lightboxWindow:'separate reset request/byte window, opens original via data-product-lightbox',errors:'load/decode errors are recorded; valid=false on failure',notMeasured:['real Android/iPhone','native/GPU decoded image memory','real camera/user artwork']},layout,rows};
  writeFileSync(path.join(root,'tools/image-loading-probe.json'),JSON.stringify(report,null,2)+'\n','utf8');
  if(rows.some(row=>!row.protocolValid)){console.error('image loading protocol validation failed');process.exitCode=1}
}finally{await browser.close();server.closeAllConnections();server.close()}
