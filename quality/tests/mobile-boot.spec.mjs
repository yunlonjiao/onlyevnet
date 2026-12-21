import {test, expect} from './fixtures.mjs';
import {openPreview} from './preview-utils.mjs';

for (const width of [390,1440]) {
  test('preview opens the current large draft at width '+width,async({page})=>{
    await page.setViewportSize({width,height:844});
    await page.goto('/studio/render.html');
    await page.evaluate(async()=>{
      const {idbWrite}=await import('/studio/editor/studio-storage.js');
      const draft={eventName:'大草稿预览',templateId:'02-scrapbook',entryAnimation:{enabled:false},description:'x'.repeat(4800000)};
      await idbWrite('onlyevent-studio-v8:02-scrapbook:large-preview:iframe',draft,{version:'r4'});
      localStorage.setItem('oe-preview-state:02-scrapbook:large-preview',JSON.stringify({eventName:'旧预览'}));
    });
    await page.goto('/studio/?template=02-scrapbook&project=large-preview');
    await expect(page.frameLocator('#liveFrame').locator('.trip-logo [data-oe-field="eventName"]')).toHaveText('大草稿预览');
    const preview=await openPreview(page);
    // The visitor preview is the exported DOM, so editor-only data-oe-field
    // markers are gone; assert the visible brand instead.
    await expect(preview.locator('.trip-logo')).toContainText('大草稿预览');
    expect(await page.evaluate(async()=>{
      const {idbRead}=await import('/studio/editor/studio-storage.js');
      return (await idbRead('oe-preview-state:02-scrapbook:large-preview')).description.length;
    })).toBe(4800000);
  });
}

test('mobile shell appears without waiting for the preview canvas', async ({page}) => {
  await page.setViewportSize({width: 395, height: 844});
  await page.goto('/studio/?template=01-ip-only&project=mobile-shell-fast', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('#mNativeApp')).toBeVisible({timeout: 4000});
  await expect(page.locator('body.m-native-open')).toHaveCount(1);
});

test('mobile shows a retryable error when indexeddb never answers', async ({page}) => {
  await page.setViewportSize({width: 395, height: 844});
  await page.addInitScript(() => {
    try { indexedDB.open = () => ({}); } catch {}
  });
  await page.goto('/studio/?template=01-ip-only&project=mobile-idb-hang', {waitUntil: 'domcontentloaded'});
  // Round 14 waits for a slow draft instead of booting an empty editor; after the
  // timeout the entry shows a retryable error and never writes a default draft.
  await expect(page.getByRole('alert')).toContainText('本机草稿读取超时，请刷新重试', {timeout: 25000});
  await expect(page.getByRole('button', {name: '重新读取草稿'})).toBeVisible();
  await expect(page.locator('#mNativeApp')).toHaveCount(0);
  expect(await page.evaluate(()=>localStorage.getItem('onlyevent-studio-v8:01-ip-only:mobile-idb-hang:iframe'))).toBeNull();
});
