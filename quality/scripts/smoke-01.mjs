import {spawn} from 'node:child_process';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cli = resolve(root, 'node_modules', '@playwright', 'test', 'cli.js');
const child = spawn(process.execPath, [cli, 'test', 'visual-baseline.spec.mjs'], {
  cwd: root,
  env: {...process.env, OE_VISUAL_TEMPLATES: '01-ip-only'},
  stdio: 'inherit'
});

child.on('exit', (code) => process.exit(code ?? 1));
