/* Build-size budgets for the production assets. Run after sync-web. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, '../web');
const size = file => fs.statSync(file).size;
const fail = [];

function check(label, file, max) {
  if (!fs.existsSync(file)) {
    fail.push(label + ' missing');
    return;
  }
  const bytes = size(file);
  if (bytes > max) fail.push(label + ' ' + bytes + ' > ' + max);
  else console.log(label + ': ' + bytes + ' bytes');
}

check('editor entry', path.join(web, 'v8/dist/editor.js'), 4096);
const chunks = fs.readdirSync(path.join(web, 'v8/dist/chunks')).filter(name => name.startsWith('app-'));
for (const name of chunks) check('editor app chunk ' + name, path.join(web, 'v8/dist/chunks', name), 220 * 1024);
check('admin bundle', path.join(web, 'admin/dist/app.js'), 200 * 1024);
check('shared core css', path.join(web, 'v8/shared/core.css'), 8 * 1024);

const templateDir = path.join(web, 'v8/dist/chunks');
for (const name of fs.readdirSync(templateDir)) {
  if (!/^(0[1-8]-[a-z-]+)-/.test(name)) continue;
  check('template chunk ' + name, path.join(templateDir, name), 20 * 1024);
}

if (fail.length) {
  console.error('Build budget failures:\n- ' + fail.join('\n- '));
  process.exit(1);
}
console.log('build budgets OK');
