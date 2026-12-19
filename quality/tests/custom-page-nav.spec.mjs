import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:1440,height:900}});

test('custom page row stays one line and visitor navigation uses the title only',async({page})=>{
  await page.goto('/studio/?template=01-ip-only&project=custom-page-nav');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('#createCustomPageBtn').click();
  await page.locator('[data-custom-page-preset="custom"]').click();

  const row=page.locator('.custom-page-row').first();
  await expect(row).toBeVisible();
  await expect(row.locator('.custom-page-type')).toHaveCount(0);
  const title=row.locator('.custom-page-title');
  await expect(row.locator('button[data-page]')).toHaveAttribute('title','自定义展示页');
  const layout=await title.evaluate(el=>{
    const style=getComputedStyle(el),box=el.getBoundingClientRect();
    return {height:box.height,whiteSpace:style.whiteSpace,overflow:style.overflow,textOverflow:style.textOverflow};
  });
  expect(layout.height).toBeLessThan(30);
  expect(layout.whiteSpace).toBe('nowrap');
  expect(layout.overflow).toBe('hidden');
  expect(layout.textOverflow).toBe('ellipsis');

  const navs=[frame.locator('.nav .links [data-custom-nav]')];
  for(const nav of navs){
    await expect(nav).toHaveCount(1);
    await expect(nav.locator('em')).toHaveCount(0);
    await expect(nav).toContainText('自定义展示页');
    await expect(nav).not.toContainText('CUSTOM PAGE');
  }
  await expect(page.locator('[data-custom-page-nav="settings"]')).toHaveCount(0);
  await expect(page.locator('[data-delete-custom-page]')).toHaveCount(0);
  await expect(page.locator('#customPageRows [data-delete-custom-page-row]')).toBeVisible();

});

test('template 03 hides custom page creation on desktop',async({page})=>{
  await page.goto('/studio/?template=03-creator-market&project=custom-page-03');
  await expect(page.locator('#createCustomPageBtn')).toBeHidden();
  await expect(page.locator('#customPageRows')).toBeHidden();
});

test.describe('custom pages on a phone',()=>{
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});

  test('template 03 hides custom page creation on phone',async({page})=>{
    await page.goto('/studio/?template=03-creator-market&project=custom-page-03-phone');
    await expect(page.locator('#mNativeApp')).toBeVisible({timeout:15000});
    await expect(page.locator('#mNativeApp #createCustomPageBtn')).toBeHidden();
    await expect(page.locator('#mNativeApp #customPageRows')).toBeHidden();
  });

  test('two custom pages share a row and the create button follows them',async({page})=>{
    await page.goto('/studio/?template=01-ip-only&project=custom-page-grid');
    await expect(page.locator('#mNativeApp')).toBeVisible();
    for(let i=0;i<2;i++){
      await page.locator('#createCustomPageBtn').click();
      await page.locator('[data-custom-page-preset="custom"]').click();
      await page.waitForTimeout(300);
    }
    await expect(page.locator('.custom-page-row')).toHaveCount(2);
    const boxes=await page.locator('.custom-page-row').evaluateAll(rows=>rows.map(row=>{const r=row.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width}}));
    expect(Math.abs(boxes[0].y-boxes[1].y)).toBeLessThan(2);
    expect(boxes[1].x).toBeGreaterThan(boxes[0].x);
    const create=await page.locator('#createCustomPageBtn').boundingBox();
    expect(create.y).toBeGreaterThan(boxes[1].y);
    await page.locator('.custom-page-row button').first().click();
    await expect(page.locator('#mNativeApp [data-mn-screen="items"]')).toBeVisible();
    await page.evaluate(()=>document.querySelector('#mNativeApp .sidebar-content-row')?.click());
    await expect(page.locator('#mNativeApp [data-mn-screen="fields"]')).toBeVisible();
    await expect(page.locator('#mNativeApp .inspector-body')).toContainText('展示');
  });
});

test('an older project without the reset marker keeps its custom pages and content',async({page})=>{
  await page.goto('/studio/render.html');
  const key='onlyevent-studio-v8:01-ip-only:legacy-pages:iframe';
  await page.evaluate(key=>localStorage.setItem(key,JSON.stringify({
    eventName:'旧项目',customPages:[{id:'special',title:'展区说明',preset:'custom',
      items:[{id:'one',title:'签到',text:'请去北门签到'}]}]
  })),key);
  await page.goto('/studio/?template=01-ip-only&project=legacy-pages');
  await expect(page.locator('.custom-page-title')).toContainText('展区说明',{timeout:4000});
  await page.locator('#backAdminBtn').click();
  await page.waitForURL('**/admin/');
  const pages=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).customPages,key);
  expect(pages).toHaveLength(1);
  expect(pages[0]).toMatchObject({id:'special',title:'展区说明',items:[{id:'one',title:'签到',text:'请去北门签到'}]});
});
