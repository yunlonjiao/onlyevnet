// 32B: full-load layout-shift baseline from navigation through visitor ready.
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';
process.env.NO_PROXY='127.0.0.1,localhost';
const server=createStaticServer();
server.listen(0,'127.0.0.1');
await new Promise(resolve=>server.once('listening',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true});
const templates={};
try{
  for(const id of OFFICIAL_TEMPLATE_IDS){
    const context=await browser.newContext({viewport:{width:390,height:844}});
    await context.addInitScript(()=>{
      window.__initialCls=0;
      new PerformanceObserver(list=>{for(const entry of list.getEntries())if(!entry.hadRecentInput)window.__initialCls+=entry.value})
        .observe({type:'layout-shift',buffered:true});
    });
    const page=await context.newPage();
    const started=Date.now();
    await page.goto(origin+'/studio/preview.html?template='+id+'&project=initial-cls-'+id);
    await page.locator('#pvLoading').waitFor({state:'hidden',timeout:15000});
    const frame=page.frames().find(candidate=>candidate!==page.mainFrame()&&candidate.url().includes('render.html'));
    await frame.waitForFunction(()=>document.documentElement.dataset.oeVisitorReady==='1',{timeout:30000});
    const readyMs=Date.now()-started;
    await page.waitForTimeout(800);
    const cls=await frame.evaluate(()=>window.__initialCls);
    templates[id]={cls:Number(cls.toFixed(4)),readyMs};
    console.log(id,templates[id]);
    await context.close();
  }
  writeFileSync('tools/visitor-initial-cls.json',JSON.stringify({
    generatedBy:'quality/scripts/measure-initial-cls.mjs',viewport:{width:390,height:844},
    note:'Local headless Chromium, from navigation through visitorReady +800ms; includes pre-ready layout shifts.',
    templates
  },null,2)+'\n','utf8');
}finally{
  await browser.close();
  server.closeAllConnections();
  server.close();
}
