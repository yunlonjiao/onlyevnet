import {test, expect} from './fixtures.mjs';

test('visitor page switches reset the scroll offset before showing a standalone page', async ({page}) => {
  await page.goto('/studio/preview.html?template=01-ip-only&project=visitor-page-scroll&embed=1');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout: 15000});
  const frame=page.frames().find(candidate=>candidate!==page.mainFrame());
  await frame.waitForSelector('body[data-oe-ready]');
  await frame.evaluate(()=>window.scrollTo({top:document.querySelector('#sponsors')?.offsetTop||2000,left:0,behavior:'instant'}));
  await expect.poll(()=>frame.evaluate(()=>window.scrollY)).toBeGreaterThan(500);
  await frame.locator('.nav .links a[href="#booths"]').evaluate(el=>el.click());
  await expect.poll(()=>frame.evaluate(()=>document.body.dataset.oeCurrentPage)).toBe('booths');
  await expect.poll(()=>frame.evaluate(()=>window.scrollY)).toBeLessThan(2);
  await frame.evaluate(()=>window.scrollTo({top:800,left:0,behavior:'instant'}));
  await frame.locator('.nav .links a[href="#activities"]').evaluate(el=>el.click());
  await expect.poll(()=>frame.evaluate(()=>document.body.dataset.oeCurrentPage)).toBe('activities');
  await expect.poll(()=>frame.evaluate(()=>window.scrollY)).toBeLessThan(2);
});
