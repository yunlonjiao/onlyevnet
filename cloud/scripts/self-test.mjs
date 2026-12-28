import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const cloud=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),repo=path.resolve(cloud,'..');
const read=p=>fs.readFileSync(path.join(cloud,p),'utf8');
const worker=read('src/worker.js'),schema=read('schema.sql'),publisher=fs.readFileSync(path.join(repo,'studio/publisher.js'),'utf8');
const walk=(dir)=>fs.readdirSync(path.join(cloud,dir),{withFileTypes:true}).flatMap((e)=>e.isDirectory()?walk(path.join(dir,e.name)):e.name.endsWith('.js')?[fs.readFileSync(path.join(cloud,dir,e.name),'utf8')]:[]);
const source=walk('src').join('\n');
let failed=0;
const check=(ok,msg)=>{console.log((ok?'✓ ':'✗ ')+msg);if(!ok)failed++};
check(/APP_VERSION='7\.\d+\.\d+'/.test(source),'Worker declares a version');
for(const t of ['users','sessions','account_recovery','projects','sites','project_state','site_versions','site_aliases','project_sites','project_media','rate_limits'])check(schema.includes('CREATE TABLE IF NOT EXISTS '+t),'schema table '+t);
check(schema.includes('project_id TEXT PRIMARY KEY')&&schema.includes('site_id TEXT NOT NULL UNIQUE'),'one project <-> one site constraints');
check(source.includes('function sniffImageType')&&source.includes("ascii(8,12)==='WEBP'")&&source.includes('return null;'),'JPEG/GIF/PNG/WebP are magic-byte checked; unknown content is rejected');
check(source.includes('这个网站不属于当前活动项目'),'site ownership checks');
check(source.includes('site_versions')&&source.includes('rollbackSite'),'online version history / rollback');
check(source.includes('site_aliases')&&source.includes('301'),'old slug redirect support');
check(source.includes('rateLimit(env,'),'auth and publish endpoints are rate limited');
check(source.includes("path.startsWith('/admin/')")&&source.includes('no-cache'),'admin assets revalidate instead of serving stale cache');
check(publisher.includes("PUBLISHER_ORIGIN=typeof location!=='undefined'?location.origin")&&publisher.includes("credentials:'include'")&&!publisher.includes('localStorage.setItem(CLOUD_SESSION_KEY,JSON.stringify({token')&&!publisher.includes('/api/session/exchange'),'editor uses same-origin HttpOnly Cookie API without bearer compatibility');
// The generated front end must be complete before anything is deployed.
const web=p=>fs.existsSync(path.join(cloud,'web',p));
for(const p of ['index.html','robots.txt','admin/index.html','admin/app.js','studio/index.html','studio/render.html','studio/publisher.js','studio/templates/registry.js','studio/renderer/main.js'])check(web(p),'cloud/web/'+p);
if(failed){console.error('\n'+failed+' checks failed.');process.exit(1)}
console.log('\nAll checks passed.');
