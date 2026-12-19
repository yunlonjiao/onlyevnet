/* Guards the codebase against new copy-paste duplicates.
   Self-contained modules that are inlined into exported HTML and per-template
   visual copies are intentional, so they are excluded explicitly. */
import fs from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';

const repo = fileURLToPath(new URL('../', import.meta.url));
const roots = ['studio', 'admin', 'cloud/src'];
const exclude = [
  /visual-(?:core|body)\.js$/,
  /renderer[\\/](?:product-spotlight|street-spotlight|export)\.js$/,
  /renderer[\\/]vendor[\\/]/
];

const files = [];
function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    const path = join(dir, name);
    const stat = fs.statSync(path);
    if (stat.isDirectory()) walk(path);
    else if (name.endsWith('.js')) files.push(path);
  }
}
for (const root of roots) walk(join(repo, root));

const normalize = body => body
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/[^\n]*/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const functions = [];
for (const path of files) {
  if (exclude.some(re => re.test(path))) continue;
  const rel = relative(repo, path);
  const source = fs.readFileSync(path, 'utf8');
  const re = /(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/g;
  let match;
  while ((match = re.exec(source))) {
    const start = source.indexOf('{', match.index);
    let depth = 1;
    let index = start + 1;
    while (index < source.length && depth) {
      if (source[index] === '{') depth++;
      else if (source[index] === '}') depth--;
      index++;
    }
    const body = source.slice(start + 1, index - 1);
    if (body.length < 150) continue;
    functions.push({name: match[1], file: rel, normalized: normalize(body)});
  }
}

const groups = new Map();
for (const fn of functions) {
  if (!groups.has(fn.normalized)) groups.set(fn.normalized, []);
  groups.get(fn.normalized).push(fn);
}
const duplicates = [...groups.values()].filter(group => new Set(group.map(fn => fn.file)).size > 1);

if (duplicates.length) {
  console.error('Duplicate function bodies found:');
  for (const group of duplicates) {
    console.error('- ' + group.map(fn => fn.name + '@' + fn.file).join(' | '));
  }
  process.exit(1);
}
console.log('duplication check OK: ' + functions.length + ' functions, 0 cross-file duplicates');
