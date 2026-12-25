// Measure page-only export cost and the standalone exported site.
// Run against a baseline checkout and the candidate checkout to compare C (old
// expand-all export) with D (snapshot-built first page export).
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {deflateSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';

process.env.NO_PROXY='127.0.0.1,localhost';
const here=path.dirname(fileURLToPath(import.meta.url));
const arg=(name,fallback)=>{const index=process.argv.indexOf('--'+name);return index>=0?process.argv[index+1]:fallback};
const repo=path.resolve(arg('repo',path.resolve(here,'../..')));
const out=path.resolve(arg('out',path.join(repo,'tools/directory-export-probe.json')));
const exportVariant=arg('export-variant','D');
const iterations=Math.max(1,Number(arg('iterations','2')));
const tiers=[['gathering',10,50],['small-only',50,300],['medium',150,1000],['large',300,3000],['extreme',500,10000]];

function crc32(buffer){let crc=0xffffffff;for(const byte of buffer){crc^=byte;for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return (crc^0xffffffff)>>>0}
function chunk(type,data){const head=Buffer.alloc(8);head.writeUInt32BE(data.length,0);head.write(type,4,'ascii');const tail=Buffer.alloc(4);tail.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type,'ascii'),data])),0);return Buffer.concat([head,data,tail])}
function makePng(size=128){const raw=Buffer.alloc((size*4+1)*size);for(let y=0;y<size;y++){const row=y*(size*4+1);for(let x=0;x<size;x++){const at=row+1+x*4;raw[at]=(x*3+y)&255;raw[at+1]=(y*5+40)&255;raw[at+2]=(x+y*2+110)&255;raw[at+3]=255}}const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(size,0);ihdr.writeUInt32BE(size,4);ihdr[8]=8;ihdr[9]=6;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
function median(values){const list=values.filter(Number.isFinite).sort((a,b)=>a-b);if(!list.length)return null;const middle=Math.floor(list.length/2);return list.length%2?list[middle]:Math.round((list[middle-1]+list[middle])/2)}
const round=value=>Math.round(value*10)/10;
const png=makePng(128);
const revision=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const dirty=execFileSync('git',['-C',repo,'status','--porcelain'],{encoding:'utf8'}).trim().length>0;
const server=createStaticServer(repo);server.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--enable-precise-memory-info']});
const rows=[];

const seedState=async(page,project,booths,products)=>{
  await page.goto(origin+'/studio/render.html');
  return page.evaluate(async({key,booths,products})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=directory-export-measure');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};state.booths=[];
    let p=0;
    for(let i=0;i<booths;i++){
      const take=Math.floor(products/booths)+(!i?products%booths:0),list=[];
      for(let j=0;j<take;j++,p++)list.push({id:'p'+p,name:'Work '+p,tag:'tag',price:'10',note:'note',image:'/__perf-img/'+p+'.png'});
      state.booths.push({id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'Booth '+i,logo:'',type:'circle',intro:'intro',products:list});
    }
    localStorage.setItem(key,JSON.stringify(state));
    return new Blob([JSON.stringify(state)]).size;
  },{key:'onlyevent-studio-v8:01-ip-only:'+project+':iframe',booths,products});
};

