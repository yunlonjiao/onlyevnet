import {test,expect} from './fixtures.mjs';
import {useCloudPublisher,signInCloud,visitSite} from './cloud-publisher.mjs';
import {openPreview} from './preview-utils.mjs';

const STORAGE='onlyevent-studio-v8:01-ip-only:iframe';

async function loadTemplateDefaults(context){
  const helper=await context.newPage();
  try{
    await helper.goto('/studio/render.html');
    return await helper.evaluate(async()=>{
      const mod=await import('/studio/templates/01-ip-only.js?v=qa-defaults');
      return structuredClone(mod.template01.defaults);
    });
  }finally{
    await helper.close();
  }
}

async function setState(page,mutator){
  const state=await loadTemplateDefaults(page.context());
  mutator(state);
  await page.addInitScript(({storage,next})=>{
    localStorage.setItem(storage,JSON.stringify(next));
  },{storage:STORAGE,next:state});
  await page.goto('/studio/');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  return page.frameLocator('#liveFrame');
}

test('mobile Studio exposes pages, content and fields as drawers',async({page})=>{
  await page.setViewportSize({width:430,height:900});
  await page.goto('/studio/');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  await expect(page.locator('#mNativeApp')).toBeVisible();
  await expect(page.locator('#studioSidebar')).toBeHidden();

  await page.locator('[data-mn-screen="pages"] [data-page="home"]').first().click();
  await expect(page.locator('body')).toHaveClass(/m-native-open/);
  await expect(page.locator('body')).not.toHaveClass(/m-native-fields/);

  await page.locator('[data-mn-screen="contents"] [data-page-tool="basic"]').first().click();
  await expect(page.locator('body')).toHaveClass(/m-native-fields/);
  await expect(page.locator('#inspector')).toBeVisible();

  await page.locator('[data-mn-back]').first().click();
  await expect(page.locator('body')).not.toHaveClass(/m-native-fields/);
});

test('mobile KV can differ from desktop KV and keeps independent focal point',async({page})=>{
  const frame=await setState(page,s=>{
    s.heroImage='data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="20" height="20"%3E%3Crect width="20" height="20" fill="red"/%3E%3C/svg%3E';
    s.mobileHeroImage='data:image/svg+xml;charset=utf-8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="20" height="30"%3E%3Crect width="20" height="30" fill="blue"/%3E%3C/svg%3E';
    s.heroFocalDesktop='20% 30%';
    s.heroFocalMobile='70% 40%';
  });
  const hero=frame.locator('.hero');
  await expect.poll(()=>hero.evaluate(el=>getComputedStyle(el).getPropertyValue('--oe-hero-image-desktop'))).toContain('data:image/svg+xml');
  await expect.poll(()=>hero.evaluate(el=>getComputedStyle(el).getPropertyValue('--oe-hero-image-mobile'))).toContain('data:image/svg+xml');
  await expect.poll(()=>hero.evaluate(el=>getComputedStyle(el).getPropertyValue('--oe-hero-focal-desktop').trim())).toBe('20% 30%');
  await expect.poll(()=>hero.evaluate(el=>getComputedStyle(el).getPropertyValue('--oe-hero-focal-mobile').trim())).toBe('70% 40%');

  await page.locator('#deviceMobileBtn').click();
  await expect.poll(()=>frame.locator('html').evaluate(()=>matchMedia('(max-width:560px)').matches)).toBe(true);
  const position=await frame.locator('.kv').evaluate(el=>getComputedStyle(el).backgroundPosition);
  expect(position).toContain('70% 40%');
});

test('lifecycle changes visitor emphasis and ended mode removes ticket CTA',async({page})=>{
  let frame=await setState(page,s=>{s.eventStatusMode='manual';s.eventStatus='live';s.ticketUrl='https://example.com/tickets'});
  await expect(frame.locator('.event-status-badge')).toContainText('活动进行中');
  frame=await openPreview(page);
  await frame.locator('.gate').click();
  await expect.poll(()=>frame.locator('#loader').evaluate(el=>el.classList.contains('hide')),{timeout:5000}).toBe(true);
  await expect(frame.locator('.quick-grid .quick-card').first()).toHaveAttribute('data-page-link','activities');

  frame=await setState(page,s=>{s.eventStatusMode='manual';s.eventStatus='ended';s.ticketUrl='https://example.com/tickets'});
  await expect(frame.locator('.event-status-badge')).toContainText('活动已结束');
  frame=await openPreview(page);
  const purchaseLinks=frame.locator('.ticket-purchase-link');
  // The exported visitor body removes ended-mode CTAs entirely; preview now
  // shares that body, so there is nothing left to hide.
  expect(await purchaseLinks.count()).toBe(0);
  await expect(frame.locator('.nav>.wrap>.btn')).toBeHidden();
  await expect(frame.locator('.quick-grid [data-page-link="tickets"]')).toHaveCount(0);
});

