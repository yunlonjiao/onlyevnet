import {test, expect} from '@playwright/test';

test('editor boots when cloud project lookup stalls', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.addInitScript(() => {
    localStorage.setItem('onlyevent-cloud-session-v1', JSON.stringify({token: 'test-token', user: {id: 'u1'}}));
  });
  await page.route('**/api/projects', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.fulfill({status: 200, contentType: 'application/json', body: '{"projects":[]}'}).catch(() => {});
  });
  const warnings = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });

  await page.goto('/v8/?template=01-ip-only&project=slowcloud', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.studio-shell')).toBeVisible({timeout: 4000});
  await expect.poll(() => warnings.join('\n')).toContain('cloud projects timeout');
});
