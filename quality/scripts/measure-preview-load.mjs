// Measures the user-facing preview tab before/after the visitor-runtime split.
// Usage: node quality/scripts/measure-preview-load.mjs --root <repo> --out <json>
import path from 'node:path';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

process.env.NO_PROXY = '127.0.0.1,localhost';
const args = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
let root = path.resolve(here, '../..');
let out = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root') root = path.resolve(args[++i]);
  if (args[i] === '--out') out = path.resolve(args[++i]);
}
const server = createStaticServer(root);
server.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({headless: true});
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
try {
  const templates = {};
  for (const id of OFFICIAL_TEMPLATE_IDS) {
    const runs = [];
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({viewport: {width: 1440, height: 900}});
      const page = await context.newPage();
      let scriptResponses = 0, scriptBytes = 0;
      page.on('response', response => {
        if (response.request().resourceType() !== 'script' || response.status() >= 400) return;
        scriptResponses++;
        const length = Number(response.headers()['content-length'] || 0);
        if (Number.isFinite(length)) scriptBytes += length;
      });
      const started = performance.now();
      await page.goto(origin + '/studio/preview.html?template=' + id + '&project=preview-perf&embed=1', {waitUntil: 'domcontentloaded'});
      await page.locator('#pvLoading').waitFor({state: 'hidden', timeout: 30000});
      const loadingMs = Math.round(performance.now() - started);
      await page.frameLocator('#previewFrame').locator('body[data-oe-ready]').waitFor({state: 'attached', timeout: 30000});
      const readyMs = Math.round(performance.now() - started);
      runs.push({loadingMs, readyMs, scriptResponses, scriptBytes});
      await context.close();
    }
    templates[id] = {
      loadingMsMedian: median(runs.map(run => run.loadingMs)),
      readyMsMedian: median(runs.map(run => run.readyMs)),
      scriptResponses: median(runs.map(run => run.scriptResponses)),
      scriptBytes: median(runs.map(run => run.scriptBytes)),
      runs
    };
    console.log(id, JSON.stringify(templates[id]));
  }
  const result = {
    capturedAt: new Date().toISOString(),
    sourceRoot: root,
    viewport: {width: 1440, height: 900},
    note: 'Local headless Chromium preview tab; 3 runs, median. loadingMs = until #pvLoading hidden; readyMs = until visitor body[data-oe-ready] attached.',
    templates
  };
  if (out) writeFileSync(out, JSON.stringify(result, null, 2) + '\n', 'utf8');
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