test('broken images become graceful placeholders and content images are lazy-loaded',async({page})=>{
  const frame=await setState(page,s=>{
    s.guests=[{id:'g1',guestType:'person',name:'坏图嘉宾',role:'GUEST',members:'',attendanceNote:'',works:'',intro:'',image:'data:image/png;base64,broken',socialLinks:[]}];
    s.booths=[{id:'b1',no:'A01',name:'坏图社团',logo:'data:image/png;base64,broken',type:'测试',intro:'',products:[{id:'p1',name:'坏图制品',tag:'测试',price:'¥10',note:'',image:'data:image/png;base64,broken'}]}];
  });
  await page.locator('.page-nav [data-page="guests"]').click();
  await frame.locator('#guests .guest-image').first().scrollIntoViewIfNeeded();
  await expect.poll(()=>frame.locator('#guests .guest-image').first().evaluate(el=>el.classList.contains('image-failed'))).toBe(true);
  const guestImg=frame.locator('#guests .guest-image img').first();
  await expect(guestImg).toHaveAttribute('loading','lazy');
  await expect(guestImg).toHaveAttribute('decoding','async');

  await page.locator('.page-nav [data-page="booths"]').click();
  await frame.locator('#booths [data-directory-view-btn="products"]').click();
  const productImg=frame.locator('#booths .directory-product-image img').first();
  await expect(productImg).toHaveAttribute('loading','lazy');
  await expect.poll(()=>frame.locator('#booths .directory-product-image').first().evaluate(el=>el.classList.contains('image-failed'))).toBe(true);
});

test('SEO and lifecycle are written into exported visitor HTML',async({page})=>{
  const cloud=await useCloudPublisher(page);
  await signInCloud(page,cloud);

  await setState(page,s=>{
    s.eventName='SEO 测试活动';
    s.eventStatusMode='manual';
    s.eventStatus='ended';
    s.ticketUrl='https://example.com/tickets';
    s.heroImage='https://example.com/kv.jpg';
    s.guests=[{id:'seo-g1',guestType:'person',name:'SEO 嘉宾',role:'GUEST',members:'',attendanceNote:'',works:'',intro:'',image:'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="20" height="20"%3E%3C/svg%3E',socialLinks:[]}];
    s.seo={
      pageTitle:'自定义页面标题',
      metaDescription:'这是搜索摘要。',
      canonical:'https://seo-test.onlyevent.cn/',
      ogTitle:'分享标题',
      ogDescription:'分享摘要',
      ogImage:'https://example.com/share.jpg'
    };
  });

  await page.locator('#publishBtn').click();
  await page.locator('#publishSlug').fill('seo-test');
  await page.locator('#publishPrimary').click();
  await expect(page.locator('#publishStatus')).toHaveText('网站已上线');
  const html=JSON.parse(cloud.requests.find(r=>r.method==='POST'&&r.path==='/api/sites').body).html;
  const normalize=s=>s.replaceAll(' loading="lazy" decoding="async"','').replace(/<script>\(function\(\)\{var S=[\s\S]*?<\/script>/,'');
  expect(normalize((await visitSite(cloud,'seo-test')).html)).toBe(normalize(html));
  expect(html).toContain('<title>自定义页面标题</title>');
  expect(html).toContain('name="description" content="这是搜索摘要。"');
  expect(html).toContain('rel="canonical" href="https://seo-test.onlyevent.cn/"');
  expect(html).toContain('property="og:title" content="分享标题"');
  expect(html).toContain('property="og:image" content="https://example.com/share.jpg"');
  expect(html).toContain('class="event-status-ended"');
  expect(html).not.toContain('href="https://example.com/tickets"');
  expect(html).toContain('loading="lazy"');
});

test('new production feature inspectors are present and editable',async({page})=>{
  await page.goto('/studio/');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();

  await page.locator('[data-page-tool="lifecycle"]').click();
  await expect(page.locator('#inspector [data-event-status="upcoming"]')).toBeVisible();
  await expect(page.locator('#inspector [data-event-status="live"]')).toBeVisible();
  await expect(page.locator('#inspector [data-event-status="ended"]')).toBeVisible();

  await page.locator('[data-page-tool="hero"]').click();
  await expect(page.locator('#inspector [data-hero-image="heroImage"]')).toBeVisible();
  await expect(page.locator('#inspector [data-hero-image="mobileHeroImage"]')).toHaveCount(0);
  await expect(page.locator('#inspector [data-sync-path="heroFocalMobile"]')).toHaveCount(0);

  await page.locator('#shareBtn').click();
  // SEO and sharing live in their own dialog, not in the inspector
  await expect(page.locator('#shareDialog')).toBeVisible();
  await expect(page.locator('#shareDialog [data-seo-field="ogTitle"]')).toBeVisible();
  await expect(page.locator('#shareDialog [data-seo-image]')).toBeVisible();
  await page.locator('#shareDialog summary').click();
  await expect(page.locator('#shareDialog [data-seo-field="pageTitle"]')).toBeVisible();
  await expect(page.locator('#shareDialog [data-seo-field="metaDescription"]')).toBeVisible();
  await page.locator('#shareDialog [data-seo-field="ogTitle"]').fill('转发标题');
  await expect(page.locator('#shareDialog .share-card-text b')).toHaveText('转发标题');
  await expect(page.locator('#shareMessage')).toHaveValue(/我会去/);
  await page.locator('#shareClose').click();
  await expect(page.locator('#shareDialog')).toBeHidden();
  await page.locator('#shareBtn').click();
  await expect(page.locator('#shareDialog .share-card-text b')).toHaveText('转发标题');
  await page.locator('#shareClose').click();
});
