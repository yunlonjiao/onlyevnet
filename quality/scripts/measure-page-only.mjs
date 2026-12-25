// Local Chromium performance probe: full DOM vs gated page-only from first paint.
// Uses real visitor runtime, real directory interactions, real HTTP image responses
// (generated locally), forced-GC heap and Long Tasks. It does not model a low-end
// mobile device, remote network latency or production traffic.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';

process.env.NO_PROXY='127.0.0.1,localhost';
const ITERATIONS=3;
const TIERS=[['gathering',10,50],['small-only',50,300],['medium-only',150,1000],['large-only',300,3000],['extreme',500,10000]];

function crc32(buffer){
  let crc=0xffffffff;
  for(const byte of buffer){
    crc^=byte;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
  }
  return (crc^0xffffffff)>>>0;
}
function chunk(type,data){
  const head=Buffer.alloc(8);head.writeUInt32BE(data.length,0);head.write(type,4,'ascii');
  const tail=Buffer.alloc(4);tail.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type,'ascii'),data])),0);
  return Buffer.concat([head,data,tail]);
}
function makePng(size=128){
  const raw=Buffer.alloc((size*4+1)*size);
  for(let y=0;y<size;y++){
    const row=y*(size*4+1);raw[row]=0;
    for(let x=0;x<size;x++){
      const at=row+1+x*4;
      raw[at]=(x*3+y)&255;raw[at+1]=(y*5+40)&255;raw[at+2]=(x+y*2+110)&255;raw[at+3]=255;
    }
  }
  const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;
  return Buffer.concat([
    Buffer.from([137,80,78,71,13,10,26,10]),
    chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))
  ]);
}
function median(values){
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!sorted.length)return null;
  const middle=Math.floor(sorted.length/2);
  return sorted.length%2?sorted[middle]:Math.round((sorted[middle-1]+sorted[middle])/2);
}
function round(value){return Math.round(value*10)/10}

const png=makePng(128);
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--enable-precise-memory-info']});
const rows=[];

