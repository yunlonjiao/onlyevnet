import {test,expect} from './fixtures.mjs';

const PROJECT='round67-render-mode-contract';
async function seed(page){
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=round67-render-mode'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'契约社团 '+i,logo:'',type:'同人',intro:'contract',street:'A',products:[{id:'p'+i+'a',name:'契约制品 '+i+' A',tag:'同人',price:'10',note:'',image:''},{id:'p'+i+'b',name:'契约制品 '+i+' B',tag:'同人',price:'12',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },'oe-preview-state:01-ip-only:'+PROJECT);
}
async function runMode(browser,origin,mode){
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  try{
    await context.addInitScript(enabled=>{window.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__=enabled},mode==='page-only');
    const page=await context.newPage();await seed(page);
    const flag=mode==='page-only'?'1':'0';
    await page.goto(origin+'/studio/preview.html?template=01-ip-only&project='+PROJECT+'&oeDirectoryPageOnly='+flag);
    const frame=page.frameLocator('#previewFrame');
    await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
    await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());
    const box=frame.locator('#booths .booth-directory-rich');
    const cards=frame.locator('#booths [data-directory-card][data-kind="booth"]'),visible=frame.locator('#booths [data-directory-card][data-kind="booth"]:visible');
    await expect(visible).toHaveCount(16);
    const perMode={boothsTotal:await cards.count()};
    if(mode==='full-dom'){expect(perMode.boothsTotal).toBe(100);expect(await frame.locator('#booth-b0').count()).toBe(1);expect(await frame.locator('#booth-b16').count()).toBe(1)}else{expect(perMode.boothsTotal).toBe(16);expect(await frame.locator('#booth-b0').count()).toBe(1);expect(await frame.locator('#booth-b16').count()).toBe(0)}
    const summary={};
    summary.boothFirstPage={first:await visible.first().getAttribute('data-booth-id'),last:await visible.last().getAttribute('data-booth-id')};
    await frame.locator('#booths .directory-pagination button[data-directory-page]:not([disabled])').last().click();
    await expect(box).toHaveAttribute('data-directory-page','2');await expect(visible).toHaveCount(16);
    perMode.boothsAfterFlip=await cards.count();
    summary.boothSecondPage={first:await visible.first().getAttribute('data-booth-id'),last:await visible.last().getAttribute('data-booth-id')};
    if(mode==='full-dom'){expect(perMode.boothsAfterFlip).toBe(100);await expect(frame.locator('#booth-b0')).toBeAttached();await expect(frame.locator('#booth-b0')).toBeHidden()}else{expect(perMode.boothsAfterFlip).toBe(16);expect(await frame.locator('#booth-b0').count()).toBe(0)}
    const search=frame.locator('#booths [data-directory-search]');await search.fill('契约社团 79');await expect(visible).toHaveCount(1);await expect(frame.locator('#booth-b79')).toBeVisible();
    summary.boothSearch=(await visible.evaluateAll(nodes=>nodes.map(n=>n.dataset.boothId)));
    perMode.boothSearchTotal=await cards.count();
    expect(perMode.boothSearchTotal).toBe(mode==='full-dom'?100:1);
    await search.fill('');await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
    const products=frame.locator('#booths [data-directory-card][data-kind="product"]'),visibleProducts=frame.locator('#booths [data-directory-card][data-kind="product"]:visible');
    await expect(visibleProducts).toHaveCount(20);
    perMode.productsTotal=await products.count();expect(perMode.productsTotal).toBe(mode==='full-dom'?200:20);
    summary.productFirstPage={first:await visibleProducts.first().getAttribute('data-product-id'),last:await visibleProducts.last().getAttribute('data-product-id')};
    await frame.locator('#booths .directory-pagination button[data-directory-page]:not([disabled])').last().click();
    await expect(box).toHaveAttribute('data-directory-page','2');await expect(visibleProducts).toHaveCount(20);
    perMode.productsAfterFlip=await products.count();expect(perMode.productsAfterFlip).toBe(mode==='full-dom'?200:20);
    summary.productSecondPage={first:await visibleProducts.first().getAttribute('data-product-id'),last:await visibleProducts.last().getAttribute('data-product-id')};
    await search.fill('契约制品 79 A');await expect(visibleProducts).toHaveCount(1);await expect(frame.locator('#booths [data-product-id="p79a"]')).toBeVisible();
    summary.productSearch=await visibleProducts.evaluateAll(nodes=>nodes.map(n=>n.dataset.productId));
    await search.fill('');
    const wish=frame.locator('#booths [data-product-id="p0a"] [data-wishlist-product]');await wish.evaluate(el=>el.click());
    await expect(wish).toHaveText('★ 已加入');await expect(frame.locator('#booths [data-wishlist-count]').first()).toHaveText('1');
    await frame.locator('#booths button[data-directory-saved]').evaluate(el=>el.click());await expect(visibleProducts).toHaveCount(1);await expect(frame.locator('#booths [data-product-id="p0a"]')).toBeVisible();
    summary.favoriteFilter=await visibleProducts.evaluateAll(nodes=>nodes.map(n=>n.dataset.productId));
    return {summary,perMode};
  }finally{await context.close()}
}
test('full DOM and page-only keep independent structural invariants and identical directory outcomes',async({page,browser})=>{
  await page.goto('/studio/render.html');const origin=new URL(page.url()).origin;
  const full=await runMode(browser,origin,'full-dom'),pageOnly=await runMode(browser,origin,'page-only');
  expect(pageOnly.summary).toEqual(full.summary);
  expect(full.summary).toEqual({
    boothFirstPage:{first:'b0',last:'b15'},boothSecondPage:{first:'b16',last:'b31'},boothSearch:['b79'],
    productFirstPage:{first:'p0a',last:'p9b'},productSecondPage:{first:'p10a',last:'p19b'},productSearch:['p79a'],favoriteFilter:['p0a']
  });
  expect(full.perMode).toEqual({boothsTotal:100,boothsAfterFlip:100,boothSearchTotal:100,productsTotal:200,productsAfterFlip:200});
  expect(pageOnly.perMode).toEqual({boothsTotal:16,boothsAfterFlip:16,boothSearchTotal:1,productsTotal:20,productsAfterFlip:20});
});
