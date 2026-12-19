import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

for(const id of ['01-ip-only','02-scrapbook'])test(id+' falls back to large local storage when localStorage is full',async({page})=>{
  await page.goto('/studio/?template='+id+'&project=qa-storage-full');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('quota','QuotaExceededError')}});
  await field.click();
  await page.keyboard.type('X');
  await expect(page.locator('#saveState')).toHaveText('已保存到本机大存储');
  const name=await field.textContent();
  await expect.poll(()=>page.evaluate(async id=>{
    const {idbRead}=await import('/studio/editor/studio-storage.js');
    return (await idbRead('onlyevent-studio-v8:'+id+':qa-storage-full:iframe'))?.eventName;
  },id)).toBe(name);
  const pending=await page.evaluate(async id=>{
    const {pendingDraft}=await import('/studio/editor/studio-storage.js');
    return pendingDraft('onlyevent-studio-v8:'+id+':qa-storage-full:iframe');
  },id);
  expect(pending).toEqual({version:''});
  await page.reload();
  await expect(field).toHaveText(name);
});

test('opening a project waits for a slow IndexedDB draft before creating defaults',async({page})=>{
  await page.goto('/admin/');
  await page.evaluate(async()=>{
    const {idbWrite}=await import('/studio/editor/studio-storage.js');
    await idbWrite('onlyevent-studio-v8:01-ip-only:qa-slow-idb:iframe',
      {templateId:'01-ip-only',projectId:'qa-slow-idb',eventName:'延迟读取的活动'});
  });
  await page.addInitScript(()=>{
    const open=IDBFactory.prototype.open;
    IDBFactory.prototype.open=function(...args){
      const request=open.apply(this,args);
      const setter=Object.getOwnPropertyDescriptor(IDBRequest.prototype,'onsuccess').set;
      Object.defineProperty(request,'onsuccess',{set(callback){
        setter.call(request,event=>setTimeout(()=>callback.call(request,event),450));
      }});
      return request;
    };
  });
  await page.goto('/studio/?template=01-ip-only&project=qa-slow-idb');
  await expect(page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first()).toContainText('延迟读取的活动');
});

test('returning to admin drains a pending editor change without waiting for the timer',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=flush-on-return');
  const field=page.frameLocator('#liveFrame').locator('[data-oe-field="eventName"]').first();
  await expect(field).toHaveAttribute('contenteditable','true');
  await page.evaluate(()=>{
    const schedule=window.setTimeout;
    window.setTimeout=(fn,ms,...args)=>schedule(fn,ms===180?30000:ms,...args);
  });
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.insertText('返回时保存');
  await expect(page.locator('#projectEventName')).toHaveText('返回时保存');
  await page.locator('#backAdminBtn').click();
  await page.waitForURL('**/admin/');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('onlyevent-studio-v8:01-ip-only:flush-on-return:iframe')).eventName)).toBe('返回时保存');
});
