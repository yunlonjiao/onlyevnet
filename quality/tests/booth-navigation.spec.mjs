import {test,expect} from './fixtures.mjs';
import {openPreview} from './preview-utils.mjs';

test.use({viewport:{width:2000,height:1000}});

// The studio zoom and iframe transform both affect the on-screen click point.
async function clickCanvasField(page, field) {
  await field.scrollIntoViewIfNeeded();
  const point = await field.evaluate(el => {
    const frame = window.frameElement.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return {
      x: frame.left + (box.left + box.width / 2) * frame.width / innerWidth,
      y: frame.top + (box.top + box.height / 2) * frame.height / innerHeight
    };
  });
  await page.mouse.click(point.x, point.y);
}

test.beforeEach(async({page})=>{
  await page.goto('/studio/');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
});

test('booth click opens full inspector, and product list has a short drill-down path',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.locator('.page-nav [data-page="booths"]').click();
  const booth=frame.locator('#booths [data-oe-item="booths"]').first();
  await expect(booth).toBeVisible();
  await booth.evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-key="no"]')).toBeVisible();
  await expect(page.locator('#inspector [data-key="name"]')).toBeVisible();
  await expect(page.locator('#inspector [data-booth-products-manage]')).toHaveText('制品列表');
  await expect(page.locator('#inspector [data-booth-products-manage] small')).toHaveCount(0);
  await expect(page.locator('#inspector [data-booth-products-manage] i')).toHaveCount(0);
  await expect(page.locator('#inspector [data-booth-product-add]')).toHaveCount(0);

  await page.locator('#inspector [data-booth-products-manage]').click();
  await expect(page.locator('#inspector [data-booth-product-open]')).toHaveCount(2);
  await expect(page.locator('#inspector [data-booth-product-open] small')).toHaveCount(0);
  await expect(page.locator('#inspector [data-booth-product-open] i')).toHaveCount(0);
  await expect(page.locator('#inspector [data-booth-product-open]').first()).toHaveText('新刊');
  await page.locator('#inspector [data-booth-product-open]').first().click();
  await expect(page.locator('#inspector [data-direct-product-key="name"]')).toBeVisible();
  await page.locator('#inspector [data-direct-product-back]').click();
  await expect(page.locator('#inspector [data-booth-product-back]')).toBeVisible();
  await page.locator('#inspector [data-booth-product-back]').click();
  await expect(page.locator('#inspector [data-key="no"]')).toBeVisible();

  await page.locator('#inspector [data-booth-products-manage]').click();
  await page.locator('#inspector [data-booth-product-add]').click();
  await expect(page.locator('#inspector [data-direct-product-key="name"]')).toHaveValue('新制品');
  await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-oe-item="booths"]').first().locator('[data-view-booth-products]')).toContainText('3 件制品');
});

test('canvas navigation keeps the studio sidebar in sync across page links',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  for(const key of ['booths','activities','guests','guide']){
    await frame.locator('.nav [data-page-link="'+key+'"]').evaluate(el=>el.click());
    await expect(frame.locator('#'+key)).toBeVisible();
    await expect(page.locator('.page-nav [data-page="'+key+'"]')).toHaveClass(/active/);
    await expect(page.locator('.canvas-title b')).toContainText(key==='booths'?'摊位':key==='activities'?'活动':key==='guests'?'嘉宾':'指南');
  }
  await frame.locator('#guide .section-back').evaluate(el=>el.click());
  await expect(page.locator('.page-nav [data-page="home"]')).toHaveClass(/active/);
  await expect(frame.locator('.hero')).toBeVisible();
});

test('directory controls and search reset do not trigger false empty results',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.locator('.page-nav [data-page="booths"]').click();
  const booths=frame.locator('#booths [data-directory-grid="booths"] [data-directory-card]:visible');
  await expect(booths).toHaveCount(3);
  const input=frame.locator('#booths [data-directory-search]');
  await expect(input).toHaveAttribute('placeholder','搜索社团，或制品名称 / Tag');
  const clear=frame.locator('#booths [data-directory-search-clear]');
  await input.fill('不存在的摊位');
  await expect(frame.locator('#booths .booth-no-result')).toBeVisible();
  await expect(clear).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  await clear.evaluate(el=>el.click());
  await expect(input).toHaveValue('');
  await expect(booths).toHaveCount(3);
  await expect(frame.locator('#booths .booth-no-result')).toBeHidden();
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-grid="products"]')).toBeVisible();
  await expect(frame.locator('#booths [data-directory-grid="products"]')).toBeVisible();
  await expect(input).toHaveAttribute('placeholder','搜索社团，或制品名称 / Tag');
  await frame.locator('#booths [data-directory-view-btn="booths"]').evaluate(el=>el.click());
  await expect(input).toHaveAttribute('placeholder','搜索社团，或制品名称 / Tag');
  await expect(booths).toHaveCount(3);
});

