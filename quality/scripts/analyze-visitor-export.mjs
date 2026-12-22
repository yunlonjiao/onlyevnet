// Real single-HTML export composition analysis. Builds the same inline IIFE as
// the exporter and attributes its output bytes to source modules via esbuild's
// metafile; then records which optional feature modules each template actually
// has mount targets for.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {pathToFileURL} from 'node:url';
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';

process.env.NO_PROXY = '127.0.0.1,localhost';
const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const require = createRequire(path.join(repo, 'cloud/package.json'));
const {build} = require('esbuild');

const result = await build({
  absWorkingDir: repo,
  entryPoints: [path.join(repo, 'studio/visitor/entry.js')],
  bundle: true, minify: true, format: 'iife', globalName: 'OnlyEventVisitor',
  platform: 'browser', target: 'esnext', charset: 'utf8', legalComments: 'none',
  write: false, metafile: true, logLevel: 'warning'
});
const output = Object.values(result.metafile.outputs).find(entry => entry.entryPoint);
if (!output) throw new Error('inline iife output missing from metafile');
const inputBytes = Object.fromEntries(Object.entries(output.inputs).map(([file, value]) => [file, value.bytesInOutput]));
const bytesOf = suffix => Object.entries(inputBytes).find(([file]) => file.endsWith(suffix))?.[1] || 0;

const featureInputs = {
  'catalogue-book': 'studio/renderer/catalogue-book.js',
  'street-spotlight': 'studio/renderer/street-spotlight.js',
  'product-spotlight': 'studio/renderer/product-spotlight.js',
  'map-carousel': 'studio/renderer/map-carousel.js',
  'hero-carousel': 'studio/renderer/hero-carousel.js',
  'home-motion': 'studio/renderer/home-motion.js'
};
const featureBytes = Object.fromEntries(Object.entries(featureInputs).map(([key, file]) => [key, bytesOf(file)]));
const {VISITOR_RUNTIME_SOURCES} = await import(pathToFileURL(path.join(repo, 'studio/visitor/visitor-runtime.generated.js')).href);
const ids = ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const server = createStaticServer(repo);
server.listen(0, '127.0.0.1');
await new Promise(resolve => server.once('listening', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({headless: true});
const templates = {};
try {
  for (const id of ids) {
    const page = await browser.newPage({viewport: {width: 1280, height: 900}});
    await page.goto(origin + '/studio/preview.html?template=' + id + '&project=visitor-export-analysis&embed=1', {waitUntil: 'domcontentloaded'});
    await page.locator('#pvLoading').waitFor({state: 'hidden', timeout: 30000});
    const frame = page.frames().find(frame => frame.url().includes('render.html'));
    const used = await frame.evaluate(() => ({
      mounts: [...new Set([...document.querySelectorAll('[data-oe-mount]')].map(el => el.dataset.oeMount))].sort(),
      mapCarousel: !!document.querySelector('[data-map-carousel]'),
      spotlightShuffle: !!document.querySelector('[data-spotlight-shuffle]'),
      templateId: document.documentElement.dataset.oeTemplate || ''
    }));
    const mounts = new Set(used.mounts);
    const streetRequired = ['street-card','street-banners','street-legend','product-tiles'].some(name => mounts.has(name)) || used.spotlightShuffle;
    const required = {
      'catalogue-book': mounts.has('catalogue-book'),
      'street-spotlight': streetRequired,
      'product-spotlight': streetRequired || mounts.has('product-spotlight'),
      'map-carousel': true,
      'hero-carousel': mounts.has('hero-carousel'),
      'home-motion': used.templateId === '02-scrapbook'
    };
    const unusedFeatures = Object.keys(required).filter(key => !required[key]);
    const actualTrimmedBytes = Buffer.byteLength(VISITOR_RUNTIME_SOURCES[id] || '', 'utf8');
    templates[id] = {
      mounts: used.mounts,
      requiredFeatures: Object.keys(required).filter(key => required[key]),
      unusedFeatures,
      actualTrimmedInlineBytes: actualTrimmedBytes,
      savedBytes: output.bytes - actualTrimmedBytes,
      savedPercent: Math.round((1 - actualTrimmedBytes / output.bytes) * 1000) / 10
    };
    await page.close();
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
const report = {
  generatedBy: 'quality/scripts/analyze-visitor-export.mjs',
  bundleBytes: output.bytes,
  sourceInputBytes: inputBytes,
  optionalFeatureBytes: featureBytes,
  note: 'actualTrimmedInlineBytes comes from VISITOR_RUNTIME_SOURCES (template-filtered inline IIFEs). map-carousel and product-spotlight dependencies of street features stay in every variant; trimmed builds keep the full fallback VISITOR_RUNTIME_SOURCE for unknown template ids.',
  templates
};
writeFileSync(path.join(repo, 'tools/visitor-export-analysis.json'), JSON.stringify(report, null, 2) + '\n', 'utf8');
console.log('visitor export analysis: full inline ' + output.bytes + ' bytes; ' +
  Object.entries(templates).map(([id, value]) => id + '=' + value.actualTrimmedInlineBytes + 'B').join(', '));
