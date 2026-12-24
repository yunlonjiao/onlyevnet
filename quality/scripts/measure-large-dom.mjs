// 55A local Chromium probe: real DOM/visitor runtime at synthetic event scales.
// Images are intentionally empty; this does not measure image decode/network.
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
import {createStaticServer} from './static-server.mjs';
process.env.NO_PROXY='127.0.0.1,localhost';
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const tiers=[['small-gathering',10,50],['small-only',50,300],['medium-only',150,1000],['large-only',300,3000],['extreme',500,10000]];
const withImages=process.argv.includes('--images');
const networkImages=process.argv.includes('--network-images');
const pageOnly=process.argv.includes('--page-only');
const imageData='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
const gifBytes=Buffer.from(imageData.split(',')[1],'base64');
const rows=[];
try{
  for(const [id,booths,products] of tiers){
    const state={templateId:'01-ip-only',eventName:'Large DOM probe',modules:{booths:true,guests:true},entryAnimation:{enabled:false},booths:[]};
    let p=0;
    for(let i=0;i<booths;i++){
      const take=Math.floor(products/booths)+(!i?(products%booths):0), list=[];
      for(let j=0;j<take;j++,p++)list.push({id:'p'+p,name:'Work '+p,price:'10',note:'note',tag:'tag',image:networkImages?'/__perf-img/'+p+'.gif':withImages?imageData:''});
      state.booths.push({id:'b'+i,no:'A'+i,name:'Booth '+i,logo:'',type:'circle',intro:'intro '.repeat(11),products:list});
    }
    const context=await browser.newContext({viewport:{width:390,height:844}});
    const page=await context.newPage();
    const imageRequests=[];
    if(networkImages)await page.route('**/__perf-img/**',route=>{imageRequests.push(route.request().url());return route.fulfill({status:200,contentType:'image/gif',body:gifBytes})});
    await page.goto(origin+'/studio/render.html');
    await page.evaluate(({key,state})=>localStorage.setItem(key,JSON.stringify(state)),{key:'oe-preview-state:01-ip-only:dom-'+id,state});
    const started=performance.now();
    await page.goto(origin+'/studio/preview.html?template=01-ip-only&project=dom-'+id);
    await page.locator('#pvLoading').waitFor({state:'hidden',timeout:120000});
    const frame=page.frameLocator('#previewFrame');
    await frame.locator('html').waitFor({state:'attached'});
    await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
    const wallMs=Math.round(performance.now()-started);
    const metrics=await frame.locator('body').evaluate(()=>{
      const d=document, all=d.querySelectorAll('*');
      const images=[...d.images];const mem=performance.memory?{usedJSHeapMB:Math.round(performance.memory.usedJSHeapSize/1048576),totalJSHeapMB:Math.round(performance.memory.totalJSHeapSize/1048576)}:null;
      return {domNodes:all.length,images:images.length,lazyImages:images.filter(i=>i.loading==='lazy').length,emptySrcImages:images.filter(i=>!i.getAttribute('src')).length,visibleSections:[...d.querySelectorAll('body section')].filter(s=>s.getBoundingClientRect().height>0).length,docHeight:Math.round(d.body.scrollHeight),heap:mem};
    });
    let pageOnlyMetrics=null;
    if(pageOnly){
      pageOnlyMetrics=await frame.locator('body').evaluate(async()=>{
        const box=document.querySelector('#booths .booth-directory-rich');
        box.dataset.directoryPageOnly='1';
        box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const images=[...document.images];
        return {domNodes:document.querySelectorAll('*').length,images:images.length,lazyImages:images.filter(i=>i.loading==='lazy').length,directoryCards:box.querySelectorAll('[data-directory-card]').length,visibleCards:[...box.querySelectorAll('[data-directory-card]')].filter(c=>!c.hidden).length};
      });
    }
    rows.push({tier:id,booths,products,inputBytes:Buffer.byteLength(JSON.stringify(state)),wallMs,...metrics,...(networkImages?{imageRequests:imageRequests.length}: {}),...(pageOnlyMetrics?{pageOnly:pageOnlyMetrics}: {})});
    console.log(id,JSON.stringify(rows.at(-1)));
    await context.close();
  }
}finally{await browser.close();server.closeAllConnections();server.close()}
writeFileSync(pageOnly?'tools/large-dom-page-only-probe.json':networkImages?'tools/large-dom-network-probe.json':withImages?'tools/large-dom-images-probe.json':'tools/large-dom-probe.json',JSON.stringify({generatedBy:'quality/scripts/measure-large-dom.mjs',environment:'Local headless Chromium 390x844 template01 preview, synthetic booths/products, '+(networkImages?'unique HTTP image URL per product served tiny GIF by route; counts actual image requests only, not realistic byte size':withImages?'inline 1x1 GIF data URI on every product (actual image decode coverage; not realistic byte sizes)':'image URLs empty; DOM/runtime only')+'; wall time includes local preview boot'+(pageOnly?'; pageOnly prototype enabled after baseline metrics via dataset flag':''),rows},null,2)+'\n','utf8');
