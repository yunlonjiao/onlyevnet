import {test, expect} from './fixtures.mjs';

test.use({viewport: {width: 1440, height: 900}});

// The exported HTML normally auto-mounts the runtime. Strip that one call so
// this test can own the runtime handle, destroy it and mount it again.
function manualExport(html) {
  const marker = ';OnlyEventVisitor.mountVisitor({root:document,document:';
  const call = html.lastIndexOf(marker);
  if (call < 0) throw new Error('auto-mount call not found');
  const stateStart = call + marker.length;
  const stateEnd = html.lastIndexOf(',eventStatus:');
  const state = JSON.parse(html.slice(stateStart, stateEnd));
  const callEnd = html.indexOf('</script>', call);
  return {html: html.slice(0, call) + ';' + html.slice(callEnd), state};
}

test('destroy removes visitor listeners before a second mount', async ({page, browser}) => {
  await page.goto('/studio/?template=01-ip-only&project=visitor-lifecycle');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const exported = await page.evaluate(() => new Promise((resolve) => {
    addEventListener('message', (event) => {
      if (event.data?.type === 'OE_EXPORT_HTML_RESULT') resolve(event.data.html);
    });
    document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
  }));
  const {html, state} = manualExport(exported);
  const visitor = await browser.newPage({viewport: {width: 1440, height: 900}});
  const errors = [];
  visitor.on('pageerror', error => errors.push(error.message));
  try {
    await visitor.route('**/exported-lifecycle.html', route => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html}));
    await visitor.goto(new URL('/exported-lifecycle.html', page.url()).href, {waitUntil: 'domcontentloaded'});
    await visitor.evaluate((snapshot) => {
      window.__oeLifecycleRuntime = window.OnlyEventVisitor.mountVisitor({
        root: document, document: snapshot, eventStatus: 'upcoming'
      });
    }, state);
    await visitor.evaluate(() => document.querySelector('#skip')?.click());
    await visitor.locator('.quick [data-page-link="booths"]').first().click();
    const favorite = visitor.locator('#booths [data-favorite-booth]').first();
    const count = visitor.locator('#booths [data-wishlist-count]');
    await expect(favorite).toHaveText('♡ 收藏社团');
    await favorite.click();
    await expect(favorite).toHaveText('♥ 已收藏');
    await expect(count).toHaveText('1');

    await visitor.evaluate(() => window.__oeLifecycleRuntime.destroy());
    await visitor.evaluate((snapshot) => {
      window.__oeLifecycleRuntime = window.OnlyEventVisitor.mountVisitor({
        root: document, document: snapshot, eventStatus: 'upcoming'
      });
    }, state);
    await visitor.evaluate(() => document.querySelector('#skip')?.click());
    await visitor.locator('.quick [data-page-link="booths"]').first().click();
    await expect(favorite).toHaveText('♥ 已收藏');
    await favorite.click();
    await expect(favorite).toHaveText('♡ 收藏社团');
    await expect(count).toHaveText('0');
  } finally {
    await visitor.close();
  }
  expect(errors).toEqual([]);
});

