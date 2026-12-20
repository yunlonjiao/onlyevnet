/* Build-size and first-screen budgets for the production assets. Run after sync-web. */
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, '../web');
const fail = [];
const check = (label, file, max) => {
  if (!fs.existsSync(file)) return fail.push(label + ' missing');
  const bytes = fs.statSync(file).size;
  if (bytes > max) fail.push(label + ' ' + bytes + ' > ' + max);
  else console.log(label + ': ' + bytes + ' bytes');
};

check('editor bundle', path.join(web, 'v8/dist/editor.js'), 250 * 1024);
check('admin bundle', path.join(web, 'admin/dist/app.js'), 200 * 1024);
check('shared core css', path.join(web, 'v8/shared/core.css'), 8 * 1024);

/* The editor must stay one request. Extra editor chunks mean the build regressed to splitting. */
const chunkDir = path.join(web, 'v8/dist/chunks');
if (fs.existsSync(chunkDir) && fs.readdirSync(chunkDir).some(name => name.startsWith('app-'))) {
  fail.push('editor generated app-* chunks again');
}

/* Preview bundles are one request per template, not one per source module. */
const previewDir = path.join(web, 'v8/dist/previews');
const previews = fs.existsSync(previewDir) ? fs.readdirSync(previewDir).filter(name => name.endsWith('-preview.js')) : [];
if (previews.length !== 8) fail.push('expected 8 preview bundles, found ' + previews.length);
for (const name of previews) check('preview ' + name, path.join(previewDir, name), 220 * 1024);
for (const name of ['selection-inspectors.js','page-inspectors.js','custom-pages.js']) check('lazy ' + name, path.join(web, 'v8/dist', name), 30 * 1024);

/* First screen: editor bundle + styles + mobile shell only. Lazy assets must not be preloaded. */
const indexFile = path.join(web, 'v8/index.html');
if (!fs.existsSync(indexFile)) fail.push('v8/index.html missing');
else {
  const html = fs.readFileSync(indexFile, 'utf8');
  const urls = new Set();
  for (const m of html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g)) urls.add(m[1].split('?')[0]);
  for (const m of html.matchAll(/<script[^>]+type="module"[^>]+src="([^"]+)"/g)) urls.add(m[1].split('?')[0]);
  if (urls.size > 8) fail.push('editor first screen uses ' + urls.size + ' module requests > 8');
  if ([...urls].some(url => url.includes('/v8/vendor/'))) fail.push('lazy vendor asset is preloaded');
  if ([...urls].some(url => /\/v8\/templates\/0[2-8]-/.test(url))) fail.push('non-active template is preloaded');
  if ([...urls].some(url => /selection-inspectors\.js/.test(url))) fail.push('selection inspector chunk is preloaded');
  if ([...urls].some(url => /page-inspectors\.js/.test(url))) fail.push('page inspector chunk is preloaded');
  if ([...urls].some(url => /custom-pages\.js/.test(url))) fail.push('custom pages chunk is preloaded');

  /* The editor URL must be content-addressed, so unrelated deploys keep it cached. */
  const editor = fs.readFileSync(path.join(web, 'v8/dist/editor.js'));
  const hash = createHash('sha256').update(editor).digest('hex').slice(0, 12);
  const match = html.match(/\/v8\/dist\/editor\.js\?v=([a-f0-9]+)/);
  if (!match || match[1] !== hash) fail.push('editor URL is not its content hash: ' + (match?.[1] || 'none') + ' != ' + hash);
}

if (fail.length) {
  console.error('Build budget failures:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('build budgets OK');
