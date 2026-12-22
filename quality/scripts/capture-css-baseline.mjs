// 16A: freeze computed styles for representative elements across all eight
// templates at desktop and phone widths, and record the runtime CSS layer order.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

process.env.NO_PROXY = '127.0.0.1,localhost';
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const ROLES = {
  root: ['html'],
  body: ['body'],
  hero: ['.hero', '.cc-catalogue', '.cc-site .hero', '.trip-site .hero', '.hero-art'],
  heroTitle: ['.hero h1', '.cm-title h1', '.trip-title h1', '.hero-art h1', '.cc-cover h1', 'h1'],
  primaryNav: ['.nav', '.cm-nav', '.cc-nav', '.trip-site .nav', '.nav-links', 'nav'],
  navLink: ['.nav .links a', '.nav a[data-page-link]', '.cm-nav a', '.nav-links a', '.cc-nav a'],
  section: ['#tickets', '#community', '#sponsors', '.section'],
  sectionHeading: ['#tickets .head h2', '#tickets h2', '#community .head h2', '#community h2', '.section h2', 'h2'],
  ticket: ['.ticket', '.scrap-pass', '.cm-ticket', '.ticket-card', '.cb-ticket'],
  ticketTitle: ['.ticket h3', '.scrap-pass h3', '.cm-ticket h3', '.ticket-card h3', '.cb-ticket-main b'],
  button: ['.ticket-purchase-link', '.nav .btn', '.hero .btn', '.ticket-actions a', '.btn'],
  footer: ['.footer', '.cc-footer', '.trip-footer']
};
const STYLE_KEYS = ['display','position','fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing',
  'color','backgroundColor','borderTopWidth','borderTopStyle','borderTopColor','borderRadius','boxShadow',
  'paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','textTransform','gridTemplateColumns','gap'];
const server = createStaticServer(repo);
server.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({headless: true});
const result = {generatedBy: 'quality/scripts/capture-css-baseline.mjs', widths: [1440, 390], templates: {}, cascade: null};
try {
  for (const width of [1440, 390]) {
    for (const id of OFFICIAL_TEMPLATE_IDS) {
      const page = await browser.newPage({viewport: {width, height: width === 390 ? 844 : 900}});
      await page.emulateMedia({reducedMotion: 'reduce'});
      await page.goto(origin + '/studio/preview.html?template=' + id + '&project=css-baseline-' + width + '&embed=1', {waitUntil: 'domcontentloaded'});
      await page.locator('#pvLoading').waitFor({state: 'hidden', timeout: 30000});
      const frame = page.frames().find(frame => frame.url().includes('render.html'));
      await frame.waitForSelector('body[data-oe-ready]');
      const snapshot = await frame.evaluate(({roles, styleKeys}) => {
        const entries = {};
        for (const [role, candidates] of Object.entries(roles)) {
          const selector = candidates.find(sel => document.querySelector(sel));
          if (!selector) { entries[role] = null; continue; }
          const el = document.querySelector(selector);
          const style = getComputedStyle(el), rect = el.getBoundingClientRect();
          const computed = {};
          for (const key of styleKeys) computed[key] = style[key];
          entries[role] = {selector, tag: el.tagName.toLowerCase(), computed, rect: {
            x: Math.round(rect.x * 10) / 10, y: Math.round(rect.y * 10) / 10,
            width: Math.round(rect.width * 10) / 10, height: Math.round(rect.height * 10) / 10
          }};
        }
        const root = getComputedStyle(document.documentElement);
        return {
          roles: entries,
          rootTokens: {'--oe-reading-size': root.getPropertyValue('--oe-reading-size').trim()},
          runtimeStyleBytes: document.querySelector('style[data-oe-runtime]')?.textContent.length || 0,
          domNodes: document.querySelectorAll('*').length,
          rootClass: document.documentElement.className,
          bodyScrollWidth: document.documentElement.scrollWidth
        };
      }, {roles: ROLES, styleKeys: STYLE_KEYS});
      result.templates[id + '@' + width] = snapshot;
      if (!result.cascade) {
        result.cascade = await page.evaluate(async () => {
          const cascade = await import('/studio/renderer/runtime-style-cascade.js');
          const rs = await import('/studio/renderer/runtime-style.js');
          return {
            layers: cascade.RUNTIME_STYLE_LAYERS,
            note: 'composeRuntimeStyles concatenates layers in this order; only READABLE_TYPE_STYLE is inside @layer readability. Tail/mobile/fix layers are later unlayered overrides by design.'
          };
        });
      }
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
const target=path.join(repo, 'tools/css-baseline.json');
const serialized=JSON.stringify(result, null, 2) + '\n';
if(process.argv.includes('--check')){
  if(!existsSync(target)||readFileSync(target,'utf8')!==serialized){
    console.error('CSS baseline differs from tools/css-baseline.json');
    process.exitCode=1;
  }else{
    console.log('CSS baseline OK: ' + Object.keys(result.templates).length + ' snapshots, ' + result.cascade.layers.length + ' layers');
  }
}else{
  writeFileSync(target,serialized,'utf8');
  console.log('css baseline: ' + Object.keys(result.templates).length + ' template/viewport snapshots; ' +
    result.cascade.layers.length + ' ordered layers');
}