async function runOne(tier,booths,products,mode,iteration){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();
  const imageRequests=[];const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('**/__perf-img/**',route=>{imageRequests.push(route.request().url());return route.fulfill({status:200,contentType:'image/png',body:png})});
  await page.addInitScript(()=>{
    window.__oeLongTasks=[];
    try{new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__oeLongTasks.push({start:entry.startTime,duration:entry.duration})}).observe({entryTypes:['longtask']})}catch{}
  });
  const cdp=await context.newCDPSession(page);
  await cdp.send('HeapProfiler.enable');
  const heapAfterGC=async()=>{
    await cdp.send('HeapProfiler.collectGarbage');
    const usage=await cdp.send('Runtime.getHeapUsage');
    return Math.round(usage.usedSize/1048576*10)/10;
  };

  const key='oe-preview-state:01-ip-only:po-perf-'+tier+'-'+mode+'-'+iteration;
  const project='po-perf-'+tier+'-'+mode+'-'+iteration;
  await page.goto(origin+'/studio/render.html');
  const inputBytes=await page.evaluate(async({key,booths,products})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-perf');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};
    state.booths=[];let p=0;
    for(let i=0;i<booths;i++){
      const take=Math.floor(products/booths)+(!i?products%booths:0),list=[];
      for(let j=0;j<take;j++,p++)list.push({id:'p'+p,name:'Work '+p,tag:'tag',price:'10',note:'note',image:'/__perf-img/'+p+'.png'});
      state.booths.push({id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'Booth '+i,logo:'',type:'circle',intro:'intro',products:list});
    }
    localStorage.setItem(key,JSON.stringify(state));
    return new Blob([JSON.stringify(state)]).size;
  },{key,booths,products});

  const started=performance.now();
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+(mode==='page-only'?'&oeDirectoryPageOnly=1':''));
  await page.locator('#pvLoading').waitFor({state:'hidden',timeout:120000});
  const frameRef=page.frames().find(candidate=>candidate.url().includes('render.html'));
  await frameRef.waitForFunction(()=>document.documentElement.dataset.oeVisitorReady==='1',{timeout:120000});
  const wallMs=Math.round(performance.now()-started);
  const frame=page.frameLocator('#previewFrame');
  await frame.locator('body').evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const initial=await frame.locator('body').evaluate(async()=>{
    const round=value=>Math.round(value*10)/10;
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich');
    const nav=performance.getEntriesByType('navigation')[0];
    const tasks=window.__oeLongTasks||[];
    return {
      navLoadMs:Math.round(nav?.loadEventEnd||0),
      domNodes:document.querySelectorAll('*').length,
      cards:box?.querySelectorAll('[data-directory-card]').length||0,
      images:document.images.length,imageRequests:performance.getEntriesByType('resource').filter(e=>e.name.includes('/__perf-img/')).length,
      longTasks:tasks.length,longTaskTotalMs:round(tasks.reduce((sum,entry)=>sum+entry.duration,0)),longTaskMaxMs:round(Math.max(0,...tasks.map(entry=>entry.duration))),
      pageOnly:box?.dataset.directoryPageOnly||'',
      sourceModel:box&&getDirectoryController(box)?.model?{booths:getDirectoryController(box).model.booths.length,products:getDirectoryController(box).model.products.length}:null
    };
  });
  const heapInitialAfterGC=await heapAfterGC();
  const imageRequestsInitial=imageRequests.length;

  const timed=async(action,arg)=>frame.locator('body').evaluate(async(_body,{action,arg})=>{
    const round=value=>Math.round(value*10)/10;
    const start=performance.now(),taskStart=(window.__oeLongTasks||[]).length;
    const visible=el=>!!el&&el.getClientRects().length>0;
    if(action==='openBooths'){
      const link=[...document.querySelectorAll('a[data-page-link="booths"]')].find(visible);if(!link)throw new Error('booths link missing');link.click();
    }else if(action==='switchProducts'){
      const button=document.querySelector('#booths [data-directory-view-btn="products"]');if(!button)throw new Error('products tab missing');button.click();
    }else if(action==='searchUnique'){
      const input=document.querySelector('#booths [data-directory-search]');if(!input)throw new Error('search input missing');input.value=arg;input.dispatchEvent(new Event('input',{bubbles:true}));
    }else if(action==='wishlist'){
      const button=document.querySelector('#booths [data-wishlist-product]');if(!button)throw new Error('wishlist button missing');button.click();
    }else if(action==='savedFilter'){
      const button=document.querySelector('#booths button[data-directory-saved]');if(!button)throw new Error('saved button missing');button.click();
    }else if(action==='clearFilters'){
      const button=document.querySelector('#booths button[data-directory-saved]');if(button&&button.classList.contains('active'))button.click();
      const clear=document.querySelector('#booths [data-directory-search-clear]');if(clear&&!clear.hidden)clear.click();
    }else if(action==='switchBooths'){
      const button=document.querySelector('#booths [data-directory-view-btn="booths"]');if(!button)throw new Error('booths tab missing');button.click();
    }else if(action==='nextPage'){
      const button=[...document.querySelectorAll('#booths button[data-directory-page]')].find(candidate=>!candidate.disabled);
      if(!button){await new Promise(resolve=>requestAnimationFrame(resolve));const box=document.querySelector('#booths .booth-directory-rich');return {syncMs:null,ms:null,longTasks:0,longTaskMs:0,cards:box?.querySelectorAll('[data-directory-card]').length||0,visibleCards:box?[...box.querySelectorAll('[data-directory-card]')].filter(card=>!card.hidden).length:0,page:box?.dataset.directoryPage||'',skipped:true}}
      button.click();
    }else throw new Error('unknown action '+action);
    const syncMs=round(performance.now()-start);
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const newTasks=(window.__oeLongTasks||[]).slice(taskStart);
    const box=document.querySelector('#booths .booth-directory-rich');
    return {syncMs,ms:round(performance.now()-start),longTasks:newTasks.length,longTaskMs:round(newTasks.reduce((sum,entry)=>sum+entry.duration,0)),cards:box?.querySelectorAll('[data-directory-card]').length||0,visibleCards:box?[...box.querySelectorAll('[data-directory-card]')].filter(card=>!card.hidden).length:0,page:box?.dataset.directoryPage||''};
  },{action,arg});

  const interactions={};
  interactions.openBooths=await timed('openBooths');
  interactions.switchProducts=await timed('switchProducts');
  await frame.locator('#booths [data-directory-view-btn="products"]').waitFor({state:'visible'});
  await page.waitForTimeout(400);
  const imageRequestsAfterProducts=imageRequests.length;
  interactions.searchUnique=await timed('searchUnique','Work '+(products-1));
  interactions.wishlist=await timed('wishlist');
  interactions.savedFilter=await timed('savedFilter');
  interactions.clearFilters=await timed('clearFilters');
  interactions.switchBooths=await timed('switchBooths');
  interactions.nextPage=await timed('nextPage');
  const final=await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');
    return {domNodes:document.querySelectorAll('*').length,cards:box?.querySelectorAll('[data-directory-card]').length||0,images:document.images.length,view:box?.dataset.directoryView,page:box?.dataset.directoryPage};
  });
  const heapFinalAfterGC=await heapAfterGC();
  const totalLongTasks=(await frame.locator('body').evaluate(()=>window.__oeLongTasks||[]));
  await context.close();
  return {
    tier,booths,products,mode,iteration,inputBytes,wallMs,initial,heapInitialAfterGCMB:heapInitialAfterGC,
    interactions,imageRequestsInitial,imageRequestsAfterProducts,imageRequestsTotal:imageRequests.length,
    final,heapFinalAfterGCMB:heapFinalAfterGC,
    longTaskTotal:totalLongTasks.length,longTaskTotalMs:round(totalLongTasks.reduce((sum,entry)=>sum+entry.duration,0)),
    errors
  };
}

