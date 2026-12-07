import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const require = createRequire(import.meta.url);
const cli = require.resolve('@playwright/test/cli');
const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shards = Math.max(1, Number(process.env.OE_SHARDS || 4));
const started = Date.now();
const failures = [];

for (let index = 1; index <= shards; index += 1) {
  const label = `shard ${index}/${shards}`;
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(process.execPath, [
    cli,
    'test',
    '--workers=1',
    '--retries=0',
    `--shard=${index}/${shards}`,
  ], {cwd, stdio: 'inherit', env: process.env});
  if (result.status !== 0) failures.push(label);
}

const minutes = ((Date.now() - started) / 60000).toFixed(1);
if (failures.length) {
  console.error(`\nSharded smoke failed: ${failures.join(', ')} (${minutes} min)`);
  process.exit(1);
}
console.log(`\nSharded smoke passed: ${shards} shards (${minutes} min)`);
