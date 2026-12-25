// 64H: large-project probe for the dedicated 04 catalogue book.
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {writeFileSync} from 'node:fs';

const gif=Buffer.from('R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==','base64');
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--enable-precise-memory-info']});
const rows=[];
async function heapAfterGC(context,page){const cdp=await context.newCDPSession(page);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.collectGarbage');return Math.round((await cdp.send('Runtime.getHeapUsage')).usedSize/1048576*10)/10}
function state(booths,products){
  return {templateId:'04-creator-catalogue',eventName:'Catalogue Large',entryAnimation:{enabled:false},booths:Array.from({length:booths},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'画册社团 '+i,logo:'',type:'同人',intro:'intro',products:Array.from({length:Math.floor(products/booths)+(i===0?products%booths:0)},(_,j)=>({id:'p'+(i*Math.floor(products/booths)+j),name:'画册制品 '+i+'-'+j,tag:'tag',price:'10',note:'',image:'/__cat-img/'+i+'-'+j+'.gif'}))}))};
}
try{
  for(const [tier,booths,products] of [['medium-catalogue',150,1000],['large-catalogue',500,10000]]){
    const project='cat-large-'+tier;
    const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const page=await context.newPage();
    const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/__cat-img/**',route=>{requests.push(route.request().url());route.fulfill({status:200,contentType:'image/gif',body:gif})});
    await page.goto(origin+'/studio/render.html');
    const seeded=await page.evaluate(async({key,booths,products})=>{
      const mod=await import('/studio/templates/04-creator-catalogue.js?v=catalogue-large');const s=structuredClone(mod.template04.defaults);s.entryAnimation={...s.entryAnimation,enabled:false};
      s.booths=Array.from({length:booths},(_,i)=>{const take=Math.floor(products/booths)+(i===0?products%booths:0);return{id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'画册社团 '+i,logo:'',type:'同人',intro:'intro',products:Array.from({length:take},(_,j)=>({id:'p'+(i*Math.floor(products/booths)+j),name:'画册制品 '+i+'-'+j,tag:'tag',price:'10',note:'',image:'/__cat-img/'+i+'-'+j+'.gif'}))}});
      localStorage.setItem(key,JSON.stringify(s));return JSON.stringify(s).length;
    },{key:'oe-preview-state:04-creator-catalogue:'+project,booths,products});
    await page.goto(origin+'/studio/preview.html?template=04-creator-catalogue&project='+project);
    const frame=page.frameLocator('#previewFrame');
    await frame.locator('html').evaluate(el=>new Promise(resolve=>{if(el.dataset.oeVisitorReady==='1')resolve();else{const o=new MutationObserver(()=>{if(el.dataset.oeVisitorReady==='1'){o.disconnect();resolve()}});o.observe(el,{attributes:true})}}));
    await frame.locator('.cb-book .cb-page').first().waitFor({timeout:30000});
    await page.waitForTimeout(300);
    const initial=await frame.locator('body').evaluate(()=>({nodes:document.querySelectorAll('*').length,pages:document.querySelectorAll('.cb-page').length,count:document.querySelector('[data-catalogue-count]')?.textContent||'',works:document.querySelectorAll('[data-catalogue-product]').length}));
    const initialHeap=await heapAfterGC(context,page);
    await frame.locator('.cb-cover-badge').tap();
    await page.waitForTimeout(700);
    await frame.locator('.cb-book').evaluate(book=>book._oeCatalogueGoKind&&book._oeCatalogueGoKind('works'));
    await page.waitForTimeout(300);
    const works=await frame.locator('body').evaluate(()=>({nodes:document.querySelectorAll('*').length,pages:document.querySelectorAll('.cb-page').length,works:document.querySelectorAll('[data-catalogue-product]').length,count:document.querySelector('[data-catalogue-count]')?.textContent||''}));
    const beforeFlipHeap=await heapAfterGC(context,page);
    const next=frame.locator('[data-catalogue-step="1"]');let flips=0;
    for(let i=0;i<20;i++){await next.tap();await page.waitForTimeout(680);flips++}
    await page.waitForTimeout(200);
    const afterFlips=await frame.locator('body').evaluate(()=>({nodes:document.querySelectorAll('*').length,pages:document.querySelectorAll('.cb-page').length,works:document.querySelectorAll('[data-catalogue-product]').length,count:document.querySelector('[data-catalogue-count]')?.textContent||''}));
    const afterFlipHeap=await heapAfterGC(context,page);
    const requestCount=requests.length;
    await context.close();

    // Export the same large project from Studio and boot the standalone HTML.
    const editorContext=await browser.newContext({viewport:{width:1440,height:900}});const editor=await editorContext.newPage();const editorErrors=[];editor.on('pageerror',e=>editorErrors.push(e.message));
    await editor.route('**/__cat-img/**',route=>route.fulfill({status:200,contentType:'image/gif',body:gif}));
    await editor.goto(origin+'/studio/render.html');
    await editor.evaluate(async({key,booths,products})=>{const mod=await import('/studio/templates/04-creator-catalogue.js?v=catalogue-large');const s=structuredClone(mod.template04.defaults);s.entryAnimation={...s.entryAnimation,enabled:false};s.booths=Array.from({length:booths},(_,i)=>{const take=Math.floor(products/booths)+(i===0?products%booths:0);return{id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'画册社团 '+i,logo:'',type:'同人',intro:'intro',products:Array.from({length:take},(_,j)=>({id:'p'+(i*Math.floor(products/booths)+j),name:'画册制品 '+i+'-'+j,tag:'tag',price:'10',note:'',image:'/__cat-img/'+i+'-'+j+'.gif'}))}});localStorage.setItem(key,JSON.stringify(s))},{key:'onlyevent-studio-v8:04-creator-catalogue:'+project+':iframe',booths,products});
    await editor.goto(origin+'/studio/?template=04-creator-catalogue&project='+project);
    await editor.waitForFunction(()=>/editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot||''),undefined,{timeout:120000});
    const editorFrame=editor.frames().find(f=>f.url().includes('render.html'));await editorFrame.waitForSelector('.cb-book .cb-page',{state:'attached',timeout:120000});
    const exported=await editor.evaluate(()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('catalogue export timeout')),120000);addEventListener('message',e=>{if(e.data?.type!=='OE_EXPORT_HTML_RESULT')return;clearTimeout(timer);resolve(e.data.html)});document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin)}));
    await editorContext.close();
    const visitorContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});const visitor=await visitorContext.newPage();const visitorErrors=[];visitor.on('pageerror',e=>visitorErrors.push(e.message));
    await visitor.route('**/__cat-img/**',route=>route.fulfill({status:200,contentType:'image/gif',body:gif}));
    await visitor.setContent(exported);
    await visitor.waitForFunction(()=>document.documentElement.dataset.oeVisitorReady==='1',undefined,{timeout:120000});
    await visitor.locator('.cb-book .cb-page').first().waitFor({timeout:30000});
    await visitor.locator('.cb-cover-badge').click();await visitor.waitForTimeout(700);
    await visitor.locator('.cb-book').evaluate(book=>book._oeCatalogueGoKind&&book._oeCatalogueGoKind('works'));await visitor.waitForTimeout(250);
    const exportedState=await visitor.locator('body').evaluate(()=>({nodes:document.querySelectorAll('*').length,pages:document.querySelectorAll('.cb-page').length,works:document.querySelectorAll('[data-catalogue-product]').length}));
    const box=await visitor.locator('.cb-book').boundingBox();if(box){await visitor.touchscreen.tap(box.x+box.width*0.85,box.y+50);await visitor.waitForTimeout(700)}
    const exportedAfterTurn=await visitor.locator('body').evaluate(()=>({pages:document.querySelectorAll('.cb-page').length,count:document.querySelector('[data-catalogue-count]')?.textContent||''}));
    await visitorContext.close();
    rows.push({tier,booths,products,seededBytes:seeded,initial,initialHeapMB:initialHeap,works,beforeFlipHeapMB:beforeFlipHeap,flips,afterFlips,afterFlipHeapMB:afterFlipHeap,imageRequests:requestCount,errors,export:{htmlBytes:Buffer.byteLength(exported),state:exportedState,afterTurn:exportedAfterTurn,editorErrors,visitorErrors}});
    console.log(tier,JSON.stringify(rows.at(-1)));
  }
}finally{await browser.close();server.closeAllConnections();server.close()}
writeFileSync('tools/catalogue-large-probe.json',JSON.stringify({generatedBy:'quality/scripts/probe-catalogue-large.mjs',environment:'Local headless Chromium mobile 390x844 hasTouch; template04 dedicated catalogue book; 1px GIF image responses; medium and large data',rows},null,2)+'\n','utf8');
