import {test,expect} from './fixtures.mjs';

test('page-only directory prototype keeps full search, tabs, wishlist and booth detail behavior',async({page})=>{
  const key='oe-preview-state:01-ip-only:page-only-prototype';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-prototype');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'原型社团 '+i,logo:'',type:'同人',intro:'介绍 '+i,products:[{id:'p'+i,name:'原型制品 '+i,tag:'测试',price:'¥10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/preview.html?template=01-ip-only&project=page-only-prototype');
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await frame.locator('a[data-page-link="booths"]').first().evaluate(el=>el.click());
  await expect(frame.locator('#booths')).toBeVisible();
  await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await frame.locator('#booths [data-directory-search]').fill('原型制品 77');
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
  const product=frame.locator('#booths [data-wishlist-product]');
  await product.click();
  await expect(product).toHaveText('★ 已加入');
  await expect(frame.locator('#booths [data-wishlist-count]')).toHaveText('1');
  await frame.locator('#booths [data-directory-search]').fill('');
  await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  const booth=frame.locator('#booths [data-directory-card][data-kind="booth"]').first();
  await booth.evaluate(el=>el.click());
  await expect(frame.locator('.oe-booth-detail')).toBeVisible();
  await frame.locator('.oe-booth-detail-close').click();
  const revealed=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich');
    const boothOk=getDirectoryController(box).reveal({view:'booths',id:'b99'});
    const booth=document.querySelector('#booth-b99');
    const productOk=getDirectoryController(box).reveal({view:'products',id:'p77'});
    const product=document.querySelector('[data-product-id="p77"]');
    return {boothOk,productOk,page:box.dataset.directoryPage,view:box.dataset.directoryView,boothId:booth?.id,productId:product?.dataset.productId,cards:box.querySelectorAll('[data-directory-card]').length};
  });
  expect(revealed).toEqual({boothOk:true,productOk:true,page:'4',view:'products',boothId:'booth-b99',productId:'p77',cards:20});
  await frame.locator('#booths button[data-directory-saved]').click();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
  await expect(frame.locator('#booths [data-directory-card][data-kind="product"]')).toHaveAttribute('data-product-id','p77');
  await frame.locator('#booths button[data-directory-saved]').click();
  await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
  await frame.locator('body').evaluate(async()=>{const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');getDirectoryController(document.querySelector('#booths .booth-directory-rich')).reveal({view:'booths',id:'b99'})});
  const wishBooth=frame.locator('#booth-b99 [data-favorite-booth]');
  await wishBooth.click();
  await expect(wishBooth).toHaveText('♥ 已收藏');
  await frame.locator('#booths button[data-directory-saved]').click();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(1);
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveAttribute('data-booth-id','b99');
});

test('page-only opt-in applies before the first directory paint and keeps only a data model',async({page})=>{
  const key='oe-preview-state:01-ip-only:page-only-first-paint';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-first-paint');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'首屏社团 '+i,logo:'',type:'同人',intro:'介绍 '+i,products:[{id:'p'+i,name:'首屏制品 '+i,tag:'测试',price:'¥10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/preview.html?template=01-ip-only&project=page-only-first-paint&oeDirectoryPageOnly=1');
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await frame.locator('a[data-page-link="booths"]').first().evaluate(el=>el.click());
  await expect(frame.locator('#booths')).toBeVisible();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  const model=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich'),source=getDirectoryController(box);
    return {pageOnly:box.dataset.directoryPageOnly,keys:Object.keys(source).sort(),booths:source.model.booths.length,products:source.model.products.length,productRecord:source.model.products[77],hasNodeStore:Object.hasOwn(box,'__oeDirectoryPagingStore'),modelHasMarkup:JSON.stringify(source.model).includes('<article')};
  });
  expect(model).toEqual({
    pageOnly:'1',keys:['destroy','getViewState','model','refresh','reveal'],booths:100,products:100,
    productRecord:{view:'products',index:77,boothId:'b77',productId:'p77',boothIndex:77,productIndex:0,street:'A 区',search:'首屏制品 77 测试'},
    hasNodeStore:false,modelHasMarkup:false
  });
  expect(await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich'),controller=getDirectoryController(box);
    return !('__oeDirectorySource' in box)&&!('__oeDirectoryReveal' in box)&&!!controller&&Object.keys(controller).sort().join(',')==='destroy,getViewState,model,refresh,reveal';
  })).toBe(true);
});

