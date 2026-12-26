import {test,expect} from './fixtures.mjs';

const dataImage=(width,height,color)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><rect width="'+width+'" height="'+height+'" fill="'+color+'"/></svg>');

test('product cards can use a thumbnail while the visitor lightbox still opens the original with legacy fallback',async({page})=>{
  const project='round66-variant-render',key='oe-preview-state:01-ip-only:'+project;
  const original1=dataImage(1200,1600,'#cc4466'),thumb1=dataImage(400,533,'#44aa66'),original2=dataImage(1200,1600,'#3355cc'),original3=dataImage(1600,900,'#ee8822');
  await page.route('**/missing-round66-thumb.svg',route=>route.fulfill({status:404,body:''}));
  await page.goto('/studio/render.html');
  await page.evaluate(async({key,original1,thumb1,original2,original3})=>{
    const mod=await import('/studio/templates/01-ip-only.js?v=round66-variant-render'),state=structuredClone(mod.template01.defaults);
    state.entryAnimation={...state.entryAnimation,enabled:false};state.modules={...state.modules,booths:true};
    state.booths=[{id:'b1',no:'A01',name:'缩略图测试社团',logo:'',type:'同人',intro:'intro',products:[
      {id:'p1',name:'缩略图与原图分离',tag:'周边',price:'10',note:'',image:original1,imageThumb:thumb1},
      {id:'p2',name:'缩略图缺失回退',tag:'周边',price:'15',note:'',image:original2,imageThumb:'/missing-round66-thumb.svg'},
      {id:'p3',name:'历史项目仅原图',tag:'周边',price:'20',note:'',image:original3}
    ]}];
    localStorage.setItem(key,JSON.stringify(state));
  },{key,original1,thumb1,original2,original3});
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

  await p1.locator('[data-product-lightbox]').evaluate(el=>el.click());
  const lightbox=frame.locator('#oeImagePreview');
  await expect(lightbox).toBeVisible();
  await expect.poll(()=>lightbox.locator('img').evaluate(img=>img.complete&&img.naturalWidth)).toBe(1200);
  expect(await lightbox.locator('img').getAttribute('src')).toBe(original1);
  expect(await lightbox.locator('img').evaluate(img=>img.naturalWidth)).not.toBe(400);
});
