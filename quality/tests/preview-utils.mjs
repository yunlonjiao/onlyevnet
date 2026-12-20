import {expect} from '@playwright/test';

// The editor opens a real preview tab; tests must assert in that tab, not the edit iframe.
export async function openPreview(page){
  for(const open of page.context().pages()){
    if(open!==page&&open.url().includes('/v8/preview.html'))await open.close();
  }
  const mobile=page.locator('#mNativeApp [data-mn-preview]').first();
  let trigger=page.locator('#previewBtn');
  if((page.viewportSize()?.width||0)<=760){
    await expect(mobile).toBeVisible({timeout:10000});
    trigger=mobile;
  }
  const [preview]=await Promise.all([
    page.waitForEvent('popup'),
    trigger.click()
  ]);
  await preview.waitForLoadState('domcontentloaded');
  await expect(preview.locator('#pvLoading')).toBeHidden({timeout:15000});
  return preview.frameLocator('#previewFrame');
}