test('booth supports inline yellow-box text editing and full inspector by clicking non-text area',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.locator('.page-nav [data-page="booths"]').click();
  const card=frame.locator('#booths [data-oe-item="booths"]').first();
  for(const key of ['no','name','type','intro']){
    const field=card.locator('[data-oe-field="booths.0.'+key+'"]');
    await expect(field).toHaveAttribute('contenteditable','true');
    await clickCanvasField(page, field);
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS('background-color','rgb(255, 247, 179)');
    await expect(page.locator('#inspector [data-key="no"]')).toHaveCount(0);
  }
  await card.evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-key="no"]')).toBeVisible();
  await expect(page.locator('#inspector [data-key="name"]')).toBeVisible();
  await card.locator('[data-view-booth-products]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-grid="products"]')).toBeVisible();
});

test('guest supports inline editing as well as full inspector on image and blank area',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.locator('.page-nav [data-page="guests"]').click();
  const card=frame.locator('#guests [data-oe-item="guests"]').first();
  await expect(card).toBeVisible();
  for(const key of ['name','role','intro']){
    const field=card.locator('[data-oe-field="guests.0.'+key+'"]');
    await expect(field).toHaveAttribute('contenteditable','true');
    await clickCanvasField(page, field);
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS('background-color','rgb(255, 247, 179)');
    await expect(page.locator('#inspector [data-guest-type]')).toHaveCount(0);
  }
  await card.evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-key="name"]')).toBeVisible();
  await card.locator('.guest-image').evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-media-path="guests.0.image"]')).toBeVisible();
});

test('product card supports inline yellow-box editing and separate full editor',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.locator('.page-nav [data-page="booths"]').click();
  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-grid="products"]')).toBeVisible();
  const card=frame.locator('#booths [data-product-edit-booth="0"][data-product-edit-index="0"]');
  await expect(card).toBeVisible();
  for(const key of ['name','tag','price']){
    const field=card.locator('[data-oe-field="booths.0.products.0.'+key+'"]');
    await expect(field).toHaveAttribute('contenteditable','true');
    await clickCanvasField(page, field);
    await expect(field).toBeFocused();
    await expect(field).toHaveCSS('background-color','rgb(255, 247, 179)');
    await expect(page.locator('#inspector [data-direct-product-key="name"]')).toHaveCount(0);
  }
  const name=card.locator('[data-oe-field="booths.0.products.0.name"]');
  await name.fill('新测试制品名称');
  await expect(name).toContainText('新测试制品名称');
  await card.locator('.directory-product-image').evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-direct-product-key="name"]')).toHaveValue('新测试制品名称');
  await expect(page.locator('#inspector [data-direct-product-key="tag"]')).toBeVisible();
  await expect(page.locator('#inspector [data-direct-product-key="price"]')).toBeVisible();
});

test('studio shows the current build version in the toolbar',async({page})=>{
  const badge=page.locator('#studioVersion');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText(/^v\d+\.\d+\.\d+/);
});

test('favorite booth and product wishlist work in preview mode',async({page})=>{
  await page.locator('.page-nav [data-page="booths"]').click();
  const frame=await openPreview(page);
  await expect(frame.locator('#loader')).toBeVisible();
  await frame.locator('.gate').click();
  await expect(frame.locator('#loader')).toHaveClass(/entry-playing/);
  await expect.poll(async()=>await frame.locator('#loader').evaluate(el=>el.classList.contains('hide')),{timeout:5000}).toBe(true);
  await frame.locator('.quick [data-page-link="booths"]').first().click();

  const boothFav=frame.locator('#booths [data-favorite-booth]').first();
  await expect(boothFav).toHaveText('♡ 收藏社团');
  await boothFav.click();
  await expect(boothFav).toHaveText('♥ 已收藏');
  await expect(frame.locator('#booths [data-wishlist-count]')).toHaveText('1');

  await frame.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
  await expect(frame.locator('#booths [data-directory-grid="products"]')).toBeVisible();
  await expect(frame.locator('#booths [data-directory-search]')).toHaveAttribute('placeholder','搜索社团，或制品名称 / Tag');
  const productFav=frame.locator('#booths [data-wishlist-product]').first();
  await expect(productFav).toHaveText('☆ 心愿');
  await productFav.click();
  await expect(productFav).toHaveText('★ 已加入');
  await expect(frame.locator('#booths [data-wishlist-count]')).toHaveText('1');

  await frame.locator('#booths button[data-directory-saved]').click();
  await expect(frame.locator('#booths [data-directory-grid="products"] [data-directory-card]:visible')).toHaveCount(1);
});

