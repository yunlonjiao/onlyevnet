#!/usr/bin/env node
/**
 * Architecture guard for OnlyEvent.
 * Fails when a change adds a forbidden dependency or grows known structural debt.
 * Baselines may only be lowered: delete old rules instead of raising limits.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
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
import {analyzeModules} from '../quality/scripts/module-graph.mjs';
const files = walk(join(ROOT, 'studio'));
const sourceFiles = files.filter((path) => /\.(js|mjs|html)$/.test(path));
const templateFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/templates/'));
const rendererFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/renderer/'));
const mobileFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/mobile/'));
const desktopFiles = sourceFiles.filter((path) => rel(path).startsWith('studio/editor/') && !rel(path).startsWith('studio/editor/mobile/'));

const errors = [];
const warnings = [];

const sources = new Map();
for (const dir of ['studio','admin','cloud/src','collect','signup']) {
  for (const file of walk(join(ROOT,dir))) {
    if (/\.(js|mjs|html)$/.test(file)) sources.set(rel(file), read(file));
  }
}
const graph = analyzeModules(sources);
errors.push(...graph.errors);
console.log(`Dependency graph: ${sources.size} files, ${graph.edges} edges`);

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
const APP_LINE_BASELINE = 284;
const APP_IMPORT_BASELINE = 70;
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
for (const path of files.filter((file) => /\.js$/.test(file) && !rel(file).startsWith('studio/templates/') && rel(file) !== 'studio/shared/contracts.js' && rel(file) !== 'studio/visitor/visitor-runtime.generated.js' && !rel(file).startsWith('studio/visitor/generated/') && !rel(file).startsWith('studio/renderer/runtime-style/generated/'))) {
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

// The exported visitor runtime is a built bundle (studio/visitor/entry.js).
// The export path must consume that artifact, never serialize functions into
// the HTML again.
for (const path of files.filter(file => /\.js$/.test(file) && !rel(file).endsWith('.generated.js'))) {
  const source = read(path);
  if (/visitorSource\(|\.toString\(\)\s*\.replace\(|Function\.prototype\.toString/.test(source)) {
    errors.push(`visitor runtime path serializes a function again: ${rel(path)}`);
  }
}
const exportRuntime = read(join(ROOT, 'studio/renderer/export-runtime.js'));
if (!exportRuntime.includes('VISITOR_RUNTIME_SOURCE') || !exportRuntime.includes('OnlyEventVisitor.mountVisitor(')) {
  errors.push('export-runtime.js must inline the built VISITOR_RUNTIME_SOURCE and call OnlyEventVisitor.mountVisitor');
}
const visitorEntry = read(join(ROOT, 'studio/visitor/entry.js'));
if (!/export function mountVisitor\s*\(/.test(visitorEntry)) errors.push('studio/visitor/entry.js must export mountVisitor');
if (!/return\s*\{\s*destroy\s*\(/.test(visitorEntry)) errors.push('studio/visitor/entry.js mountVisitor must return {destroy}');
if (!existsSync(join(ROOT, 'studio/visitor/visitor-runtime.generated.js'))) errors.push('visitor runtime bundle is missing; run cloud/scripts/build-visitor-runtime.mjs');

console.log('OnlyEvent architecture check');
console.log(`  templates: ${templateFiles.length}`);
console.log(`  renderer: ${rendererFiles.length}`);
console.log(`  mobile: ${mobileFiles.length}`);
console.log(`  desktop: ${desktopFiles.length}`);
console.log(`  generic Inspector selectors: ${genericSelectors.length} (baseline ${BASELINE_GENERIC_INSPECTOR})`);
console.log(`  template-id literals in shared studio code: ${templateTotal} (baseline ${templateBaseline.total})`);
console.log(`  studio/app.js: ${appLines} lines, ${appImports} imports (ceiling ${APP_LINE_BASELINE}/${APP_IMPORT_BASELINE})`);
console.log('  visitor runtime: bundled (studio/visitor/entry.js -> visitor-runtime.generated.js)');

for (const message of warnings) console.log(`  warning: ${message}`);
if (errors.length) {
  for (const message of errors) console.error(`  error: ${message}`);
  process.exit(1);
}
console.log('  OK');
