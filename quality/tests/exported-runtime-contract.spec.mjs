import {test, expect} from './fixtures.mjs';
import ts from 'typescript';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// export.js still embeds a serialized runtime that references some shared
// functions through Function#toString(). A missing helper only surfaces when a
// visitor clicks that feature, so check the generated script for free names.
test('exported visitor runtime has no undefined browser references', async ({page}) => {
  await page.goto('/studio/?template=01-ip-only&project=exported-runtime-contract');
  await expect(page.frameLocator('#liveFrame').locator('.hero')).toBeVisible();
  const html = await page.evaluate(() => new Promise((resolve) => {
    addEventListener('message', (event) => {
      if (event.data?.type === 'OE_EXPORT_HTML_RESULT') resolve(event.data.html);
    });
    document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
  }));
  const scripts = [...html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)]
    .map((match) => match[1])
    .sort((a, b) => b.length - a.length);
  const file = path.join(os.tmpdir(), 'oe-exported-runtime-contract-' + process.pid + '.js');
  fs.writeFileSync(file, scripts[0], 'utf8');
  try {
    const program = ts.createProgram([file], {
      allowJs: true, checkJs: true, noEmit: true,
      target: ts.ScriptTarget.ES2022,
      lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
      skipLibCheck: true, noImplicitAny: false,
    });
    const missing = ts.getPreEmitDiagnostics(program)
      .filter((diagnostic) => diagnostic.code === 2304 || diagnostic.code === 2552)
      .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, ' '));
    expect(missing).toEqual([]);
  } finally {
    fs.rmSync(file, {force: true});
  }
});
