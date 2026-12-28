import {test,expect} from './fixtures.mjs';

const PROJECT='v1-default-page-only';
async function seed(page){
  await page.goto('/studio/render.html');
  await page.evaluate(async ({key})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=v1-default-page-only'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};
    state.booths=Array.from({length:30},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'默认模式社团 '+i,logo:'',type:'同人',intro:'default',street:'A',products:[]}));
    localStorage.setItem(key,JSON.stringify(state));
  },{key:'oe-preview-state:01-ip-only:'+PROJECT});
}
async function open(browser,flag){
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage();await seed(page);
  await page.goto('/studio/preview.html?template=01-ip-only&project='+PROJECT+(flag===undefined?'':'&oeDirectoryPageOnly='+flag));
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());
  return {context,frame};
}

test('V1 page-only default opens without env, URL or global input; explicit URL opt-out keeps the fallback',async({browser})=>{
  const normal=await open(browser,undefined);
  try{
    expect(await normal.frame.locator('html').evaluate(()=>window.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__)).toBeUndefined();
    await expect(normal.frame.locator('#booths .booth-directory-rich')).toHaveAttribute('data-directory-page-only','1');
    await expect(normal.frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveCount(16);
    expect(await normal.frame.locator('#booth-b29').count()).toBe(0);
  }finally{await normal.context.close()}
  const fallback=await open(browser,'0');
  try{
    await expect(fallback.frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveCount(30);
    expect(await fallback.frame.locator('#booth-b29').count()).toBe(1);
  }finally{await fallback.context.close()}
});
