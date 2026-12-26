import {test,expect} from './fixtures.mjs';

async function exportHome(page){
  await page.goto('/studio/render.html');
  await page.evaluate(async()=>{const mod=await import('/studio/templates/01-ip-only.js?v=visitor-resilience'),s=structuredClone(mod.template01.defaults);Object.assign(s,{eventName:'无脚本推广测试',date:'2026-10-01',location:'上海世博展览馆',tagline:'活动基础内容在运行时不可用时仍应可读',ticketUrl:'https://example.com/tickets',ticketLinkLabel:'购买门票'});localStorage.setItem('onlyevent-studio-v8:01-ip-only:visitor-resilience:iframe',JSON.stringify(s))});
  await page.goto('/studio/?template=01-ip-only&project=visitor-resilience');
  await page.waitForFunction(()=>/editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot||''),undefined,{timeout:120000});
  const frame=page.frames().find(f=>f.url().includes('render.html'));await frame.waitForSelector('#loader',{state:'attached',timeout:120000});
  await expect(frame.locator('[data-oe-field="eventName"]').first()).toContainText('无脚本推广测试');
  return page.evaluate(()=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('export timeout')),120000);addEventListener('message',e=>{if(e.data?.type!=='OE_EXPORT_HTML_RESULT')return;clearTimeout(timer);resolve(e.data.html)});document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin)}));
}
async function expectVisibleCore(page,notice=''){
  await expect(page.locator('.hero h1')).toBeVisible();
  await expect(page.locator('body')).toContainText('无脚本推广测试');
  await expect(page.locator('body')).toContainText('2026-10-01');
  await expect(page.locator('body')).toContainText('上海世博展览馆');
  await expect(page.locator('body')).toContainText('活动基础内容在运行时不可用时仍应可读');
  await expect(page.locator('.ticket-purchase-link').first()).toHaveAttribute('href','https://example.com/tickets');
  await expect(page.locator('#loader')).toBeHidden();
  const layout=await page.evaluate(()=>({overflow:getComputedStyle(document.documentElement).overflowY,body:getComputedStyle(document.body).overflowY,hero:document.querySelector('.hero')?.style.getPropertyValue('--oe-hero-image-desktop')||''}));
  expect(layout.overflow).not.toBe('hidden');expect(layout.body).not.toBe('hidden');
  if(notice==='noscript')await expect(page.locator('[data-oe-noscript-note]')).toContainText('目录搜索、收藏与报名需要启用 JavaScript');
  if(notice==='boot')await expect(page.locator('#oe-boot-fallback-note')).toContainText('页面交互暂时不可用');
}

test('exported page keeps core event information readable with JavaScript disabled',async({page,browser})=>{
  const html=await exportHome(page);
  expect(html).toContain('<noscript><style>');
  expect(html).toContain('html.oe-entry-fallback #loader.loader');
  const context=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:false});
  try{const reader=await context.newPage();await reader.setContent(html,{waitUntil:'load'});await expectVisibleCore(reader,'noscript')}finally{await context.close()}
});

test('exported page recovers basic content when the visitor runtime throws before mount',async({page,browser})=>{
  const html=await exportHome(page);
  const broken=html.replace('var OnlyEventVisitor=','throw new Error("simulated visitor runtime failure");var OnlyEventVisitor=');
  expect(broken).not.toBe(html);
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try{
    const reader=await context.newPage(),errors=[];reader.on('pageerror',error=>errors.push(error.message));
    await reader.setContent(broken,{waitUntil:'load'});
    expect(await reader.locator('html').getAttribute('class')).not.toContain('oe-entry-fallback');
    await expect(reader.locator('html')).toHaveClass(/oe-entry-fallback/,{timeout:10000});
    await expect(reader.locator('html')).toHaveAttribute('data-oe-boot','fallback');
    await expectVisibleCore(reader,'boot');
    expect(errors.some(message=>message.includes('simulated visitor runtime failure'))).toBe(true);
  }finally{await context.close()}
});

test('a normally mounted runtime cancels the bounded fallback timer',async({page,browser})=>{
  const html=await exportHome(page);
  const context=await browser.newContext({viewport:{width:390,height:844}});
  try{
    const visitor=await context.newPage();await visitor.setContent(html,{waitUntil:'load'});
    await expect(visitor.locator('html')).toHaveAttribute('data-oe-visitor-ready','1',{timeout:15000});
    await expect(visitor.locator('html')).toHaveAttribute('data-oe-boot','ready');
    await visitor.waitForTimeout(6200);
    await expect(visitor.locator('html')).not.toHaveClass(/oe-entry-fallback/);
    await expect(visitor.locator('#loader')).toBeVisible();
  }finally{await context.close()}
});
