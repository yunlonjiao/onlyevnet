#!/usr/bin/env node
/**
 * Architecture guard for OnlyEvent.
 * Fails when a change adds a forbidden dependency or grows known structural debt.
 * Baselines may only be lowered: delete old rules instead of raising limits.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE_GENERIC_INSPECTOR = 26;

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};
const rel = (path) => path.replace(ROOT + '\\', '').replace(ROOT + '/', '').replaceAll('\\', '/');
const read = (path) => readFileSync(path, 'utf8');
const importsOf = (text) => [...text.matchAll(/(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g)].map((m) => m[1]);

const files = walk(join(ROOT, 'studio'));
const sourceFiles = files.filter((path) => /\.(js|mjs|html)$/.test(path));
const templateFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/templates/'));
const rendererFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/renderer/'));
const mobileFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/mobile/'));
const desktopFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/editor/') && !rel(path).startsWith('studio/editor/mobile/'));

const errors = [];
const warnings = [];

const forbidden = (filesList, test, label) => {
  for (const path of filesList) {
    const hit = importsOf(read(path)).find(test);
    if (hit) errors.push(`${label}: ${rel(path)} → ${hit}`);
  }
};

forbidden(templateFiles, (spec) => spec.includes('/studio/editor/') || spec.includes('/studio/app.js') || spec.includes('/studio/mobile/'), 'template must not import editor');
forbidden(rendererFiles, (spec) => spec.includes('/studio/editor/') || spec.includes('/studio/app.js'), 'renderer must not import editor');
forbidden(mobileFiles, (spec) => spec.includes('/studio/editor/desktop/'), 'mobile must not import desktop UI');
forbidden(desktopFiles, (spec) => spec.includes('/studio/mobile/'), 'desktop must not import mobile UI');

const templateStorage = templateFiles.filter((path) => /\blocalStorage\s*[.\[]/.test(read(path)));
for (const path of templateStorage) errors.push(`template must not access localStorage: ${rel(path)}`);
const appSource = read(join(ROOT, 'studio/app.js'));
if (/\b(?:localStorage|sessionStorage)\s*[.\[]/.test(appSource)) {
  errors.push('app.js must not access browser storage directly; use studio-storage');
}
if (/\bsave\s*\(\s*\)\s*;\s*send\s*\(/.test(appSource)) {
  errors.push('app.js must commit through projectStore, not save(); send()');
}
// The composition entry may keep its wiring, but new behaviour should land in a
// named editor module. Keep both numbers flat while extracting (ratchet).
const APP_LINE_BASELINE = 440;
const APP_IMPORT_BASELINE = 100;
const appLines = appSource.split('\n').length;
const appImports = (appSource.match(/^\s*import\s/gm) || []).length;
if (appLines > APP_LINE_BASELINE) errors.push(`studio/app.js grew: ${appLines} lines > ${APP_LINE_BASELINE}`);
if (appImports > APP_IMPORT_BASELINE) errors.push(`studio/app.js imports grew: ${appImports} > ${APP_IMPORT_BASELINE}`);
if (appLines < APP_LINE_BASELINE) warnings.push(`studio/app.js reduced: ${appLines} < ${APP_LINE_BASELINE}; lower its baseline`);
if (appImports < APP_IMPORT_BASELINE) warnings.push(`studio/app.js imports reduced: ${appImports} < ${APP_IMPORT_BASELINE}; lower its baseline`);

// `!important` is ratcheted per file by tools/check-important-baseline.mjs.
const css = read(join(ROOT, 'studio/styles.css'));

const genericSelectors = [];
const ruleRe = /([^{}]+)\{[^}]*\}/g;
let rule;
while ((rule = ruleRe.exec(css))) {
  for (const selector of rule[1].split(',').map((s) => s.trim())) {
    if (/^\.inspector(?:-body)?\b/.test(selector) && /(?:^|\s)(button|input|select|textarea|label)(?:\b|\[|:|$)/.test(selector)) genericSelectors.push(selector);
  }
}
if (genericSelectors.length > BASELINE_GENERIC_INSPECTOR) errors.push(`generic Inspector selectors grew: ${genericSelectors.length} > ${BASELINE_GENERIC_INSPECTOR}`);
if (genericSelectors.length < BASELINE_GENERIC_INSPECTOR) warnings.push(`generic Inspector selectors reduced: ${genericSelectors.length} < ${BASELINE_GENERIC_INSPECTOR}; lower baseline`);

// Template-specific rules belong in studio/templates/. Shared renderer/editor code
// may only shrink its existing template-id branches; the baseline is a ceiling.
const TEMPLATE_IDS = ['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const templateBaseline = JSON.parse(read(join(ROOT, 'tools/template-boundary-baseline.json')));
const templateLiterals = {};
for (const path of files.filter((file) => /\.js$/.test(file) && !rel(file).startsWith('studio/templates/') && rel(file) !== 'studio/shared/contracts.js')) {
  const text = read(path);
  let count = 0;
  for (const id of TEMPLATE_IDS) count += text.split(id).length - 1;
  if (count) templateLiterals[rel(path)] = count;
}
const templateTotal = Object.values(templateLiterals).reduce((sum, count) => sum + count, 0);
for (const [file, count] of Object.entries(templateLiterals)) {
  const allowed = templateBaseline.files[file] || 0;
  if (count > allowed) errors.push(`template-specific branch grew in shared code: ${file} ${allowed} -> ${count}`);
}
if (templateTotal > templateBaseline.total) errors.push(`template-id literals grew in shared studio code: ${templateTotal} > ${templateBaseline.total}`);
if (templateTotal < templateBaseline.total) warnings.push(`template-id literals reduced: ${templateTotal} < ${templateBaseline.total}; lower tools/template-boundary-baseline.json`);

// export.js still embeds a hand-written visitor runtime. Until the remaining
// interactions move to shared modules this size may only shrink (ratchet).
const exportSource = read(join(ROOT, 'studio/renderer/export.js'));
const runtimeStart = exportSource.indexOf('    const runtime=`');
const runtimeEnd = runtimeStart >= 0 ? exportSource.indexOf('})();`;', runtimeStart) : -1;
const runtimeSlice = runtimeEnd > runtimeStart ? exportSource.slice(runtimeStart, runtimeEnd) : '';
// Shared helpers injected with visitorSource() are the desired direction and are
// not counted; only the remaining hand-written interaction code is ratcheted.
const exportRuntimeLength = runtimeSlice.split('\n').filter((line) => !line.includes('${visitorSource(')).join('\n').length;
const EXPORT_RUNTIME_BASELINE = 20008;
if (!exportRuntimeLength) errors.push('export.js runtime literal marker not found; update check-architecture.mjs markers');
else if (exportRuntimeLength > EXPORT_RUNTIME_BASELINE) errors.push(`export.js hand-written visitor runtime grew: ${exportRuntimeLength} > ${EXPORT_RUNTIME_BASELINE}`);
else if (exportRuntimeLength < EXPORT_RUNTIME_BASELINE) warnings.push(`export.js hand-written visitor runtime reduced: ${exportRuntimeLength} < ${EXPORT_RUNTIME_BASELINE}; lower its baseline`);

console.log('OnlyEvent architecture check');
console.log(`  templates: ${templateFiles.length}`);
console.log(`  renderer: ${rendererFiles.length}`);
console.log(`  mobile: ${mobileFiles.length}`);
console.log(`  desktop: ${desktopFiles.length}`);
console.log(`  generic Inspector selectors: ${genericSelectors.length} (baseline ${BASELINE_GENERIC_INSPECTOR})`);
console.log(`  template-id literals in shared studio code: ${templateTotal} (baseline ${templateBaseline.total})`);
console.log(`  studio/app.js: ${appLines} lines, ${appImports} imports (ceiling ${APP_LINE_BASELINE}/${APP_IMPORT_BASELINE})`);
console.log(`  export.js hand-written runtime: ${exportRuntimeLength} chars (ceiling ${EXPORT_RUNTIME_BASELINE})`);

for (const message of warnings) console.log(`  warning: ${message}`);
if (errors.length) {
  for (const message of errors) console.error(`  error: ${message}`);
  process.exit(1);
}
console.log('  OK');
