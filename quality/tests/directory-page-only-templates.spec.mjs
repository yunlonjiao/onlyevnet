import {test,expect} from './fixtures.mjs';

for(const id of ['01-ip-only','02-scrapbook','03-creator-market']){
  test(id+' keeps its directory behavior when page-only is opted in from first paint',async({page})=>{
    const key='oe-preview-state:'+id+':page-only-acceptance';
    await page.goto('/studio/render.html');
    const state=await page.evaluate(async({id})=>{
      const mod=await import('/studio/templates/'+id+'.js?v=page-only-acceptance');
      const template=Object.values(mod)[0],s=structuredClone(template.defaults);
      s.entryAnimation={...s.entryAnimation,enabled:false};s.modules={...s.modules,booths:true};
      s.booths=Array.from({length:40},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'八模板社团 '+i,logo:'',type:'circle',intro:'intro',products:[{id:'p'+i+'a',name:'八模板制品 '+i+' A',tag:'tag',price:'10',note:'',image:''},{id:'p'+i+'b',name:'八模板制品 '+i+' B',tag:'tag',price:'10',note:'',image:''}]}));
      return s;
    },{id});
    await page.evaluate(({id,state})=>localStorage.setItem('oe-preview-state:'+id+':page-only-acceptance',JSON.stringify(state)),{id,state});
    await page.goto('/studio/preview.html?template='+id+'&project=page-only-acceptance&oeDirectoryPageOnly=1');
    const frame=page.frameLocator('#previewFrame');
    await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
    await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());
    await expect(frame.locator('#booths')).toBeVisible();
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
    const start=await frame.locator('body').evaluate(async()=>{
      const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
      const box=document.querySelector('#booths .booth-directory-rich'),controller=getDirectoryController(box);
      return {pageOnly:box.dataset.directoryPageOnly,view:box.dataset.directoryView,page:box.dataset.directoryPage,booths:controller.model.booths.length,products:controller.model.products.length,hasNodeStore:Object.hasOwn(box,'__oeDirectoryPagingStore')};
    });
    expect(start).toEqual({pageOnly:'1',view:'booths',page:'1',booths:40,products:80,hasNodeStore:false});

    await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
    await frame.locator('#booths [data-directory-search]').fill('八模板制品 39 B');
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
    await expect(frame.locator('#booths [data-directory-card][data-product-id="p39b"]')).toBeAttached();
    await frame.locator('#booths [data-wishlist-product]').click();
    await expect(frame.locator('#booths [data-wishlist-product]')).toHaveText('★ 已加入');
    await expect(frame.locator('#booths [data-wishlist-count]')).toHaveText('1');
    await frame.locator('#booths button[data-directory-saved]').click();
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
    await expect(frame.locator('#booths [data-directory-card][data-kind="product"]')).toHaveAttribute('data-product-id','p39b');
    await frame.locator('#booths button[data-directory-saved]').click();
    await frame.locator('#booths [data-directory-search-clear]').evaluate(el=>el.click());
    await expect(frame.locator('#booths [data-directory-search]')).toHaveValue('');

    await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
    expect(await frame.locator('body').evaluate(async()=>{const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');return getDirectoryController(document.querySelector('#booths .booth-directory-rich')).reveal({view:'booths',id:'b39'})})).toBe(true);
    await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(8);
    await expect(frame.locator('#booth-b39')).toBeAttached();
    await frame.locator('#booth-b39').evaluate(el=>el.click());
    await expect(frame.locator('.oe-booth-detail')).toBeVisible();
    await frame.locator('.oe-booth-detail-close').click();
    await expect(frame.locator('.oe-booth-detail')).not.toBeVisible();
  });
}

test('03 creator market keeps street filtering across pages and tabs under page-only',async({page})=>{
  const key='onlyevent-studio-v8:03-creator-market:iframe';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/03-creator-market.js?v=page-only-street');
    const state=structuredClone(mod.template03.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:40},(_,i)=>({id:'b'+i,no:(i<20?'A':'B')+String(i+1).padStart(3,'0'),name:'街区社团 '+i,logo:'',type:'circle',intro:'intro',products:[{id:'p'+i+'a',name:'街区制品 '+i+' A',tag:'tag',price:'10',note:'',image:''},{id:'p'+i+'b',name:'街区制品 '+i+' B',tag:'tag',price:'10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/?template=03-creator-market');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-search]')).toBeVisible();
  await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  await expect(frame.locator('#booths [data-directory-card] .cm-booth-street').first()).toHaveText('A 区');

  const streetPick=async name=>frame.locator('#booths [data-street-pick="'+name+'"]').evaluate(el=>el.click());
  await streetPick('A 区');
  await expect(frame.locator('#booths .booth-directory-rich')).toHaveAttribute('data-directory-street-filter','A 区');
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  await frame.locator('#booths button[data-directory-page]:not([disabled])').click();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(4);
  const remaining=await frame.locator('#booths [data-directory-card]').evaluateAll(cards=>cards.map(card=>card.dataset.boothId));
  expect(remaining).toEqual(['b16','b17','b18','b19']);

  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p0a"]')).toBeAttached();
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p9b"]')).toBeAttached();
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p20a"]')).toHaveCount(0);
  await frame.locator('#booths button[data-directory-page]:not([disabled])').click();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p10a"]')).toBeAttached();
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p20a"]')).toHaveCount(0);

  await streetPick('');
  await expect(frame.locator('#booths .booth-directory-rich')).toHaveAttribute('data-directory-street-filter','');
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p0a"]')).toBeAttached();
});
