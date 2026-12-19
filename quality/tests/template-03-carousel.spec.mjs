import {test,expect} from './fixtures.mjs';

const image=(color)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500"><rect width="1200" height="500" fill="'+color+'"/></svg>');

test('03 builds a banner carousel from existing event images and can advance it',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=carousel-03');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cm-site')).toBeVisible();
  await page.locator('#liveFrame').evaluate((iframe,{a,b,c})=>{
    const win=iframe.contentWindow;
    win.postMessage({type:'OE_PATCH_FIELD',path:'booths.0.logo',value:a},location.origin);
    win.postMessage({type:'OE_PATCH_FIELD',path:'booths.0.products.0.image',value:b},location.origin);
    win.postMessage({type:'OE_PATCH_FIELD',path:'heroImage',value:c},location.origin);
  },{a:image('#ff9ac1'),b:image('#7fd8ff'),c:image('#ffe36e')});

  await expect(frame.locator('[data-hero-slide]')).toHaveCount(3);
  await expect(frame.locator('[data-hero-count]')).toHaveText('1 / 3');
  const before=await frame.locator('.cm-hero-slide.active').getAttribute('data-hero-slide');
  await frame.locator('[data-hero-next]').click();
  await expect(frame.locator('[data-hero-count]')).toHaveText('2 / 3');
  expect(await frame.locator('.cm-hero-slide.active').getAttribute('data-hero-slide')).not.toBe(before);
  await frame.locator('[data-hero-prev]').click();
  await expect(frame.locator('[data-hero-count]')).toHaveText('1 / 3');
});

test('03 carousel advances on its own in the exported visitor page',async({page,browser})=>{
  await page.goto('/studio/?template=03-creator-market&project=carousel-auto');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cm-site')).toBeVisible();
  await page.locator('#liveFrame').evaluate((iframe,{a,b})=>{
    const win=iframe.contentWindow;
    win.postMessage({type:'OE_PATCH_FIELD',path:'booths.0.logo',value:a},location.origin);
    win.postMessage({type:'OE_PATCH_FIELD',path:'heroImage',value:b},location.origin);
  },{a:image('#ff9ac1'),b:image('#ffe36e')});
  await expect(frame.locator('[data-hero-slide]')).toHaveCount(2);
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
  await visitor.setContent(html);
  expect(errors).toEqual([]);
  await expect(visitor.locator('[data-hero-slide]')).toHaveCount(2);
  await expect(visitor.locator('[data-hero-count]')).toHaveText('1 / 2');
  await expect(visitor.locator('[data-hero-count]')).toHaveText('2 / 2',{timeout:7000});
  await visitor.close();
});
