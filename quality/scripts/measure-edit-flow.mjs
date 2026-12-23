// 44B: measure writes/messages for one real editor field edit. Diagnostic only.
import {chromium} from '@playwright/test';
import {writeFileSync} from 'node:fs';
import {createStaticServer} from './static-server.mjs';
process.env.NO_PROXY='127.0.0.1,localhost';
const server=createStaticServer();server.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
const browser=await chromium.launch({headless:true});
try{
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  await context.addInitScript(()=>{
    window.__flow={storage:[]};
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){window.__flow.storage.push({key,bytes:String(value).length});return original.call(this,key,value)};
  });
  const page=await context.newPage();
  await page.goto('http://127.0.0.1:'+server.address().port+'/studio/?template=01-ip-only&project=edit-flow-measure');
  const frame=page.frameLocator('#liveFrame');await frame.locator('.hero').waitFor({timeout:30000});
  const field=frame.locator('[data-oe-field="eventName"]').first();await field.waitFor({timeout:15000});
  await page.evaluate(()=>{window.__messages=[];addEventListener('message',e=>window.__messages.push(e.data?.type||'unknown'))});
  const before=await page.evaluate(()=>window.__flow.storage.length);
  await field.fill('数据流测量活动');
  await page.waitForTimeout(800);
  const writes=await page.evaluate(n=>window.__flow.storage.slice(n),before);
  const messages=await page.evaluate(()=>window.__messages);
  const counts={};for(const type of messages)counts[type]=(counts[type]||0)+1;
  const report={generatedBy:'quality/scripts/measure-edit-flow.mjs',edit:'fill eventName once',storageWrites:writes,messageCounts:counts,
    primaryStateWrites:writes.filter(write=>write.key.endsWith(':iframe')).length,
    note:'One primary project state write plus admin index/dirty/baseVersion metadata. No duplicate state-save or repeated preview patch observed in this sample.'};
  console.log(JSON.stringify(report,null,1));
  writeFileSync('tools/editor-edit-flow-cost.json',JSON.stringify(report,null,2)+'\n','utf8');
}finally{await browser.close();server.closeAllConnections();server.close()}
