import fs from 'node:fs';
import path from 'node:path';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import {createStaticServer} from './static-server.mjs';

const require = createRequire(import.meta.url);
const {PNG} = require('../node_modules/playwright-core/lib/utilsBundle.js');
const pixelmatch = require('../node_modules/playwright-core/lib/third_party/pixelmatch.js');
if (!process.argv[2]) throw Error('Supply a reference project directory containing studio/');
const reference = path.resolve(process.argv[2]);
const current = fileURLToPath(new URL('../../', import.meta.url));
const ids = fs.readdirSync(path.join(reference,'studio/templates'),{withFileTypes:true})
  .filter(entry=>entry.isDirectory() && /^0[1-8]-/.test(entry.name)).map(entry=>entry.name).sort();
if (ids.length !== 8) throw Error('Expected eight reference templates');
const out = path.resolve('test-results/compare-'+Date.now());
fs.mkdirSync(out,{recursive:true});
console.log(out);

async function openPage(server,id,width) {
  const page = await browser.newPage({viewport:{width,height:width===390?844:900},reducedMotion:'reduce'});
  page.on('pageerror',error=>{ console.error(id,error); process.exitCode=1; });
  const url = 'http://127.0.0.1:'+server.address().port+'/studio/preview.html?template='+id+'&project=visual-'+width+'&embed=1';
  await page.goto(url);
  await page.locator('#pvLoading').waitFor({state:'hidden',timeout:12000});
  const frame = page.frameLocator('#previewFrame');
  await frame.locator('body[data-oe-ready]').waitFor({state:'attached'});
  // The original preview repeats its initialization after 900 and 1800 ms.
  // Start both scroll sequences after the final initialization.
  await page.waitForTimeout(2100);
  await frame.locator('body').evaluate(async()=>{await document.fonts.ready});
  return page;
}

const subpages = ['booths','activities','guests','guide'];
async function show(page,section) {
  const frame = page.frameLocator('#previewFrame');
  if (section==='home') return true;
  if (subpages.includes(section)) {
    await frame.locator('.nav .links a[href="#'+section+'"]').evaluate(el=>el.click(),undefined,{timeout:4000});
    return true;
  }
  const target = frame.locator('#'+section);
  if (!await target.isVisible() || (await target.boundingBox()).height<40) return false;
  await target.evaluate(el=>window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.scrollY),behavior:'instant'}));
  return true;
}

const browser = await chromium.launch();
const servers = [reference,current].map(dir=>createStaticServer(path.resolve(dir)));
const results = [];
try {
  await Promise.all(servers.map(server=>once(server.listen(0,'127.0.0.1'),'listening')));
  for (const width of [390,1440]) for (const id of ids) {
    const pages = await Promise.all(servers.map(server=>openPage(server,id,width)));
    const sections = ['home','tickets','community','sponsors',...(id.startsWith('01')?subpages:[])];
    for (const section of sections) {
      const visible = await Promise.all(pages.map(page=>show(page,section)));
      if (!visible.some(Boolean)) continue;
      await pages[0].waitForTimeout(500);
      const images = await Promise.all(pages.map(page=>page.screenshot({animations:'disabled',caret:'hide'})));
      if (process.argv.includes('--save-reference')) {
        const suffix = section==='home'?'':'-'+(subpages.includes(section)?'page-':'')+section;
        const file = 'template-'+id+'-'+width+suffix+'-'+process.platform+'.png';
        fs.writeFileSync(path.join(out,file),images[0]);
      }
      const [a,b] = images.map(img=>PNG.sync.read(img));
      const delta = pixelmatch(a.data,b.data,null,a.width,a.height,{threshold:0.2})/(a.width*a.height);
      results.push({id,width,section,delta,visible});
      if (delta>0.01 || visible[0]!==visible[1]) {
        process.exitCode=1;
        console.error(id,width,section,delta);
        images.forEach((img,i)=>fs.writeFileSync(path.join(out,[id,width,section,i].join('-')+'.png'),img));
      }
    }
    await Promise.all(pages.map(page=>page.close()));
    fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));
  }
  console.log(results.length,'comparisons, maximum difference',Math.max(...results.map(r=>r.delta)));
} finally {
  await browser.close();
  servers.forEach(server=>server.close());
}