async function exportProject(tier,booths,products,iteration){
  const project='dir-export-'+tier+'-'+iteration,mode=exportVariant;
  const context=await browser.newContext({viewport:{width:1440,height:900}});
  const page=await context.newPage();
  const inputBytes=await seedState(page,project,booths,products);
  await page.goto(origin+'/studio/?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');
  await page.waitForFunction(()=>/editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot||''),undefined,{timeout:120000});
  const frame=page.frames().find(candidate=>candidate.url().includes('render.html'));
  await frame.waitForSelector('#booths .booth-directory-rich',{state:'attached',timeout:120000});
  await frame.evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');
    box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await frame.waitForFunction(expected=>document.querySelector('#booths .booth-directory-rich')?.querySelectorAll('[data-directory-card]').length===expected,Math.min(16,booths),{timeout:120000});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  await frame.evaluate(()=>{
    const doc=document,mem=()=>performance.memory?.usedJSHeapSize||0;
    const probe={nodesBefore:doc.querySelectorAll('*').length,peakDom:doc.querySelectorAll('*').length,cloneMax:0,heapBefore:mem(),heapPeakSample:mem()};
    window.__oeExportProbe=probe;
    const descriptor=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
    Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,get:descriptor.get,set(value){
      descriptor.set.call(this,value);
      const nodes=doc.querySelectorAll('*').length;if(nodes>probe.peakDom)probe.peakDom=nodes;
      const heap=mem();if(heap>probe.heapPeakSample)probe.heapPeakSample=heap;
    }});
    const cloneNode=Node.prototype.cloneNode;
    Node.prototype.cloneNode=function(deep){
      const result=cloneNode.call(this,deep);
      if(deep&&this.nodeType===1){const nodes=1+result.querySelectorAll('*').length;if(nodes>probe.cloneMax)probe.cloneMax=nodes;const heap=mem();if(heap>probe.heapPeakSample)probe.heapPeakSample=heap}
      return result;
    };
  });
  const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');
  const heapAfterGC=async()=>{await cdp.send('HeapProfiler.collectGarbage');const usage=await cdp.send('Runtime.getHeapUsage');return round(usage.usedSize/1048576)};
  const result=await page.evaluate(()=>new Promise((resolve,reject)=>{
    const started=performance.now();
    const timer=setTimeout(()=>{removeEventListener('message',onMessage);reject(new Error('export timed out'))},120000);
    function onMessage(event){
      if(event.data?.type!=='OE_EXPORT_HTML_RESULT')return;
      clearTimeout(timer);removeEventListener('message',onMessage);
      const wallMs=Math.round((performance.now()-started)*10)/10,win=document.querySelector('#liveFrame').contentWindow,probe=win.__oeExportProbe||{};
      probe.heapAtReceive=win.performance?.memory?.usedJSHeapSize||0;probe.nodesAfter=win.document.querySelectorAll('*').length;
      probe.directoryPage=win.document.querySelector('#booths .booth-directory-rich')?.dataset.directoryPage||'';
      probe.directoryView=win.document.querySelector('#booths .booth-directory-rich')?.dataset.directoryView||'';
      probe.directoryPageOnly=win.document.querySelector('#booths .booth-directory-rich')?.dataset.directoryPageOnly||'';
      resolve({wallMs,probe,html:event.data.html});
    }
    addEventListener('message',onMessage);
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const heapAfterExport=await heapAfterGC();
  await context.close();
  const html=result.html,probe=result.probe;
  const row={
    tier,booths,products,iteration,variant:mode,inputBytes,exportWallMs:result.wallMs,
    htmlBytes:Buffer.byteLength(html),htmlProductCards:(html.match(/data-product-id="p/g)||[]).length,htmlBoothCards:(html.match(/id="booth-b/g)||[]).length,
    liveNodesBefore:probe.nodesBefore,livePeakNodes:probe.peakDom,liveNodesAfter:probe.nodesAfter,clonePeakNodes:probe.cloneMax,
    heapBeforeMB:round(probe.heapBefore/1048576),heapPeakSampleMB:round(probe.heapPeakSample/1048576),heapAtReceiveMB:round(probe.heapAtReceive/1048576),heapAfterExportGCMB:heapAfterExport,
    directoryAfter:{pageOnly:probe.directoryPageOnly,view:probe.directoryView,page:probe.directoryPage}
  };
  return {html,row};
}

async function standalone(browser,html,tier,iteration,products){
  const viewport={width:390,height:844},url=origin+'/__exported-'+tier+'-'+iteration+'.html';
  const staticHtml=html.replace(/<script>[\s\S]*?<\/script>/g,''),staticUrl=origin+'/__static-'+tier+'-'+iteration+'.html';
  const staticContext=await browser.newContext({viewport});const staticPage=await staticContext.newPage();
  await staticPage.route('**/__perf-img/**',route=>route.fulfill({status:200,contentType:'image/png',body:png}));
  await staticPage.route('**/__static-*.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:staticHtml}));
  const parseStart=performance.now();await staticPage.goto(staticUrl,{waitUntil:'load',timeout:120000});const parseWallMs=Math.round(performance.now()-parseStart);
  const staticMetrics=await staticPage.evaluate(()=>({domNodes:document.querySelectorAll('*').length,cards:document.querySelectorAll('#booths [data-directory-card]').length,booths:document.querySelectorAll('#booths [data-kind="booth"]').length,products:document.querySelectorAll('#booths [data-kind="product"]').length}));
  await staticContext.close();

  const context=await browser.newContext({viewport});const page=await context.newPage(),errors=[];const imageRequests=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.addInitScript(()=>{window.__oeLongTasks=[];try{new PerformanceObserver(list=>{for(const entry of list.getEntries())window.__oeLongTasks.push({start:entry.startTime,duration:entry.duration})}).observe({entryTypes:['longtask']})}catch{}});
  await page.route('**/__perf-img/**',route=>{imageRequests.push(route.request().url());return route.fulfill({status:200,contentType:'image/png',body:png})});
  await page.route('**/__exported-*.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
  const started=performance.now();await page.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>document.documentElement.dataset.oeVisitorReady==='1',undefined,{timeout:120000});
  const readyWallMs=Math.round(performance.now()-started);
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const stable=await page.evaluate(async()=>{const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');const box=document.querySelector('#booths .booth-directory-rich'),controller=box?getDirectoryController(box):null;return{domNodes:document.querySelectorAll('*').length,cards:box?.querySelectorAll('[data-directory-card]').length||0,images:document.images.length,longTasks:window.__oeLongTasks.length,longTaskTotalMs:Math.round((window.__oeLongTasks||[]).reduce((sum,entry)=>sum+entry.duration,0)),sourceModel:controller?.model?{booths:controller.model.booths.length,products:controller.model.products.length}:null,pageOnly:box?.dataset.directoryPageOnly||''}});
  const heapInitialAfterGC=await (async()=>{const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');const usage=await cdp.send('Runtime.getHeapUsage');return round(usage.usedSize/1048576)})();
  const imageRequestsInitial=imageRequests.length;
  const timed=async(action,arg)=>page.evaluate(async({action,arg})=>{
    const start=performance.now();
    const visible=el=>!!el&&el.getClientRects().length>0;
    if(action==='openBooths'){[...document.querySelectorAll('a[data-page-link="booths"]')].find(visible)?.click()}
    else if(action==='switchProducts'){document.querySelector('#booths [data-directory-view-btn="products"]')?.click()}
    else if(action==='revealLast'){const a=document.createElement('a');a.href='#booths';a.dataset.spotlightProduct=arg;a.textContent='locator';a.style.cssText='position:absolute;left:-9999px;top:0';document.body.appendChild(a);a.click();a.remove();await new Promise(resolve=>requestAnimationFrame(resolve))}
    else if(action==='searchLast'){const input=document.querySelector('#booths [data-directory-search]');input.value=arg;input.dispatchEvent(new Event('input',{bubbles:true}))}
    else if(action==='wishlist'){document.querySelector('#booths [data-wishlist-product]')?.click()}
    else if(action==='savedFilter'){document.querySelector('#booths button[data-directory-saved]')?.click()}
    else throw new Error('unknown action '+action);
    const syncMs=Math.round((performance.now()-start)*10)/10;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const box=document.querySelector('#booths .booth-directory-rich');
    return {syncMs,cards:box?.querySelectorAll('[data-directory-card]').length||0,visibleCards:box?[...box.querySelectorAll('[data-directory-card]')].filter(card=>!card.hidden).length:0,view:box?.dataset.directoryView||'',page:box?.dataset.directoryPage||''};
  },{action,arg});
  const interactions={};
  interactions.openBooths=await timed('openBooths');
  interactions.switchProducts=await timed('switchProducts');
  await page.waitForTimeout(400);const imageRequestsAfterProducts=imageRequests.length;
  interactions.revealLast=await timed('revealLast','p'+(products-1));
  interactions.searchLast=await timed('searchLast','Work '+(products-1));
  interactions.wishlist=await timed('wishlist');
  interactions.savedFilter=await timed('savedFilter');
  const final=await page.evaluate(()=>{const box=document.querySelector('#booths .booth-directory-rich');return{domNodes:document.querySelectorAll('*').length,cards:box?.querySelectorAll('[data-directory-card]').length||0,view:box?.dataset.directoryView||'',page:box?.dataset.directoryPage||''}});
  const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');const heapUsage=await cdp.send('Runtime.getHeapUsage');const heapFinalAfterGCMB=round(heapUsage.usedSize/1048576);
  const longTasks=await page.evaluate(()=>window.__oeLongTasks||[]);
  await context.close();
  return {parseWallMs,staticMetrics,readyWallMs,stable,heapInitialAfterGCMB:heapInitialAfterGC,heapFinalAfterGCMB,imageRequestsInitial,imageRequestsAfterProducts,interactions,final,longTaskTotal:longTasks.length,longTaskTotalMs:Math.round(longTasks.reduce((sum,entry)=>sum+entry.duration,0)),errors};
}

try{
  for(const [tier,booths,products] of tiers){
    for(let iteration=0;iteration<iterations;iteration++){
      const exported=await exportProject(tier,booths,products,iteration);
      const runtime=await standalone(browser,exported.html,tier,iteration,products);
      const row={...exported.row,standalone:runtime};
      rows.push(row);
      console.log(tier,'iter',iteration,JSON.stringify({exportMs:row.exportWallMs,htmlBytes:row.htmlBytes,peakLive:row.livePeakNodes,clone:row.clonePeakNodes,peakHeap:row.heapPeakSampleMB,staticNodes:runtime.staticMetrics.domNodes,staticCards:runtime.staticMetrics.cards,readyMs:runtime.readyWallMs,stableNodes:runtime.stable.domNodes,stableHeap:runtime.heapInitialAfterGCMB,revealMs:runtime.interactions.revealLast.syncMs,searchMs:runtime.interactions.searchLast.syncMs,errors:runtime.errors.length}));
    }
  }
}finally{await browser.close();server.closeAllConnections();server.close()}

const summary=tiers.map(([tier,booths,products])=>{
  const set=rows.filter(row=>row.tier===tier);
  const med=fn=>median(set.map(fn));
  return {tier,booths,products,variant:exportVariant,
    export:{
      wallMs:med(row=>row.exportWallMs),htmlBytes:med(row=>row.htmlBytes),htmlProductCards:med(row=>row.htmlProductCards),htmlBoothCards:med(row=>row.htmlBoothCards),
      liveNodesBefore:med(row=>row.liveNodesBefore),livePeakNodes:med(row=>row.livePeakNodes),liveNodesAfter:med(row=>row.liveNodesAfter),clonePeakNodes:med(row=>row.clonePeakNodes),
      heapBeforeMB:med(row=>row.heapBeforeMB),heapPeakSampleMB:med(row=>row.heapPeakSampleMB),heapAtReceiveMB:med(row=>row.heapAtReceiveMB),heapAfterExportGCMB:med(row=>row.heapAfterExportGCMB)
    },
    standalone:{
      parseWallMs:med(row=>row.standalone.parseWallMs),staticDomNodes:med(row=>row.standalone.staticMetrics.domNodes),staticCards:med(row=>row.standalone.staticMetrics.cards),
      readyWallMs:med(row=>row.standalone.readyWallMs),stableDomNodes:med(row=>row.standalone.stable.domNodes),stableCards:med(row=>row.standalone.stable.cards),
      heapInitialAfterGCMB:med(row=>row.standalone.heapInitialAfterGCMB),heapFinalAfterGCMB:med(row=>row.standalone.heapFinalAfterGCMB),
      imageRequestsInitial:med(row=>row.standalone.imageRequestsInitial),imageRequestsAfterProducts:med(row=>row.standalone.imageRequestsAfterProducts),
      longTaskTotal:med(row=>row.standalone.longTaskTotal),longTaskTotalMs:med(row=>row.standalone.longTaskTotalMs),
      interactions:Object.fromEntries(Object.keys(set[0].standalone.interactions).map(key=>[key,{syncMs:med(row=>row.standalone.interactions[key].syncMs),cards:med(row=>row.standalone.interactions[key].cards),page:med(row=>Number(row.standalone.interactions[key].page)||0)}])),
      finalDomNodes:med(row=>row.standalone.final.domNodes)
    }
  };
});
const output={
  generatedBy:'quality/scripts/measure-directory-export.mjs',
  repository:repo,revision,dirty,exportVariant,iterations,
  environment:'Local headless Chromium 390x844 for standalone and 1440x900 for editor export, template 01, real visitor runtime, 128px locally generated PNG over loopback; 2 fresh-context iterations per tier',
  limitations:['Local desktop CPU/headless Chromium, not low-end phone or production network','128px loopback images, not real large-image decode/memory','JS heap peak is sampled with performance.memory during hooks, not native/GPU memory','The no-script static parse measurement counts parsed HTML DOM before the visitor runtime runs'],
  summary,rows
};
writeFileSync(out,JSON.stringify(output,null,2)+'\n','utf8');
console.log('OUT',out);
