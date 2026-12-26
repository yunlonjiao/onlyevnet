// Round67I local weak-network probe: CDP latency/throughput applied only after
// the preview is ready, comparing original cards with 400px WebP cards.
// Chromium headless emulation is not real mobile radio/background behavior.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import http from 'node:http';
import path from 'node:path';
const originals=path.resolve('test-results/image-fixtures'),variants=path.resolve('test-results/image-variants');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});const rows=[];
async function throttledImageServer({latency,ratePerResponse}){
  const imageServer=http.createServer((req,res)=>{
    const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname.split('/').pop());
    let body;try{body=readFileSync(path.join(name.includes('_w400')?variants:originals,name))}catch{res.writeHead(404);return res.end()}
    res.writeHead(200,{'content-type':name.endsWith('.webp')?'image/webp':'image/jpeg','content-length':body.length,'cache-control':'no-store'});
    const interval=20,chunk=Math.max(1,Math.floor(ratePerResponse*interval/1000));let offset=0;
    const pump=()=>{if(offset>=body.length){res.end();return}const end=Math.min(body.length,offset+chunk);res.write(body.subarray(offset,end));offset=end;setTimeout(pump,interval)};
    setTimeout(pump,latency);
  });
  await new Promise(resolve=>imageServer.listen(0,'127.0.0.1',resolve));return{server:imageServer,origin:'http://127.0.0.1:'+imageServer.address().port};
}
async function run(scenario,{latency,downloadThroughput,uploadThroughput,count},mode){
  const project='weak-'+scenario+'-'+mode,key='oe-preview-state:01-ip-only:'+project,context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const page=await context.newPage(),pageErrors=[];let bytes=0,requestCount=0;
  page.on('pageerror',e=>pageErrors.push(e.message));
  const ratePerResponse=downloadThroughput/count,imgServer=await throttledImageServer({latency,ratePerResponse});
  await page.goto(origin+'/studio/render.html');
  await page.evaluate(async({key,count,mode,imgOrigin})=>{const mod=await import('/studio/templates/01-ip-only.js?v=weak-network'),s=structuredClone(mod.template01.defaults);s.entryAnimation={...s.entryAnimation,enabled:false};s.modules={...s.modules,booths:true};s.booths=[{id:'b1',no:'A01',name:'弱网测试',logo:'',type:'同人',intro:'',products:Array.from({length:count},(_,i)=>{const p={id:'p'+i,name:'弱网制品 '+i,tag:'tag',price:'10',note:'',image:imgOrigin+'/img/original_2000x3000.jpg?p='+i};if(mode==='variant')p.imageThumb=imgOrigin+'/img/original_2000x3000_w400.webp?p='+i;return p})}];localStorage.setItem(key,JSON.stringify(s))},{key,count,mode,imgOrigin:imgServer.origin});
  await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+project+'&oeDirectoryPageOnly=1');const frame=page.frameLocator('#previewFrame');
  await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());await page.waitForTimeout(60);bytes=0;requestCount=0;
  page.on('requestfinished',req=>{if(req.url().startsWith(imgServer.origin)){requestCount++;bytes+=readFileSync(path.join(req.url().includes('_w400')?variants:originals,new URL(req.url()).pathname.split('/').pop())).length}});
  const started=performance.now();await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const result=await frame.locator('body').evaluate(async()=>{const imgs=[...document.querySelectorAll('#booths .directory-product-card img')],errors=[];await Promise.all(imgs.map(async img=>{if(!img.complete)await new Promise(resolve=>{img.addEventListener('load',resolve,{once:true});img.addEventListener('error',resolve,{once:true})});if(!(img.complete&&img.naturalWidth>0))errors.push('load failed');else try{await img.decode()}catch(e){errors.push(e.name+': '+e.message)}}));return{count:imgs.length,loaded:imgs.filter(i=>i.complete&&i.naturalWidth>0).length,widths:[...new Set(imgs.map(i=>i.naturalWidth))],errors}});
  const wallMs=Math.round(performance.now()-started);await context.close();await new Promise(resolve=>imgServer.server.close(resolve));return{scenario,mode,count,latencyMs:latency,linkThroughputBytesPerSec:downloadThroughput,ratePerResponseBytesPerSec:ratePerResponse,requestCount,bytes,wallMs,result,pageErrors};
}
try{
  // Keep total bytes bounded so the probe completes on a developer host; the
  // original fixture is ~141KB/file while its decoded RGBA is ~24MB.
  const scenarios=[['4g-like',{latency:100,downloadThroughput:500*1024,uploadThroughput:250*1024,count:8}],['slow-3g',{latency:300,downloadThroughput:50*1024,uploadThroughput:20*1024,count:2}]];
  for(const [name,params] of scenarios)for(const mode of ['original','variant']){const row=await run(name,params,mode);rows.push(row);console.log(name,mode,'ms',row.wallMs,'bytes',row.bytes,'loaded',row.result.loaded+'/'+row.result.count,'errors',row.result.errors.length+row.pageErrors.length)}
  writeFileSync('tools/image-weak-network-probe.json',JSON.stringify({generatedBy:'quality/scripts/measure-weak-network.mjs',environment:'Local headless Chromium; images served by local HTTP throttled per-response (aggregate rate ≈ scenario bytes/sec), latency per response; not real mobile radio/CPU/background; 2000×3000 original vs 400px WebP; exact bytes per variant file',rows},null,2)+'\n');
}finally{await browser.close();server.closeAllConnections();server.close()}
