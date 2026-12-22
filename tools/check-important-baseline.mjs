// Ratchet: the number of `!important` per file may only go down.
// Usage: node tools/check-important-baseline.mjs [--write]
import {readdirSync, readFileSync, writeFileSync, existsSync, statSync} from 'node:fs';
import {join, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = process.env.OE_ROOT || fileURLToPath(new URL('..', import.meta.url));
const baselinePath = join(root, 'tools', 'important-baseline.json');
const SCAN = ['studio', 'admin'];
const SKIP = new Set(['vendor', 'node_modules', 'dist', 'build', '.cache', 'coverage', 'generated', 'generated.js']);
const IMPORTANT = /!\s*important/gi;

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else if (/\.(css|js)$/.test(name)) yield p;
  }
}

const counts = {};
for (const top of SCAN) {
  const dir = join(root, top);
  if (!existsSync(dir)) continue;
  for (const file of walk(dir)) {
    const n = (readFileSync(file, 'utf8').match(IMPORTANT) || []).length;
    if (n) counts[relative(root, file).split(sep).join('/')] = n;
  }
}

if (process.argv.includes('--write')) {
  if (existsSync(baselinePath)) {
    const previous = JSON.parse(readFileSync(baselinePath, 'utf8'));
    const increases = [];
    for (const [file, n] of Object.entries(counts)) {
      if (!(file in previous)) continue;
      if (n > previous[file]) increases.push(`${file}: ${n} > baseline ${previous[file]}`);
    }
    const previousTotal = Object.values(previous).reduce((sum, n) => sum + n, 0);
    const nextTotal = Object.values(counts).reduce((sum, n) => sum + n, 0);
    if (nextTotal > previousTotal) increases.push(`total: ${nextTotal} > baseline ${previousTotal}`);
    if (increases.length) {
      if (process.argv.includes('--allow-increase')) {
        console.warn('!important baseline increased on purpose:\n  ' + increases.join('\n  '));
      } else {
        console.error('!important baseline may only go down; refusing --write:\n  ' + increases.join('\n  '));
        process.exit(1);
      }
    }
  }
  const sorted = Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(baselinePath, JSON.stringify(sorted, null, 2) + '\n');
  console.log('baseline written:', Object.keys(sorted).length, 'files');
  process.exit(0);
}

if (!existsSync(baselinePath)) {
  console.error('Missing tools/important-baseline.json. Run: node tools/check-important-baseline.mjs --write');
  process.exit(1);
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const failures = [];
for (const [file, n] of Object.entries(counts)) {
  const allowed = baseline[file] ?? 0;
  if (n > allowed) failures.push(`${file}: ${n} > baseline ${allowed}`);
}
if (failures.length) {
  console.error('!important increased:\n  ' + failures.join('\n  '));
  console.error('Remove the new !important, or scope the rule instead of overriding.');
  process.exit(1);
}
const lowered = Object.keys(baseline).filter(file => (counts[file] ?? 0) < baseline[file]);
if (lowered.length) console.log('Lowered (run with --write to lock in):', lowered.join(', '));
console.log('!important baseline OK');
