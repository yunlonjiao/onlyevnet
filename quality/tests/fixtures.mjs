import {test as base, expect} from '@playwright/test';

/* Every spec gets console visibility automatically. Uncaught page errors fail the test;
   console errors/warnings are printed and attached so they cannot disappear silently. */
export const test = base.extend({
  page: async ({page}, use, testInfo) => {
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