test('exported visitor page shares the wishlist and directory behavior with the preview',async({page,browser})=>{
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
  try{
    // A real http origin is required: wishlist state uses localStorage, which
    // setContent() documents (opaque origins) refuse to expose.
    await visitor.route('**/exported-check.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
    await visitor.goto(new URL('/exported-check.html',page.url()).href);
    await visitor.evaluate(()=>document.querySelector('#skip')?.click());
    await visitor.locator('.quick [data-page-link="booths"]').first().click();
    const boothFav=visitor.locator('#booths [data-favorite-booth]').first();
    await expect(boothFav).toHaveText('♡ 收藏社团');
    await boothFav.click();
    await expect(boothFav).toHaveText('♥ 已收藏');
    await expect(visitor.locator('#booths [data-wishlist-count]')).toHaveText('1');
    await visitor.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
    await expect(visitor.locator('#booths [data-directory-grid="products"]')).toBeVisible();
    const productFav=visitor.locator('#booths [data-wishlist-product]').first();
    await expect(productFav).toHaveText('☆ 心愿');
    await productFav.click();
    await expect(productFav).toHaveText('★ 已加入');
    await expect(visitor.locator('#booths [data-wishlist-count]')).toHaveText('1');
    await visitor.locator('#booths button[data-directory-saved]').click();
    await expect(visitor.locator('#booths [data-directory-grid="products"] [data-directory-card]:visible')).toHaveCount(1);
  } finally { await visitor.close(); }
  expect(errors).toEqual([]);
});

test('exported visitor page opens booth detail with the shared markup',async({page,browser})=>{
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
  try{
    await visitor.route('**/exported-booth.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
    await visitor.goto(new URL('/exported-booth.html',page.url()).href);
    await visitor.evaluate(()=>document.querySelector('#skip')?.click());
    await visitor.locator('.quick [data-page-link="booths"]').first().click();
    const card=visitor.locator('#booths [data-directory-grid="booths"] [data-directory-card][data-kind="booth"]').first();
    const name=(await card.locator('h3').first().innerText()).trim();
    await card.click({position:{x:6,y:6}});
    const dialog=visitor.locator('dialog#oeBoothDetail');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('.oe-booth-detail-kicker')).toHaveText('BOOTH DETAIL');
    await expect(dialog.locator('h2')).toHaveText(name);
    await dialog.locator('.oe-booth-detail-close').click();
    await expect(dialog).not.toBeVisible();
  } finally { await visitor.close(); }
  expect(errors).toEqual([]);
});

test('exported visitor page opens the shared image lightbox and works with map pins',async({page,browser})=>{
  const image='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#5637ff"/></svg>');
  await page.goto('/studio/render.html');
  await page.evaluate(([key,patch])=>localStorage.setItem(key,JSON.stringify(patch)),['onlyevent-studio-v8:01-ip-only:export-lightbox:iframe',{
    eventName:'导出场验证',
    booths:[{id:'b-export',no:'A01',name:'光点工房',type:'同人本',intro:'导出的摊位',logo:'',
      products:[{id:'p-export',name:'画集',price:'45',tag:'原创',image,note:''}]}]
  }]);
  await page.goto('/studio/?template=01-ip-only&project=export-lightbox');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('[data-oe-field="eventName"]').first()).toBeAttached();
  const html=await page.evaluate(()=>new Promise(resolve=>{
    addEventListener('message',e=>{if(e.data?.type==='OE_EXPORT_HTML_RESULT')resolve(e.data.html)});
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
  const visitor=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];visitor.on('pageerror',e=>errors.push(e.message));
  try{
    await visitor.route('**/exported-lightbox.html',route=>route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));
    await visitor.goto(new URL('/exported-lightbox.html',page.url()).href);
    await visitor.evaluate(()=>document.querySelector('#skip')?.click());
    await visitor.locator('.quick [data-page-link="booths"]').first().click();
    await visitor.locator('#booths [data-directory-view-btn="products"]').evaluate(el=>el.click());
    const target=visitor.locator('#booths [data-product-lightbox]').first();
    await expect(target).toBeAttached();
    await target.click();
    const lightbox=visitor.locator('dialog#oeImagePreview');
    await expect(lightbox).toBeVisible();
    await expect(lightbox.locator('.gift-lightbox-count')).toHaveText('1 / 1');
    await lightbox.locator('.gift-lightbox-close').click();
    await expect(lightbox).not.toBeVisible();
    await visitor.evaluate(()=>{
      const pop=document.createElement('div');pop.id='mapPop';document.body.appendChild(pop);
      const pin=document.createElement('button');pin.type='button';pin.className='pin';
      pin.dataset.name='主会场';pin.dataset.info='一层展区';pin.textContent='pin';document.body.appendChild(pin);
    });
    await visitor.locator('.pin').last().click();
    await expect(visitor.locator('#mapPop')).toContainText('主会场');
    await expect(visitor.locator('#mapPop')).toContainText('一层展区');
  } finally { await visitor.close(); }
  expect(errors).toEqual([]);
});

test('entry animation stays static until play and exits after playback',async({page})=>{
  const frame=page.frameLocator('#liveFrame');
  await page.goto('/studio/');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="animation"]').click();
  await expect(page.locator('.canvas-title b')).toHaveText('动画页面');
  await expect(frame.locator('#loader')).toBeVisible();
  await expect(frame.locator('#loader')).not.toHaveClass(/entry-playing/);
  await expect(frame.locator('.entry-ticket-label')).toContainText('MEMORIAL TICKET');
  await frame.locator('.gate').click();
  await expect(frame.locator('#loader')).toHaveClass(/entry-playing/);
  await expect.poll(async()=>await frame.locator('#loader').getAttribute('class'),{timeout:6000}).toContain('hide');
  await expect(frame.locator('#loader')).toBeHidden();
});
