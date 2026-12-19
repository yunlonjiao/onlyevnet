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

console.log('OnlyEvent architecture check');
console.log(`  templates: ${templateFiles.length}`);
console.log(`  renderer: ${rendererFiles.length}`);
console.log(`  mobile: ${mobileFiles.length}`);
console.log(`  desktop: ${desktopFiles.length}`);
console.log(`  generic Inspector selectors: ${genericSelectors.length} (baseline ${BASELINE_GENERIC_INSPECTOR})`);

for (const message of warnings) console.log(`  warning: ${message}`);
if (errors.length) {
  for (const message of errors) console.error(`  error: ${message}`);
  process.exit(1);
}
console.log('  OK');
