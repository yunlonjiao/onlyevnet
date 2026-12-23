import {test, expect} from './fixtures.mjs';

test.use({viewport: {width: 1280, height: 900}});

test('mode handoff restores the focused field and its selection after preview', async ({page}) => {
  await page.goto('/studio/?template=01-ip-only&project=mode-handoff-context');
  const frame = page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  const initial = await frame.locator('body').evaluate(() => {
    const el = [...document.querySelectorAll('[data-oe-field][contenteditable="true"]')]
      .find(node => node.firstChild?.length >= 4);
    el.focus();
    const text = el.firstChild;
    const range = document.createRange();
    range.setStart(text, 1);
    range.setEnd(text, Math.min(3, text.length));
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    return {field: el.dataset.oeField};
  });
  expect(initial.field).toBeTruthy();

  await page.locator('#liveFrame').evaluate(iframe => {
    iframe.contentWindow.postMessage({type: 'OE_SET_MODE', mode: 'preview'}, location.origin);
  });
  await expect(frame.locator('html')).toHaveClass(/oe-preview/);
  await expect.poll(() => frame.locator('body').evaluate(() => {
    return typeof window.__oePreviewRuntime === 'object' && window.__oePreviewRuntime?.ready instanceof Promise;
  })).toBe(true);

  await page.locator('#liveFrame').evaluate(iframe => {
    iframe.contentWindow.postMessage({type: 'OE_SET_MODE', mode: 'edit'}, location.origin);
  });
  await expect(frame.locator('html')).toHaveClass(/oe-edit/);
  await expect.poll(() => frame.locator('body').evaluate(() => {
    return document.activeElement?.dataset?.oeField || '';
  })).toBe(initial.field);
  const restored = await frame.locator('body').evaluate(() => {
    const el = document.activeElement;
    const sel = getSelection();
    const beforeStart = document.createRange();
    beforeStart.selectNodeContents(el);
    beforeStart.setEnd(sel.anchorNode, sel.anchorOffset);
    const beforeEnd = document.createRange();
    beforeEnd.selectNodeContents(el);
    beforeEnd.setEnd(sel.focusNode, sel.focusOffset);
    return {
      field: el.dataset.oeField,
      start: beforeStart.toString().length,
      end: beforeEnd.toString().length
    };
  });
  expect(restored.field).toBe(initial.field);
  expect(restored.start).toBe(1);
  expect(restored.end).toBeGreaterThan(restored.start);
});

test('mode handoff falls back to parent memory when sessionStorage quota is exceeded', async ({page}) => {
  await page.addInitScript(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==='oe-frame-mode-switch-v1')throw new DOMException('quota','QuotaExceededError');
      return original.call(this,key,value);
    };
  });
  await page.goto('/studio/?template=01-ip-only&project=mode-handoff-memory-fallback');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'preview'},location.origin));
  await expect(frame.locator('html')).toHaveClass(/oe-preview/);
  await expect.poll(()=>frame.locator('body').evaluate(()=>window.__oePreviewRuntime?.ready instanceof Promise)).toBe(true);
  expect(await page.evaluate(()=>window.__oeModeHandoff)).toBeUndefined();
  await page.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_SET_MODE',mode:'edit'},location.origin));
  await expect(frame.locator('html')).toHaveClass(/oe-edit/);
});

test('OE_HIDE_ENTRY_PREVIEW updates the parent-memory fallback through the same store API', async ({page}) => {
  await page.goto('/studio/?template=01-ip-only&project=mode-handoff-memory-update');
  const frame=page.frameLocator('#liveFrame');
  await expect(frame.locator('.hero')).toBeVisible();
  await page.evaluate(()=>{window['__oeModeHandoff:liveFrame']={mode:'preview',entryHidden:false,state:{eventName:'x'}}});
  await page.locator('#liveFrame').evaluate(iframe=>iframe.contentWindow.postMessage({type:'OE_HIDE_ENTRY_PREVIEW'},location.origin));
  await expect.poll(()=>page.evaluate(()=>window['__oeModeHandoff:liveFrame']?.entryHidden)).toBe(true);
  expect(await page.evaluate(()=>window['__oeModeHandoff:liveFrame'].state.eventName)).toBe('x');
});
