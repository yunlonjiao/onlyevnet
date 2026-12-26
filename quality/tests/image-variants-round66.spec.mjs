import {test,expect} from './fixtures.mjs';

const dataImage=(page,width,height,color)=>page.evaluate(({width,height,color})=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,width,height);return canvas.toDataURL('image/png')},{width,height,color});

test('product cards can use a thumbnail while the visitor lightbox still opens the original with legacy fallback',async({page})=>{
  const project='round66-variant-render',key='oe-preview-state:01-ip-only:'+project;
  const original1=await dataImage(page,1200,1600,'#cc4466'),thumb1=await dataImage(page,400,533,'#44aa66'),original2=await dataImage(page,1200,1600,'#3355cc'),original3=await dataImage(page,1600,900,'#ee8822'),same=await dataImage(page,800,800,'#996633');
  const failedRequests={thumb2:0,thumb4:0,original4:0};
  await page.route('**/missing-round66-thumb-p2.svg',route=>{failedRequests.thumb2++;return route.fulfill({status:404,body:''})});
  await page.route('**/missing-round66-thumb-p4.svg',route=>{failedRequests.thumb4++;return route.fulfill({status:404,body:''})});
  await page.route('**/missing-round66-original-p4.svg',route=>{failedRequests.original4++;return route.fulfill({status:404,body:''})});
  await page.goto('/studio/render.html');
  await page.evaluate(async({key,original1,thumb1,original2,original3,same})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=round66-variant-render'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};
    state.booths=[{id:'b1',no:'A01',name:'缩略图测试社团',logo:'',type:'同人',intro:'intro',products:[
      {id:'p1',name:'缩略图与原图分离',tag:'周边',price:'10',note:'',image:original1,imageThumb:thumb1},
      {id:'p2',name:'缩略图缺失回退',tag:'周边',price:'15',note:'',image:original2,imageThumb:'/missing-round66-thumb-p2.svg'},
      {id:'p3',name:'历史项目仅原图',tag:'周边',price:'20',note:'',image:original3},
      {id:'p4',name:'缩略图原图同时失效',tag:'周边',price:'25',note:'',image:'/missing-round66-original-p4.svg',imageThumb:'/missing-round66-thumb-p4.svg'},
      {id:'p5',name:'缩略图与原图同URL',tag:'周边',price:'30',note:'',image:same,imageThumb:same}
    ]}];
    localStorage.setItem(key,JSON.stringify(state));
  },{key,original1,thumb1,original2,original3,same});
  await page.goto('/studio/preview.html?template=01-ip-only&project='+project);
  const frame=page.frameLocator('#previewFrame');
  await expect.poll(()=>frame.locator('html').evaluate(el=>el.dataset.oeVisitorReady)).toBe('1');
  await frame.locator('a[data-page-link="booths"]:visible').first().evaluate(el=>el.click());
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  const card=id=>frame.locator('#booths [data-product-id="'+id+'"]');
  const p1=card('p1');
  await expect.poll(()=>p1.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(400);
  expect(await p1.locator('img').getAttribute('src')).toBe(thumb1);
  expect(await p1.locator('[data-product-lightbox]').getAttribute('data-product-lightbox')).toBe(original1);
  expect(await p1.locator('[data-product-zoom]').getAttribute('data-product-zoom')).toBe(original1);
  await expect(p1.locator('img')).toHaveJSProperty('naturalHeight',533);

  const p2=card('p2');
  await expect.poll(()=>p2.locator('img').evaluate(img=>img.dataset.fallbackTried==='1'&&img.complete&&img.naturalWidth)).toBe(1200);
  expect(await p2.locator('img').getAttribute('src')).toBe(original2);
  expect(await p2.locator('img').getAttribute('data-fallback-src')).toBe(original2);
  await expect(p2.locator('img')).toBeVisible();

  const p3=card('p3');
  await expect.poll(()=>p3.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(1600);
  expect(await p3.locator('img').getAttribute('src')).toBe(original3);
  expect(await p3.locator('img').getAttribute('data-fallback-src')).toBeNull();

  const p4=card('p4');
  await expect(p4.locator('img')).toHaveJSProperty('hidden',true);
  await expect(p4.locator('.directory-product-image')).toHaveClass(/image-failed/);
  expect(await p4.locator('img').getAttribute('data-fallback-tried')).toBe('1');
  expect(await p4.locator('img').getAttribute('src')).toBe('/missing-round66-original-p4.svg');
  const p5=card('p5');
  await expect.poll(()=>p5.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(800);
  expect(await p5.locator('img').getAttribute('src')).toBe(same);
  expect(await p5.locator('img').getAttribute('data-fallback-src')).toBeNull();
  await page.waitForTimeout(250);
  expect(failedRequests).toEqual({thumb2:1,thumb4:1,original4:1});

  await p1.locator('[data-product-lightbox]').evaluate(el=>el.click());
  const lightbox=frame.locator('#oeImagePreview');
  await expect(lightbox).toBeVisible();
  await expect.poll(()=>lightbox.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(1200);
  expect(await lightbox.locator('img').getAttribute('src')).toBe(original1);
  expect(await lightbox.locator('img').evaluate(img=>img.naturalWidth)).not.toBe(400);
  await lightbox.locator('.gift-lightbox-nav.next').click();
  await expect.poll(()=>lightbox.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(1200);
  expect(await lightbox.locator('img').getAttribute('src')).toBe(original2);
  await lightbox.locator('.gift-lightbox-nav.next').click();
  await expect.poll(()=>lightbox.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(1600);
  expect(await lightbox.locator('img').getAttribute('src')).toBe(original3);
});
