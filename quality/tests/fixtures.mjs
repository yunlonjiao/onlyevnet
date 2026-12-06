import {test as base, expect} from '@playwright/test';

/* Every spec gets console visibility automatically. Uncaught page errors fail the test;
   console errors/warnings are printed and attached so they cannot disappear silently. */
export const test = base.extend({
  page: async ({page}, use, testInfo) => {
    const issues = [];
    page.on('pageerror', (error) => issues.push('PAGEERROR ' + error.message));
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
    if (issues.some((line) => line.startsWith('PAGEERROR'))) throw new Error('Page errors:\n' + body);
  },
});

export {expect};
