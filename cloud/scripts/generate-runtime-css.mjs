/* Regenerate template-01 activity CSS without legacy !important overrides.
   Source of truth stays the four activity modules; stripped files are build inputs. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here, '../../v8/renderer/runtime-style');
const files = ['activities-overview.js', 'activities-program.js', 'activities-detail.js', 'activities-consolidated.js', 'base.js', 'guide.js'];

for (const file of files) {
  const source = fs.readFileSync(path.join(dir, file), 'utf8');
  const stripped = source.replace(/!important/g, '');
  fs.writeFileSync(path.join(dir, file.replace('.js', '-stripped.js')), stripped);
}
console.log('stripped runtime css regenerated');
