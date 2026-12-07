import {test, expect} from './fixtures.mjs';

test('mobile shell appears without waiting for the preview canvas', async ({page}) => {
  await page.setViewportSize({width: 395, height: 844});
  await page.goto('/v8/?template=01-ip-only&project=mobile-shell-fast', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('#mNativeApp')).toBeVisible({timeout: 4000});
  await expect(page.locator('body.m-native-open')).toHaveCount(1);
});

test('mobile boots when indexeddb never answers', async ({page}) => {
  await page.setViewportSize({width: 395, height: 844});
  await page.addInitScript(() => {
    try { indexedDB.open = () => ({}); } catch {}
  });
  await page.goto('/v8/?template=01-ip-only&project=mobile-idb-hang', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('#mNativeApp')).toBeVisible({timeout: 4000});
  await expect.poll(() => page.evaluate(() => document.querySelector('#liveFrame')?.contentDocument?.querySelector('#oeBoot')?.textContent || null)).toBeNull();
});
