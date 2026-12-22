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
