import {test, expect} from './fixtures.mjs';

test('editor boot stages are observable and complete', async ({page}) => {
  await page.addInitScript(() => {
    window.__oeBootStages = [];
    window.addEventListener('oe-boot-state', (event) => window.__oeBootStages.push(event.detail.stage));
  });
  await page.goto('/studio/?template=01-ip-only&project=boot-stages', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('html')).toHaveAttribute('data-oe-boot', /.+/, {timeout: 10000});
  await expect.poll(() => page.evaluate(() => window.__oeBootStages), {timeout: 10000}).toEqual(expect.arrayContaining(['state-ready', 'renderer-ready', 'editor-ready']));
});
