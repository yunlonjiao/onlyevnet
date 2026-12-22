import {test, expect} from './fixtures.mjs';
import {existsSync, readFileSync, statSync} from 'node:fs';

test.use({
  viewport: {width: 1280, height: 900},
  video: 'on',
  videoSize: {width: 1280, height: 900}
});

async function expectWebm(page){
  const video = page.video();
  expect(video, 'Playwright video recorder must be enabled').toBeTruthy();
  await page.close();
  const file = await video.path();
  await expect.poll(()=>existsSync(file)?statSync(file).size:0,{timeout:5000}).toBeGreaterThan(5000);
  const size = statSync(file).size;
  const magic = readFileSync(file).subarray(0,4);
  expect(size).toBeGreaterThan(5000);
  expect([...magic]).toEqual([0x1a,0x45,0xdf,0xa3]);
}

test('loader animation is captured as a non-empty WebM recording', async ({page}) => {
  await page.goto('/studio/render.html');
  await page.evaluate(() => {
    localStorage.setItem('oe-preview-state:01-ip-only:animation-video',
      JSON.stringify({entryAnimation: {enabled: true, duration: 300, showSkip: true}}));
  });
  await page.goto('/studio/preview.html?template=01-ip-only&project=animation-video');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout: 15000});
  const frame = page.frameLocator('#previewFrame');
  await expect(frame.locator('#loader')).toBeVisible();
  await frame.locator('.gate').click();
  await page.waitForTimeout(1500);
  await expectWebm(page);
});

test('template 02 home motion is captured as a non-empty WebM recording', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/studio/render.html');
  await page.evaluate(() => {
    localStorage.setItem('oe-preview-state:02-scrapbook:animation-video',
      JSON.stringify({entryAnimation: {enabled: false}}));
  });
  await page.goto('/studio/preview.html?template=02-scrapbook&project=animation-video');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout: 15000});
  const frame = page.frameLocator('#previewFrame');
  const target = frame.locator('.trip-map-copy');
  await target.evaluate(node => node.scrollIntoView({block: 'center'}));
  await page.waitForTimeout(1000);
  await expect(target).toHaveClass(/oe-motion-visible/);
  await expectWebm(page);
});
