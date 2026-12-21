// Captures the preview tab at desktop and phone sizes for before/after visual review.
// Usage: node quality/scripts/capture-preview-screenshots.mjs --root <repo> --out <dir>
import {mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

process.env.NO_PROXY = '127.0.0.1,localhost';
const args = process.argv.slice(2);
const here = path.dirname(fileURLToPath(import.meta.url));
let root = path.resolve(here, '../..');
let out = path.resolve(here, '../../quality/test-results/preview-visual');
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--root') root = path.resolve(args[++i]);
  if (args[i] === '--out') out = path.resolve(args[++i]);
}
mkdirSync(out, {recursive: true});
const server = createStaticServer(root);
server.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({headless: true});
try {
  for (const width of [1440, 390]) {
    for (const id of OFFICIAL_TEMPLATE_IDS) {
      const context = await browser.newContext({viewport: {width, height: width === 390 ? 844 : 900}, deviceScaleFactor: 1});
      const page = await context.newPage();
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.goto(origin + '/studio/preview.html?template=' + id + '&project=visual-check-' + width + '&embed=1', {waitUntil: 'domcontentloaded'});
      await page.locator('#pvLoading').waitFor({state: 'hidden', timeout: 30000});
      const frame = page.frameLocator('#previewFrame');
      await frame.locator('body[data-oe-ready]').waitFor({state: 'attached', timeout: 30000});
      await frame.locator('body').evaluate(async () => { await document.fonts.ready; });
      await page.waitForTimeout(350);
      await page.screenshot({path: path.join(out, id + '-' + width + '.png')});
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
console.log('captured ' + out);
