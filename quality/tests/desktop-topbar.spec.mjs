import {test,expect} from '@playwright/test';

test.use({viewport:{width:1440,height:900}});

test('desktop publish button stays a normal primary action size',async({page})=>{
  await page.goto('/v8/?template=01-ip-only&project=desktop-topbar');
  const publish=page.locator('#publishBtn');
  await expect(publish).toBeVisible();
  const box=await publish.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(38);
  expect(box.width).toBeGreaterThanOrEqual(96);
  const font=await publish.evaluate(el=>getComputedStyle(el).fontSize);
  expect(font).toBe('13px');
});