test('page-only editor prototype reveals last-page booth and preserves inline editability after rerender',async({page,browser})=>{
  const key='onlyevent-studio-v8:01-ip-only:iframe';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-editor-prototype');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'编辑社团 '+i,logo:'',type:'同人',intro:'介绍 '+i,products:[{id:'p'+i,name:'编辑制品 '+i,tag:'测试',price:'¥10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/');
  await expect(page.locator('html')).toHaveAttribute('data-oe-boot',/editor-ready|renderer-ready/,{timeout:10000});
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths')).toBeVisible();
  await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  expect(await frame.locator('body').evaluate(async()=>{const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');return getDirectoryController(document.querySelector('#booths .booth-directory-rich')).reveal({view:'booths',id:'b99'})})).toBe(true);
  await expect(frame.locator('#booth-b99')).toBeAttached();
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(4);
  const field=frame.locator('[data-oe-field="booths.99.name"]');
  await expect(field).toHaveAttribute('contenteditable','true');
  await field.fill('末页社团已修改');
  await expect(field).toHaveText('末页社团已修改');
  await expect(frame.locator('[data-oe-field="booths.99.name"]')).toHaveText('末页社团已修改');
  await expect(frame.locator('#booth-b99')).toBeAttached();
  expect(await frame.locator('body').evaluate(async()=>{const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');return getDirectoryController(document.querySelector('#booths .booth-directory-rich')).reveal({view:'products',id:'p99'})})).toBe(true);
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p99"]')).toBeAttached();
  const exported=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  // Gated exports carry only the first static directory page; the full snapshot
  // stays in the runtime payload and powers the remaining pages on demand.
  expect(exported.match(/data-product-id="p/g)||[]).toHaveLength(0);
  expect(exported.match(/id="booth-b/g)||[]).toHaveLength(16);
  expect(exported).toContain('data-directory-page-only="1"');
  expect(exported).toContain('编辑制品 99');
  expect(exported).toContain('末页社团已修改');
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p99"]')).toBeAttached();
  expect(await frame.locator('body').evaluate(()=>document.querySelector('#booths .booth-directory-rich').dataset.directoryView)).toBe('products');
  const visitor=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];visitor.on('pageerror',error=>errors.push(error.message));
  try{
    await visitor.route('**/page-only-export-check.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:exported}));
    await visitor.goto(new URL('/page-only-export-check.html',page.url()).href);
    await expect(visitor.locator('.hero')).toBeVisible({timeout:15000});
    await visitor.locator('a[data-page-link="booths"]').first().evaluate(el=>el.click());
    // The gated flag is part of the exported snapshot, so the standalone page
    // also keeps only the current directory page while retaining all data.
    await expect(visitor.locator('#booths [data-directory-card]')).toHaveCount(16);
    await visitor.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
    await expect(visitor.locator('#booths [data-directory-card]')).toHaveCount(20);
    await visitor.locator('#booths [data-directory-search]').fill('编辑制品 99');
    await expect(visitor.locator('#booths [data-directory-card]')).toHaveCount(1);
    await expect(visitor.locator('#booths [data-directory-card][data-product-id="p99"]')).toBeAttached();
    await visitor.locator('#booths [data-wishlist-product]').click();
    await expect(visitor.locator('#booths [data-wishlist-product]')).toHaveText('★ 已加入');
    await expect(visitor.locator('#booths [data-wishlist-count]')).toHaveText('1');
    const standaloneDirectory=await visitor.locator('body').evaluate(()=>{
      const box=document.querySelector('#booths .booth-directory-rich');
      return {offDomSource:!('__oeDirectorySource' in box),offDomReveal:!('__oeDirectoryReveal' in box),hasNodeStore:Object.hasOwn(box,'__oeDirectoryPagingStore')};
    });
    expect(standaloneDirectory).toEqual({offDomSource:true,offDomReveal:true,hasNodeStore:false});
  }finally{await visitor.close()}
  expect(errors).toEqual([]);
});

test('page-only editor sidebar selection reveals an off-page booth and its product',async({page})=>{
  const key='onlyevent-studio-v8:01-ip-only:iframe';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-sidebar-reveal');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:100},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(3,'0'),name:'侧栏社团 '+i,logo:'',type:'同人',intro:'介绍 '+i,products:[{id:'p'+i,name:'侧栏制品 '+i,tag:'测试',price:'¥10',note:'',image:''}]}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  await expect(frame.locator('#booths [data-directory-search]')).toBeVisible();
  await frame.locator('body').evaluate(()=>{
    const box=document.querySelector('#booths .booth-directory-rich');box.dataset.directoryPageOnly='1';
    box.querySelector('[data-directory-search]').dispatchEvent(new Event('input',{bubbles:true}));
  });
  await expect(frame.locator('#booths [data-directory-card]')).toHaveCount(16);
  await page.locator('[data-page-content-manager="booths"]').click();
  await page.locator('#contentListPanel [data-open-item="99"]').click();
  await expect(page.locator('#inspector [data-key="name"]')).toHaveValue('侧栏社团 99');
  await expect(frame.locator('#booths [data-directory-card][data-kind="booth"]')).toHaveCount(4);
  await expect(frame.locator('#booth-b99')).toBeAttached();
  await expect(frame.locator('[data-oe-field="booths.99.name"]')).toHaveText('侧栏社团 99');

  await page.locator('#inspector [data-booth-products-manage]').click();
  await page.locator('#inspector [data-booth-product-open="0"]').click();
  await expect(page.locator('#inspector [data-direct-product-key="name"]')).toHaveValue('侧栏制品 99');
  await expect(frame.locator('#booths [data-directory-card][data-kind="product"]')).toHaveCount(20);
  await expect(frame.locator('#booths [data-directory-card][data-product-id="p99"]')).toBeAttached();
  await expect(frame.locator('[data-oe-field="booths.99.products.0.name"]')).toHaveText('侧栏制品 99');
});

test('page-only cross-page reveal handles the last, previous and filtered 10000-product targets with one match pass',async({page})=>{
  const key='oe-preview-state:01-ip-only:page-only-query-boundaries';
  await page.goto('/studio/render.html');
  await page.evaluate(async key=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=page-only-query-boundaries');
    const state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};
    state.booths=Array.from({length:500},(_,i)=>({id:'b'+i,no:'A'+String(i+1).padStart(4,'0'),name:'边界社团 '+i,logo:'',type:'同人',intro:'介绍',products:Array.from({length:20},(_,j)=>({id:'p'+(i*20+j),name:'边界制品 '+(i*20+j),tag:'测试',price:'¥10',note:'',image:''}))}));
    localStorage.setItem(key,JSON.stringify(state));
  },key);
  await page.goto('/studio/preview.html?template=01-ip-only&project=page-only-query-boundaries&oeDirectoryPageOnly=1');
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  const last=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich');
    const ok=getDirectoryController(box).reveal({view:'products',id:'p9999'});
    return {ok,page:box.dataset.directoryPage,view:box.dataset.directoryView,cards:box.querySelectorAll('[data-directory-card]').length,first:box.querySelector('[data-directory-card]')?.dataset.productId,last:box.querySelector('[data-directory-card]:last-child')?.dataset.productId};
  });
  expect(last).toEqual({ok:true,page:'500',view:'products',cards:20,first:'p9980',last:'p9999'});
  const beforeLast=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich');
    const ok=getDirectoryController(box).reveal({view:'products',id:'p9979'});
    return {ok,page:box.dataset.directoryPage,cards:box.querySelectorAll('[data-directory-card]').length,target:!!box.querySelector('[data-directory-card][data-product-id="p9979"]')};
  });
  expect(beforeLast).toEqual({ok:true,page:'499',cards:20,target:true});
  const filtered=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich'),input=box.querySelector('[data-directory-search]');
    input.value='边界制品 9999';input.dispatchEvent(new Event('input',{bubbles:true}));
    const before={page:box.dataset.directoryPage,cards:box.querySelectorAll('[data-directory-card]').length};
    const controller=getDirectoryController(box);
    const filteredOut=controller.reveal({view:'products',id:'p0'});
    const missing=controller.reveal({view:'products',id:'missing-id'});
    return {before,filteredOut,missing,page:box.dataset.directoryPage,query:input.value,cards:box.querySelectorAll('[data-directory-card]').length};
  });
  expect(filtered).toEqual({before:{page:'1',cards:1},filteredOut:false,missing:false,page:'1',query:'边界制品 9999',cards:1});
  const reset=await frame.locator('body').evaluate(async()=>{
    const {getDirectoryController}=await import('/studio/renderer/directory-controller.js');
    const box=document.querySelector('#booths .booth-directory-rich'),input=box.querySelector('[data-directory-search]');
    const ok=getDirectoryController(box).reveal({view:'products',id:'p9999',reset:true});
    return {ok,page:box.dataset.directoryPage,query:input.value,cards:box.querySelectorAll('[data-directory-card]').length,target:!!box.querySelector('[data-directory-card][data-product-id="p9999"]')};
  });
  expect(reset).toEqual({ok:true,page:'500',query:'',cards:20,target:true});
});
