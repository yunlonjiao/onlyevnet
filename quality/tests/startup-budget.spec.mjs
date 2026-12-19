import {test, expect} from './fixtures.mjs';

test('editor reaches its boot stages within the startup budget', async ({page}) => {
  await page.addInitScript(() => {
    window.__oeBootTimes = {};
    const started = performance.now();
    window.addEventListener('oe-boot-state', (event) => {
      window.__oeBootTimes[event.detail.stage] = Math.round(performance.now() - started);
    });
  });
  await page.goto('/studio/?template=01-ip-only&project=startup-budget', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('html')).toHaveAttribute('data-oe-boot', /.+/, {timeout: 8000});
  await expect.poll(() => page.evaluate(() => Object.keys(window.__oeBootTimes).sort()), {timeout: 8000})
    .toEqual(['editor-ready', 'renderer-ready', 'state-ready']);
  const times = await page.evaluate(() => window.__oeBootTimes);
  expect(times['state-ready']).toBeLessThan(3000);
  expect(times['editor-ready']).toBeLessThan(6000);
});
