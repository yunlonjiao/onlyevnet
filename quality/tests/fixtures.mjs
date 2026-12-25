import {test as base, expect} from '@playwright/test';

/* Every spec gets console visibility automatically. Uncaught page errors fail the test;
   console errors/warnings are printed and attached so they cannot disappear silently. */
export const test = base.extend({
  page: async ({page}, use, testInfo) => {
    if (process.env.OE_PAGE_ONLY_DEFAULT === '1') await page.addInitScript(() => { window.__OE_DIRECTORY_PAGE_ONLY_DEFAULT__ = true; });
    const waitForEditor = async () => {
      const pathname = new URL(page.url()).pathname;
      if (pathname !== '/studio/' && pathname !== '/studio/index.html') return;
      await page.waitForFunction(() => /editor-ready|renderer-ready|load-error/.test(document.documentElement.dataset.oeBoot || ''), {timeout: 20000});
    };
    const goto = page.goto.bind(page);
    page.goto = async (...args) => {
      const result = await goto(...args);
      await waitForEditor();
      return result;
    };
    const reload = page.reload.bind(page);
    page.reload = async (...args) => {
      const result = await reload(...args);
      await waitForEditor();
      return result;
    };
    const issues = [];
    page.on('pageerror', (error) => {
      const stack = error.stack || '';
      if (/player\.bilibili\.com/.test(stack)) return;
      issues.push('PAGEERROR ' + error.message + '\n' + stack);
    });
    page.on('console', (message) => {
      const text = message.text();
      if (message.type() === 'error' && !/Failed to load resource/.test(text)) issues.push('CONSOLE ' + text);
      if (message.type() === 'warning') issues.push('WARN ' + text);
    });
    await use(page);
    if (!issues.length) return;
    const body = issues.join('\n');
    console.log('\n[console] ' + testInfo.title + '\n' + body);
    await testInfo.attach('console-issues', {body, contentType: 'text/plain'});
    if (issues.some((line) => line.startsWith('PAGEERROR'))) throw new Error('Page errors:\n' + issues.filter((line) => line.startsWith('PAGEERROR')).join('\n'));
  },
});

export {expect};
