import {test,expect} from '@playwright/test';

test.use({viewport:{width:1440,height:900}});

test('custom page row stays one line and visitor navigation uses the title only',async({page})=>{
  await page.goto('/v8/?template=01-ip-only&project=custom-page-nav');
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

  const navs=[frame.locator('.mobile-dock [data-custom-nav]'),frame.locator('.nav .links [data-custom-nav]')];
  for(const nav of navs){
    await expect(nav).toHaveCount(1);
    await expect(nav.locator('em')).toHaveCount(0);
    await expect(nav).toContainText('自定义展示页');
    await expect(nav).not.toContainText('CUSTOM PAGE');
  }
});