test('destroy clears catalogue hooks and a second mount restores them', async ({page, browser}) => {
  await page.goto('/studio/?template=04-creator-catalogue&project=visitor-lifecycle-catalogue');
  await expect(page.frameLocator('#liveFrame').locator('.cb-book').first()).toBeVisible();
  const exported = await page.evaluate(() => new Promise((resolve) => {
    addEventListener('message', (event) => {
      if (event.data?.type === 'OE_EXPORT_HTML_RESULT') resolve(event.data.html);
    });
    document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
  }));
  const {html, state} = manualExport(exported);
  const visitor = await browser.newPage({viewport: {width: 1440, height: 900}});
  const errors = [];
  visitor.on('pageerror', error => errors.push(error.message));
  try {
    await visitor.route('**/exported-lifecycle-catalogue.html', route => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html}));
    await visitor.goto(new URL('/exported-lifecycle-catalogue.html', page.url()).href, {waitUntil: 'domcontentloaded'});
    await visitor.evaluate((snapshot) => {
      window.__oeLifecycleRuntime = window.OnlyEventVisitor.mountVisitor({
        root: document, document: snapshot, eventStatus: 'upcoming'
      });
    }, state);
    expect(await visitor.evaluate(() => typeof window.__oeCatalogueReplay)).toBe('function');
    expect(await visitor.evaluate(() => typeof document.__oeBookOpen)).toBe('function');
    await visitor.evaluate(() => window.__oeLifecycleRuntime.destroy());
    expect(await visitor.evaluate(() => typeof window.__oeCatalogueReplay)).toBe('undefined');
    expect(await visitor.evaluate(() => typeof document.__oeBookOpen)).toBe('undefined');
    await visitor.evaluate((snapshot) => {
      window.__oeLifecycleRuntime = window.OnlyEventVisitor.mountVisitor({
        root: document, document: snapshot, eventStatus: 'upcoming'
      });
    }, state);
    expect(await visitor.evaluate(() => typeof window.__oeCatalogueReplay)).toBe('function');
    expect(await visitor.evaluate(() => typeof document.__oeBookOpen)).toBe('function');
  } finally {
    await visitor.close();
  }
  expect(errors).toEqual([]);
});

test('destroy cancels pending entry and page-transition timers', async ({page, browser}) => {
  await page.goto('/studio/?template=01-ip-only&project=visitor-lifecycle-timers');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const exported = await page.evaluate(() => new Promise((resolve) => {
    addEventListener('message', (event) => {
      if (event.data?.type === 'OE_EXPORT_HTML_RESULT') resolve(event.data.html);
    });
    document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
  }));
  const {html, state} = manualExport(exported);
  const visitor = await browser.newPage({viewport: {width: 1440, height: 900}});
  const errors = [];
  visitor.on('pageerror', error => errors.push(error.message));
  try {
    await visitor.route('**/exported-lifecycle-timers.html', route => route.fulfill({status: 200, contentType: 'text/html; charset=utf-8', body: html}));
    await visitor.goto(new URL('/exported-lifecycle-timers.html', page.url()).href, {waitUntil: 'domcontentloaded'});
    await visitor.evaluate((snapshot) => {
      window.__oeLifecycleRuntime = window.OnlyEventVisitor.mountVisitor({root: document, document: snapshot, eventStatus: 'upcoming'});
      window.scrollTo(0, 500);
      document.querySelector('.gate')?.click();
      document.querySelector('.quick [data-page-link="booths"]')?.click();
      window.__oeLifecycleRuntime.destroy();
    }, state);
    await visitor.waitForTimeout(1900);
    const result = await visitor.evaluate(() => {
      const loader=document.querySelector('#loader');
      return {
        playing:loader?.classList.contains('entry-playing'),
        hide:loader?.classList.contains('hide'),
        scrollY:window.scrollY,
        page:document.body.dataset.oeCurrentPage
      };
    });
    expect(result.playing).toBe(true);
    expect(result.hide).toBe(false);
    expect(result.scrollY).toBeGreaterThan(0);
    expect(result.page).toBe('booths');
  } finally {
    await visitor.close();
  }
  expect(errors).toEqual([]);
});

test('independent preview exposes a ready promise and has no legacy capture globals', async ({page}) => {
  await page.goto('/studio/preview.html?template=01-ip-only&project=visitor-ready-contract');
  await expect(page.locator('#pvLoading')).toBeHidden({timeout:15000});
  const result = await page.evaluate(async () => {
    const win = document.querySelector('#previewFrame').contentWindow;
    const doc = win.document;
    const runtime = win.__oePreviewRuntime;
    await runtime.ready;
    return {
      hasRuntime: !!runtime,
      destroy: typeof runtime.destroy,
      readyResolved: true,
      visitorReady: doc.documentElement.dataset.oeVisitorReady,
      bodyReady: doc.body.dataset.oeReady,
      captureGlobals: typeof win.__oeRecordedListeners,
      hasGateClass: doc.documentElement.classList.contains('oe-entry-preview')
    };
  });
  expect(result).toEqual({hasRuntime: true, destroy: 'function', readyResolved: true,
    visitorReady: '1', bodyReady: '1', captureGlobals: 'undefined', hasGateClass: true});
});
