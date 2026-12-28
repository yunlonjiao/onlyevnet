import {test, expect} from './fixtures.mjs';

test('editor boots when cloud project lookup stalls', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.addInitScript(() => {
    localStorage.setItem('onlyevent-cloud-session-v1', JSON.stringify({mode:'cookie',username:'QA',userId:'u1',epoch:'test-u1'}));
  });
  await page.route('**/api/projects?view=summary', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.fulfill({status: 200, contentType: 'application/json', body: '{"projects":[]}'}).catch(() => {});
  });
  const warnings = [];
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });

  await page.goto('/studio/?template=01-ip-only&project=slowcloud', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.studio-shell')).toBeVisible({timeout: 4000});
  await expect.poll(() => warnings.join('\n')).toContain('cloud projects timeout');
});

test('local project does not wait for a slow cloud lookup', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.addInitScript(() => {
    localStorage.setItem('onlyevent-cloud-session-v1', JSON.stringify({mode:'cookie',username:'QA',userId:'u1',epoch:'test-u1'}));
    localStorage.setItem('onlyevent-studio-v8:01-ip-only:local-fast:iframe', JSON.stringify({eventName: 'LOCAL FAST'}));
  });
  await page.route('**/api/projects?view=summary', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await route.fulfill({status: 200, contentType: 'application/json', body: '{"projects":[]}'}).catch(() => {});
  });
  const warnings = [];
  page.on('console', (message) => { if (message.type() === 'warning') warnings.push(message.text()); });
  const started = Date.now();
  await page.goto('/studio/?template=01-ip-only&project=local-fast', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('.studio-shell')).toBeVisible({timeout: 4000});
  expect(Date.now() - started).toBeLessThan(4000);
  expect(warnings.join('\n')).not.toContain('cloud projects timeout');
});

test('opening an unmodified legacy draft during a failed cloud lookup never uploads the migration',async({page})=>{
  const key='onlyevent-studio-v8:01-ip-only:prj_legacy:iframe';
  await page.addInitScript(key=>{
    localStorage.setItem('onlyevent-cloud-session-v1',JSON.stringify({mode:'cookie',username:'QA',userId:'u1',epoch:'test-u1'}));
    localStorage.setItem(key,JSON.stringify({eventName:'本机旧稿',customPages:[]}));
  },key);
  const requests=[];
  await page.route('**/api/**',route=>{
    const req=route.request();
    requests.push(req.method()+' '+new URL(req.url()).pathname);
    if(req.url().includes('/api/projects'))return route.fulfill({status:503,json:{error:'offline'}});
    return route.fulfill({status:200,json:{version:'newer',config:{eventName:'其他设备已修改'}}});
  });
  await page.goto('/studio/?template=01-ip-only&project=prj_legacy');
  await expect(page.locator('#projectEventName')).toHaveText('本机旧稿');
  await page.waitForTimeout(3100);
  expect(requests).toContain('GET /api/projects');
  expect(requests).not.toContain('PUT /api/config');
  expect(await page.evaluate(key=>localStorage.getItem(key+':dirty'),key)).toBeNull();
});