try{
  // Warm module/cache paths once; these rows are not part of the medians.
  for(const mode of ['baseline','page-only'])await runOne('warmup',50,300,mode,0);
  for(const [tier,booths,products] of TIERS){
    for(let i=0;i<ITERATIONS;i++){
      const order=i%2?['page-only','baseline']:['baseline','page-only'];
      for(const mode of order){
        const row=await runOne(tier,booths,products,mode,i);
        rows.push(row);console.log(tier,mode,i,JSON.stringify({wallMs:row.wallMs,heap:row.heapInitialAfterGCMB,nodes:row.initial.domNodes,cards:row.initial.cards,tasks:row.longTaskTotal,open:row.interactions.openBooths.ms,tab:row.interactions.switchProducts.ms,search:row.interactions.searchUnique.ms,fav:row.interactions.wishlist.ms,next:row.interactions.nextPage.ms}));
      }
    }
  }
}finally{await browser.close();server.closeAllConnections();server.close()}

const summary=[];
for(const [tier,booths,products] of TIERS){
  const entry={tier,booths,products,modes:{}};
  for(const mode of ['baseline','page-only']){
    const runs=rows.filter(row=>row.tier===tier&&row.mode===mode);
    const med=fn=>median(runs.map(fn));
    entry.modes[mode]={
      runs:runs.length,wallMs:med(row=>row.wallMs),domNodes:med(row=>row.initial.domNodes),cards:med(row=>row.initial.cards),
      heapInitialAfterGC_MB:med(row=>row.heapInitialAfterGCMB),heapFinalAfterGC_MB:med(row=>row.heapFinalAfterGCMB),
      longTaskTotal:med(row=>row.longTaskTotal),longTaskTotalMs:med(row=>row.longTaskTotalMs),
      imageRequestsInitial:med(row=>row.imageRequestsInitial),imageRequestsAfterProducts:med(row=>row.imageRequestsAfterProducts),
      interactions:Object.fromEntries(Object.keys(runs[0].interactions).map(key=>[key,{syncMs:med(row=>row.interactions[key].syncMs),settleMs:med(row=>row.interactions[key].ms),longTaskMs:med(row=>row.interactions[key].longTaskMs)}]))
    };
  }
  const base=entry.modes.baseline,only=entry.modes['page-only'];
  entry.deltas={
    wallMsPercent:round((only.wallMs/base.wallMs-1)*100),domNodesPercent:round((only.domNodes/base.domNodes-1)*100),
    heapInitialAfterGCPercent:round((only.heapInitialAfterGC_MB/base.heapInitialAfterGC_MB-1)*100),
    productTabSyncPercent:base.interactions.switchProducts.syncMs?round((only.interactions.switchProducts.syncMs/base.interactions.switchProducts.syncMs-1)*100):null,
    searchSyncPercent:base.interactions.searchUnique.syncMs?round((only.interactions.searchUnique.syncMs/base.interactions.searchUnique.syncMs-1)*100):null,
    nextPageSyncPercent:base.interactions.nextPage.syncMs?round((only.interactions.nextPage.syncMs/base.interactions.nextPage.syncMs-1)*100):null
  };
  summary.push(entry);
}
const output={
  generatedBy:'quality/scripts/measure-page-only.mjs',
  environment:'Local headless Chromium 390x844, template 01 preview, real visitor runtime with 128px locally generated PNG network images; 3 fresh-context iterations after warmup, alternating baseline/page-only order; gated with oeDirectoryPageOnly=1 from first paint',
  limitations:['Local desktop CPU/headless Chromium, not a low-end phone','Local loopback image responses; not real remote latency or production image sizes','Heap is Chromium Runtime.getHeapUsage after forced GC; not native memory/GPU peak','Long Tasks only include PerformanceObserver longtask entries (50ms+)'],
  iterations:ITERATIONS,warmupRuns:rows.filter(row=>row.tier==='warmup').length,summary,rows
};
writeFileSync('tools/page-only-performance-probe.json',JSON.stringify(output,null,2)+'\n','utf8');
console.log('SUMMARY',JSON.stringify(summary,null,2));
