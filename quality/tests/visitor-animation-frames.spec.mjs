import {test, expect} from './fixtures.mjs';

test.use({viewport: {width: 1280, height: 900}});

// Sample the real loader transition on every requestAnimationFrame instead of
// only asserting start/end classes. The saved state shortens the optional
// entry sequence while keeping the production Visitor Runtime path.
test('visitor preview loader produces a per-frame playing → hidden sequence', async ({page}) => {
  await page.goto('/studio/render.html');
  await page.evaluate(() => {
    localStorage.setItem('oe-preview-state:01-ip-only:animation-frames',
      JSON.stringify({entryAnimation: {enabled: true, duration: 300, showSkip: true}}));
  });
  await page.goto('/studio/preview.html?template=01-ip-only&project=animation-frames');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout: 15000});
  const frame = page.frameLocator('#previewFrame');
  await expect(frame.locator('#loader')).toBeVisible();
  const samples = await frame.locator('body').evaluate(async () => {
    const loader = document.querySelector('#loader');
    const gate = document.querySelector('.gate');
    const frames = [];
    const start = performance.now();
    gate.click();
    requestAnimationFrame(function sample() {
      const style = getComputedStyle(loader);
      frames.push({
        t: Math.round(performance.now() - start),
        playing: loader.classList.contains('entry-playing'),
        hide: loader.classList.contains('hide'),
        display: style.display,
        opacity: Number(style.opacity)
      });
      if (performance.now() - start < 2300) requestAnimationFrame(sample);
    });
    await new Promise(resolve => setTimeout(resolve, 2400));
    return frames;
  });
  const firstHidden = samples.findIndex(sample => sample.hide);
  expect(samples.length, 'requestAnimationFrame must deliver multiple frames').toBeGreaterThan(30);
  expect(samples[0]).toMatchObject({playing: true, hide: false, display: 'grid'});
  expect(samples.filter(sample => sample.playing).length).toBeGreaterThan(20);
  expect(firstHidden).toBeGreaterThan(5);
  expect(samples[firstHidden].t).toBeGreaterThan(1000);
  expect(samples.slice(firstHidden).every(sample => sample.hide && !sample.playing)).toBe(true);
  expect(samples.slice(firstHidden).some(sample => sample.opacity < 1)).toBe(true);
});

test('template 02 home motion reveals on a later animation frame after scroll', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto('/studio/render.html');
  await page.evaluate(() => {
    localStorage.setItem('oe-preview-state:02-scrapbook:animation-motion-frames',
      JSON.stringify({entryAnimation: {enabled: false}}));
  });
  await page.goto('/studio/preview.html?template=02-scrapbook&project=animation-motion-frames');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout: 15000});
  const frame = page.frameLocator('#previewFrame');
  const result = await frame.locator('body').evaluate(async () => {
    const target = document.querySelector('.trip-map-copy');
    const before = target.classList.contains('oe-motion-visible');
    target.scrollIntoView({block: 'center'});
    const frames = [];
    const start = performance.now();
    requestAnimationFrame(function sample() {
      frames.push({
        t: Math.round(performance.now() - start),
        visible: target.classList.contains('oe-motion-visible')
      });
      if (performance.now() - start < 1200) requestAnimationFrame(sample);
    });
    await new Promise(resolve => setTimeout(resolve, 1300));
    return {before, frames};
  });
  expect(result.before).toBe(false);
  expect(result.frames.length).toBeGreaterThan(20);
  const firstVisible = result.frames.findIndex(sample => sample.visible);
  expect(firstVisible).toBeGreaterThan(5);
  expect(result.frames.slice(firstVisible).every(sample => sample.visible)).toBe(true);
});
