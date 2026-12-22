// 25A: local Chromium measurement of the current iframe-reload mode handoff.
// Usage: node quality/scripts/measure-mode-switch.mjs [--out tools/visitor-mode-switch-cost.json]
import path from 'node:path';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';

process.env.NO_PROXY='127.0.0.1,localhost';
const here=path.dirname(fileURLToPath(import.meta.url));
let out=path.resolve(here,'../../tools/visitor-mode-switch-cost.json');
for(let i=2;i<process.argv.length;i++)if(process.argv[i]==='--out')out=path.resolve(process.argv[++i]);
const server=createStaticServer(path.resolve(here,'../..'));
server.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const ready=async(page,mode)=>{
  await page.waitForFunction(mode=>{
    const doc=document.querySelector('#liveFrame')?.contentDocument;
    if(!doc?.documentElement)return false;
    if(mode==='preview')return doc.documentElement.classList.contains('oe-preview')&&doc.documentElement.dataset.oeVisitorReady==='1';
    return doc.documentElement.classList.contains('oe-edit')&&doc.body?.dataset.oeReady==='1';
  },mode,{timeout:30000});
};
try{
  const runs=[];
  for(let run=0;run<3;run++){
    const context=await browser.newContext({viewport:{width:390,height:844}});
    await context.addInitScript(()=>{
      const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='oe-frame-mode-switch-v1'){
          let info={bytes:new TextEncoder().encode(String(value)).length};
          try{
            const handoff=JSON.parse(value);
            info={...info,mode:handoff.mode,page:handoff.page,scrollY:handoff.scrollY,
              stateKeys:Object.keys(handoff.state||{}).length,hasEditContext:!!handoff.editContext};
          }catch{}
          parent.postMessage({type:'OE_MODE_SWITCH_HANDOFF',info},location.origin);
        }
        return original.call(this,key,value);
      };
    });
    const page=await context.newPage();
    await page.goto(origin+'/studio/?template=01-ip-only&project=mode-switch-cost');
    await page.frameLocator('#liveFrame').locator('.hero').waitFor({state:'visible',timeout:30000});
    await page.frameLocator('#liveFrame').locator('[data-oe-field][contenteditable="true"]').first().waitFor({state:'attached',timeout:30000});
    await page.evaluate(()=>{window.__oeModeMeasure=[];addEventListener('message',event=>{if(event.data?.type==='OE_MODE_SWITCH_HANDOFF')window.__oeModeMeasure.push(event.data.info)})});
    await page.frameLocator('#liveFrame').locator('body').evaluate(()=>{
      const el=[...document.querySelectorAll('[data-oe-field][contenteditable="true"]')].find(node=>node.firstChild?.length>=4);
      el?.focus();
    });
    const toPreviewStart=performance.now();
    await page.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'preview'},location.origin));
    await ready(page,'preview');
    const toPreviewMs=Math.round(performance.now()-toPreviewStart);
    const fromPreviewStart=performance.now();
    await page.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'edit'},location.origin));
    await ready(page,'edit');
    const toEditMs=Math.round(performance.now()-fromPreviewStart);
    const metrics=await page.evaluate(()=>window.__oeModeMeasure);
    runs.push({toPreviewMs,toEditMs,handoffs:metrics});
    console.log('run',run+1,JSON.stringify(runs.at(-1)));
    await context.close();
  }
  const template=Object.values(await import('../../studio/templates/01-ip-only.js'))[0];
  const largeState=structuredClone(template.defaults);
  for(let i=0;i<4000;i++)largeState.booths.push({
    ...structuredClone(largeState.booths[i%Math.max(1,largeState.booths.length)]),
    id:'large-booth-'+i,no:'L'+String(i).padStart(4,'0'),name:'Large Booth '+i,intro:'x'.repeat(1500),products:[]
  });
  const largeChars=JSON.stringify(largeState).length;
  const largeContext=await browser.newContext({viewport:{width:390,height:844}});
  await largeContext.addInitScript(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='oe-frame-mode-switch-v1')parent.postMessage({type:'OE_MODE_SWITCH_HANDOFF',info:{bytes:new TextEncoder().encode(String(value)).length}},location.origin);
      return original.call(this,key,value);
    };
  });
  const largePage=await largeContext.newPage();
  const largeWarnings=[];
  largePage.on('console',message=>{
    if((message.type()==='warning'||message.type()==='error')&&/OnlyEvent|Quota|quota/.test(message.text()))largeWarnings.push(message.text().slice(0,300));
  });
  const largeKey='onlyevent-studio-v8:01-ip-only:mode-switch-large:iframe';
  await largePage.goto(origin+'/studio/render.html');
  await largePage.evaluate(async ({key,state})=>{
    await new Promise((resolve,reject)=>{
      const request=indexedDB.open('onlyevent-studio',1);
      request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('projects'))request.result.createObjectStore('projects')};
      request.onsuccess=()=>{
        const tx=request.result.transaction('projects','readwrite');
        tx.objectStore('projects').put({value:state,savedAt:Date.now()},key);
        tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);
      };
      request.onerror=()=>reject(request.error);
    });
  },{key:largeKey,state:largeState});
  await largePage.goto(origin+'/studio/?template=01-ip-only&project=mode-switch-large');
  await largePage.frameLocator('#liveFrame').locator('.hero').waitFor({state:'visible',timeout:30000});
  await largePage.evaluate(()=>{window.__oeModeMeasure=[];addEventListener('message',event=>{if(event.data?.type==='OE_MODE_SWITCH_HANDOFF')window.__oeModeMeasure.push(event.data.info)})});
  const largeStart=performance.now();
  let largeResult={ok:false};
  try{
    await largePage.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'preview'},location.origin));
    await ready(largePage,'preview');
    largeResult={ok:true,toPreviewMs:Math.round(performance.now()-largeStart)};
    const backStart=performance.now();
    await largePage.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'edit'},location.origin));
    await ready(largePage,'edit');
    largeResult.toEditMs=Math.round(performance.now()-backStart);
  }catch(error){
    largeResult={ok:false,toPreviewMs:Math.round(performance.now()-largeStart),error:String(error?.message||error)};
  }
  largeResult.handoffs=await largePage.evaluate(()=>window.__oeModeMeasure);
  largeResult.storedSessionChars=await largePage.evaluate(()=>{
    try{return sessionStorage.getItem('oe-frame-mode-switch-v1')?.length||0}catch{return -1}
  });
  largeResult.stillEdit=await largePage.frameLocator('#liveFrame').locator('html').evaluate(el=>el.classList.contains('oe-edit')).catch(()=>null);
  largeResult.warnings=largeWarnings;
  largeResult.stateChars=largeChars;
  largeResult.stateSource='indexeddb';
  console.log('large project',JSON.stringify(largeResult));
  await largeContext.close();
  const result={
    generatedBy:'quality/scripts/measure-mode-switch.mjs',capturedAt:new Date().toISOString(),
    environment:'Local headless Chromium, 390x844 mobile viewport, template01 default project, 3 runs',
    method:'wall time from OE_SET_MODE postMessage to preview runtime ready / edit body ready; handoff bytes captured at sessionStorage.setItem',
    toPreviewMsMedian:median(runs.map(run=>run.toPreviewMs)),
    toEditMsMedian:median(runs.map(run=>run.toEditMs)),
    handoffBytesMedian:median(runs.flatMap(run=>run.handoffs.map(item=>item.bytes))),
    runs,largeProject:largeResult
  };
  writeFileSync(out,JSON.stringify(result,null,2)+'\n','utf8');
  console.log('mode switch median',result.toPreviewMsMedian,result.toEditMsMedian,'ms; handoff',result.handoffBytesMedian,'bytes');
}finally{
  await browser.close();
  server.closeAllConnections();
  server.close();
}
