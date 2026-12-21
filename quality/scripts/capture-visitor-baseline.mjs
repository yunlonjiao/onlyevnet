// Records the pre-runtime-bundle reference for all eight templates. Run with
//   node quality/scripts/capture-visitor-baseline.mjs
// from the repository root. The profile is evidence for before/after review,
// not a byte-for-byte snapshot (the three export sizes are expected to move
// when the visitor runtime becomes a real bundle).
import {once} from 'node:events';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';
import {OFFICIAL_TEMPLATE_IDS} from '../../studio/templates/template-manifest.js';

process.env.NO_PROXY = '127.0.0.1,localhost';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const output = path.resolve(process.argv[2] || path.join(root, 'tools/visitor-runtime-baseline.json'));
const server = createStaticServer(root);
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({headless: true});

function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

async function exportHtml(page) {
  return await page.evaluate(() => new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('OE_EXPORT_HTML timed out')), 30000);
    addEventListener('message', (event) => {
      if (event.data?.type !== 'OE_EXPORT_HTML_RESULT') return;
      clearTimeout(timer);
      resolve(event.data.html);
    });
    document.querySelector('#liveFrame').contentWindow.postMessage({type: 'OE_EXPORT_HTML'}, location.origin);
  }));
}

function exportShape(html) {
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(match => match[1]);
  const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(match => match[1]);
  const externalScripts = [...html.matchAll(/<script[^>]*\bsrc=["']([^"']+)/g)].map(match => match[1]);
  return {
    htmlBytes: Buffer.byteLength(html),
    inlineScriptCount: scripts.length,
    inlineScriptBytes: scripts.reduce((sum, value) => sum + Buffer.byteLength(value), 0),
    inlineStyleBytes: styles.reduce((sum, value) => sum + Buffer.byteLength(value), 0),
    externalScripts,
    // The free-name contract test reads the largest script. Record which one
    // later so a split build cannot silently hide its entry runtime elsewhere.
    largestInlineScriptBytes: Math.max(0, ...scripts.map(value => Buffer.byteLength(value))),
    legacySerializedRuntime: html.includes('const mods=S.modules||{},standalone=')
  };
}

try {
  const templates = {};
  for (const id of OFFICIAL_TEMPLATE_IDS) {
    const samples = [];
    let html = '';
    for (let run = 0; run < 3; run++) {
      const context = await browser.newContext({viewport: {width: 1440, height: 900}});
      const page = await context.newPage();
      const started = performance.now();
      await page.goto(origin + '/studio/?template=' + id + '&project=visitor-baseline', {waitUntil: 'domcontentloaded'});
      await page.waitForFunction(() => /editor-ready|renderer-ready/.test(document.documentElement.dataset.oeBoot || ''), {timeout: 30000});
      await page.waitForFunction(() => {
        const doc = document.querySelector('#liveFrame')?.contentDocument;
        const text = (doc?.body?.innerText || '').trim();
        return text.length > 20 && !/Loading preview/.test(text);
      }, {timeout: 30000});
      const readyMs = Math.round(performance.now() - started);
      const preview = await page.evaluate(() => {
        const frame = document.querySelector('#liveFrame');
        const win = frame?.contentWindow;
        const doc = win?.document;
        if (!win || !doc) return null;
        const resources = win.performance.getEntriesByType('resource');
        const scriptResources = resources.filter(entry => entry.initiatorType === 'script');
        const hero = doc.querySelector('.hero');
        const heroBox = hero?.getBoundingClientRect();
        return {
          jsRequests: scriptResources.length,
          jsEncodedBytes: scriptResources.reduce((sum, entry) => sum + (entry.encodedBodySize || 0), 0),
          resourceCount: resources.length,
          domNodes: doc.querySelectorAll('*').length,
          textLength: (doc.body?.innerText || '').length,
          hero: heroBox ? {width: Math.round(heroBox.width), height: Math.round(heroBox.height)} : null,
          scrollWidth: doc.documentElement.scrollWidth,
          clientWidth: doc.documentElement.clientWidth,
          loader: !!doc.querySelector('#loader')
        };
      });
      if (!preview) throw new Error('liveFrame was not available for ' + id);
      samples.push({readyMs, ...preview});
      if (run === 0) html = await exportHtml(page);
      await context.close();
    }
    const context = await browser.newContext({viewport: {width: 1440, height: 900}});
    const visitor = await context.newPage();
    await visitor.setContent(html, {waitUntil: 'domcontentloaded'});
    const exportPage = await visitor.evaluate(() => {
      const hero = document.querySelector('.hero');
      const box = hero?.getBoundingClientRect();
      return {
        domNodes: document.querySelectorAll('*').length,
        textLength: (document.body?.innerText || '').length,
        hero: box ? {width: Math.round(box.width), height: Math.round(box.height)} : null,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      };
    });
    await context.close();
    const sorted = key => median(samples.map(sample => sample[key]));
    templates[id] = {
      preview: {
        readyMsMedian: sorted('readyMs'),
        readyMs: samples.map(sample => sample.readyMs),
        jsRequests: samples[0].jsRequests,
        jsEncodedBytes: sorted('jsEncodedBytes'),
        resourceCount: samples[0].resourceCount,
        domNodes: sorted('domNodes'),
        textLength: sorted('textLength'),
        hero: samples[0].hero,
        scrollWidth: samples[0].scrollWidth,
        clientWidth: samples[0].clientWidth,
        loader: samples[0].loader
      },
      export: {...exportShape(html), ...exportPage}
    };
    console.log(id, JSON.stringify({preview: templates[id].preview, export: templates[id].export}));
  }
  const baseline = {
    capturedAt: new Date().toISOString(),
    commit: process.env.OE_BASELINE_COMMIT || null,
    browser: browser.version(),
    viewport: {width: 1440, height: 900},
    note: 'Pre-visitor-bundle baseline: preview is the live Studio renderer; export is generated from the editor before any runtime-bundle change. Performance medians are local headless Chromium on Windows and are comparisons, not service-level promises.',
    templates
  };
  writeFileSync(output, JSON.stringify(baseline, null, 2) + '\n', 'utf8');
  console.log('wrote ' + output);
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
