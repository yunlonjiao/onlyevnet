import {test, expect} from './fixtures.mjs';

const ids = ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];

for (const id of ids) {
  test(id + ' trimmed inline export runs with its template features', async ({page, browser}) => {
    await page.goto('/studio/?template=' + id + '&project=trim-export-' + id);
    await expect(page.frameLocator('#liveFrame').locator('.hero,.cc-catalogue').first()).toBeAttached({timeout: 15000});
    const html = await page.evaluate(() => new Promise(resolve => {
      addEventListener('message', event => {
        if (event.data?.type === 'OE_EXPORT_HTML_RESULT') resolve(event.data.html);
      });
      document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
    }));
    const visitor = await browser.newPage({viewport: {width: 1280, height: 900}});
    const errors = [];
    visitor.on('pageerror', error => errors.push(error.message));
    try {
      await visitor.route('**/trim-export-' + id + '.html', route => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html}));
      await visitor.goto(new URL('/trim-export-' + id + '.html', page.url()).href, {waitUntil: 'domcontentloaded'});
      const frame = visitor;
      await expect(frame.locator('.hero,.cc-catalogue').first()).toBeAttached({timeout: 15000});
      if (id === '02-scrapbook') await expect(frame.locator('.trip-site')).toBeAttached();
      if (id === '03-creator-market') await expect(frame.locator('.cm-tile').first()).toBeAttached();
      if (id === '04-creator-catalogue') await expect(frame.locator('.cb-book').first()).toBeAttached();
      await expect(visitor.locator('body')).not.toHaveText('');
    } finally {
      await visitor.close();
    }
    expect(errors).toEqual([]);
  });
}
