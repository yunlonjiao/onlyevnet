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
  const result={
    generatedBy:'quality/scripts/measure-mode-switch.mjs',capturedAt:new Date().toISOString(),
    environment:'Local headless Chromium, 390x844 mobile viewport, template01 default project, 3 runs',
    method:'wall time from OE_SET_MODE postMessage to preview runtime ready / edit body ready; handoff bytes captured at sessionStorage.setItem',
    toPreviewMsMedian:median(runs.map(run=>run.toPreviewMs)),
    toEditMsMedian:median(runs.map(run=>run.toEditMs)),
    handoffBytesMedian:median(runs.flatMap(run=>run.handoffs.map(item=>item.bytes))),
    runs
  };
  writeFileSync(out,JSON.stringify(result,null,2)+'\n','utf8');
  console.log('mode switch median',result.toPreviewMsMedian,result.toEditMsMedian,'ms; handoff',result.handoffBytesMedian,'bytes');
}finally{
  await browser.close();
  server.closeAllConnections();
  server.close();
}
