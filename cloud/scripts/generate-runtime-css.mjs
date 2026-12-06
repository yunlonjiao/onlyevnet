/* Regenerate template-01 activity CSS without legacy !important overrides.
   Source of truth stays the four activity modules; stripped files are build inputs. */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve(here, '../../v8/renderer/runtime-style');
const files = ['activities-overview.js', 'activities-program.js', 'activities-detail.js', 'activities-consolidated.js', 'base.js', 'booths.js', 'guide-editorial.js', 'standalone-pages.js', 'guide-cards.js', 'guide-access.js'];

for (const file of files) {
  const source = fs.readFileSync(path.join(dir, file), 'utf8');
  const stripped = source.replace(/!important/g, '');
  fs.writeFileSync(path.join(dir, file.replace('.js', '-stripped.js')), stripped);
}
const guideImports=[['guideEditorialChunk','guide-editorial'],['standalonePagesChunk','standalone-pages'],['guideCardsChunk','guide-cards'],['guideAccessChunk','guide-access']];
const guideAggregate=guideImports.map(([name,file])=>"import {"+name+" as "+file.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())+"} from './"+file+"-stripped.js';").join('\n')+'\n'+"export const guideChunk="+guideImports.map(([,file])=>file.replace(/-([a-z])/g,(_,c)=>c.toUpperCase())).join('+')+';\n';
fs.writeFileSync(path.join(dir,'guide-stripped.js'),guideAggregate);
console.log('stripped runtime css regenerated');
