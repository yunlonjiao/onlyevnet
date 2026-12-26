import {test,expect} from './fixtures.mjs';

async function exportHome(page,project){
  await page.goto('/studio/render.html');
  await page.evaluate(async({project})=>{const mod=await import('/studio/templates/01-ip-only.js?v=round67d-late'),s=structuredClone(mod.template01.defaults);Object.assign(s,{eventName:'迟到恢复测试',date:'2026-10-01',location:'上海世博展览馆',tagline:'运行时迟到时基础信息仍可读'});localStorage.setItem('onlyevent-studio-v8:01-ip-only:'+project+':iframe',JSON.stringify(s))},{project});
  await page.goto('/studio/?template=01-ip-only&project='+project);
  await page.waitForFunction(()=>/editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot||''),undefined,{timeout:120000});
  const frame=page.frames().find(f=>f.url().includes('render.html'));await frame.waitForSelector('#loader',{state:'attached',timeout:120000});
  await expect(frame.locator('[data-oe-field="eventName"]').first()).toContainText('迟到恢复测试');
  return page.evaluate(()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('export timeout')),120000);addEventListener('message',e=>{if(e.data?.type!=='OE_EXPORT_HTML_RESULT')return;clearTimeout(timer);resolve(e.data.html)});document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin)}));
}
function delayRuntime(html,delay){
  const marker='<script>var OnlyEventVisitor=',start=html.indexOf(marker);if(start<0)throw new Error('runtime script marker missing');
  const codeStart=start+'<script>'.length,end=html.indexOf('</script>',codeStart);if(end<0)throw new Error('runtime script end missing');
  return html.slice(0,start)+'<script>setTimeout(function(){'+html.slice(codeStart,end)+'},'+delay+');</script>'+html.slice(end+'</script>'.length);
}
async function measure(browser,html,delay){
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try{
    await context.addInitScript(()=>{window.__fallbackSeen=false;new MutationObserver(()=>{if(document.documentElement?.classList.contains('oe-entry-fallback'))window.__fallbackSeen=true}).observe(document,{subtree:true,attributes:true,attributeFilter:['class']})});
    const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    const started=Date.now();await page.setContent(delayRuntime(html,delay),{waitUntil:'load'});
    await expect(page.locator('html')).toHaveAttribute('data-oe-visitor-ready','1',{timeout:delay+15000});
    const readyAfterMs=Date.now()-started;
    if(delay<6000)await page.waitForTimeout(Math.max(0,6500-(Date.now()-started)));
    const state=await page.evaluate(()=>({fallbackSeen:window.__fallbackSeen,fallbackNow:document.documentElement.classList.contains('oe-entry-fallback'),boot:document.documentElement.dataset.oeBoot||'',loaderVisible:!!document.querySelector('#loader')&&getComputedStyle(document.querySelector('#loader')).display!=='none',fallbackNote:!!document.querySelector('#oe-boot-fallback-note'),pages:document.querySelectorAll('body .hero').length,overflow:getComputedStyle(document.documentElement).overflowY}));
    return{delay,readyAfterMs,...state,errors};
  }finally{await context.close()}
}
test('late visitor initialization never shows fallback before 6s and stays normal',async({page,browser})=>{
  const html=await exportHome(page,'round67d-early');
  const fast=await measure(browser,html,2000),nearBoundary=await measure(browser,html,5600);
  console.log('late-recovery',JSON.stringify([fast,nearBoundary]));
  expect(fast).toMatchObject({fallbackSeen:false,fallbackNow:false,boot:'ready',loaderVisible:true,errors:[]});
  expect(nearBoundary).toMatchObject({fallbackSeen:false,fallbackNow:false,boot:'ready',loaderVisible:true,errors:[]});
  // readyAfterMs includes Playwright setContent/document setup, so it can exceed
  // 6000ms even though the page's guard timer never fired (fallbackSeen=false).
});
test('visitor initialized after the 6s guard clears fallback, removes the hint and resumes interaction',async({page,browser})=>{
  const html=await exportHome(page,'round67d-late');
  const justLate=await measure(browser,html,6100),veryLate=await measure(browser,html,10000);
  console.log('late-recovery',JSON.stringify([justLate,veryLate]));
  for(const result of [justLate,veryLate]){
    expect(result.fallbackSeen).toBe(true);expect(result.fallbackNow).toBe(false);expect(result.boot).toBe('ready');expect(result.loaderVisible).toBe(true);expect(result.fallbackNote).toBe(false);expect(result.overflow).not.toBe('hidden');expect(result.errors).toEqual([]);expect(result.pages).toBe(1);
  }
});
