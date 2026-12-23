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

test('template 03 hero carousel advance is captured as a non-empty WebM recording', async ({page}) => {
  await page.goto('/studio/?template=03-creator-market&project=animation-video-03');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cm-site')).toBeVisible();
  await page.locator('#liveFrame').evaluate(iframe=>{
    const image=color=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500"><rect width="1200" height="500" fill="'+color+'"/></svg>');
    const win=iframe.contentWindow;
    win.postMessage({type:'OE_PATCH_FIELD',path:'booths.0.logo',value:image('#ff9ac1')},location.origin);
    win.postMessage({type:'OE_PATCH_FIELD',path:'booths.0.products.0.image',value:image('#7fd8ff')},location.origin);
    win.postMessage({type:'OE_PATCH_FIELD',path:'heroImage',value:image('#ffe36e')},location.origin);
  });
  await expect(frame.locator('[data-hero-slide]')).toHaveCount(3);
  await frame.locator('[data-hero-slide]').first().waitFor({state:'attached'});
  const next=frame.locator('[data-hero-next]');
  await expect(next).toBeVisible();
  await next.click();
  await page.waitForTimeout(800);
  await expectWebm(page);
});

test('template 04 catalogue page turn is captured as a non-empty WebM recording', async ({page}) => {
  await page.goto('/studio/?template=04-creator-catalogue&project=animation-video-04');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.cb-cover-badge')).toBeVisible();
  await frame.locator('.cb-cover-badge').evaluate(el=>el.click());
  await expect(frame.locator('.cb-kind-contents')).toBeVisible();
  await page.waitForTimeout(800);
  await expectWebm(page);
});
