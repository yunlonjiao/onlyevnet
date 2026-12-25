import {test,expect} from './fixtures.mjs';
import {writeFileSync} from 'node:fs';

test.use({viewport:{width:1440,height:900}});

async function exportHtml(page){
  return page.evaluate(()=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{removeEventListener('message',onMessage);reject(new Error('export timed out'))},15000);
    function onMessage(event){
      if(event.data?.type!=='OE_EXPORT_HTML_RESULT')return;
      clearTimeout(timer);
      removeEventListener('message',onMessage);
      resolve(event.data.html);
    }
    addEventListener('message',onMessage);
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_EXPORT_HTML'},location.origin);
  }));
}

async function showPage(page,pageName){
  await page.evaluate(pageName=>{
    document.querySelector('#liveFrame').contentWindow.postMessage({type:'OE_SHOW_PAGE',page:pageName},location.origin);
  },pageName);
}

test('exported HTML is identical across editor page, search, focus, inspector and mobile states', async({page})=>{
  test.setTimeout(120000);
  await page.goto('/studio/?template=01-ip-only&project=export-state-parity');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  const baseline=await exportHtml(page);
  expect(baseline).toContain('<!doctype html>');

  await showPage(page,'guests');
  await expect(frame.locator('#guests')).toBeVisible();
  expect(await exportHtml(page),'export from guests page').toBe(baseline);

  await showPage(page,'booths');
  await expect(frame.locator('#booths [data-directory-search]')).toBeVisible();
  await frame.locator('#booths [data-directory-search]').fill('不存在的摊位');
  await expect(frame.locator('#booths .booth-no-result')).toBeVisible();
  const searched=await exportHtml(page);
  if(searched!==baseline){writeFileSync('test-results/parity-baseline.html',baseline);writeFileSync('test-results/parity-searched.html',searched)}
  expect(searched,'export from search results').toBe(baseline);

  await showPage(page,'home');
  const field=frame.locator('[data-oe-field="eventName"]').first();
  await field.focus();
  await field.evaluate(el=>{
    const range=document.createRange();
    range.selectNodeContents(el);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  });
  await expect(field).toBeFocused();
  expect(await exportHtml(page),'export with selected/focused editable text').toBe(baseline);

  await showPage(page,'booths');
  await frame.locator('#booths [data-directory-search]').fill('');
  await frame.locator('#booths [data-oe-item="booths"]').first().evaluate(el=>el.click());
  await expect(page.locator('#inspector [data-key="name"]')).toBeVisible();
  expect(await exportHtml(page),'export with inspector open').toBe(baseline);

  await page.setViewportSize({width:390,height:844});
  await expect.poll(()=>page.evaluate(()=>innerWidth)).toBe(390);
  expect(await exportHtml(page),'export from mobile editor viewport').toBe(baseline);
});
