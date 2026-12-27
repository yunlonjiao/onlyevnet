import {test,expect} from './fixtures.mjs';

test.use({viewport:{width:2000,height:1000}});

test('booth product manager previews and imports CSV products with undoable state',async({page})=>{
  await page.goto('/studio/');
  const frame=page.frameLocator('#liveFrame');await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  await frame.locator('#booths [data-oe-item="booths"]').first().evaluate(el=>el.click());
  await page.locator('#inspector [data-booth-products-manage]').click();
  const before=await page.locator('#inspector [data-booth-product-open]').count();
  const preview=page.waitForEvent('dialog');await page.locator('#inspector [data-booth-products-file]').setInputFiles({name:'products.csv',mimeType:'text/csv',buffer:Buffer.from('名称,标签,价格,说明\r\n亚克力立牌,制品,¥30,首批\r\n"徽章,套装",周边,¥15,"含""限定""卡"\r\n')});
  const dialog=await preview;expect(dialog.message()).toContain('即将导入 2 条制品');await dialog.accept();
  await expect(page.locator('#inspector [data-booth-product-open]')).toHaveCount(before+2);
  await expect(page.locator('#inspector')).toContainText('徽章,套装');
});

test('booth sidebar exposes CSV template and invalid CSV is rejected before import',async({page})=>{
  await page.goto('/studio/');await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  await page.locator('.page-nav [data-page="booths"]').click();
  const menu=page.locator('[data-page-content-manager="booths"]');await expect(menu).toBeVisible();await menu.click();
  await expect(page.locator('#contentListPanel [data-csv-import]')).toBeVisible();
  const before=await page.locator('#contentListPanel [data-open-item]').count();
  const msg=page.waitForEvent('dialog');await page.locator('#contentListPanel input[type=file]').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('no,street\r\nA1,主街\r\n')});
  const dialog=await msg;expect(dialog.message()).toContain('缺少“名称”列');await dialog.accept();
  await expect(page.locator('#contentListPanel [data-open-item]')).toHaveCount(before);
});
