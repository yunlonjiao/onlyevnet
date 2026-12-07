/* Builds cloud/web (the Worker's static assets) from the repo's front end:
   /admin/ (organizer platform) and /v8/ (Studio editor + renderer). cloud/web is generated
   and git-ignored; run through npm run check / dev / deploy. */
import {cpSync,rmSync,mkdirSync,writeFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import './generate-runtime-css.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),cloud=path.resolve(here,'..'),repo=path.resolve(cloud,'..'),out=path.join(cloud,'web');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const dir of ['admin','v8','collect','signup']){
  if(!existsSync(path.join(repo,dir)))throw new Error('missing '+dir+'/ in the repository root');
  cpSync(path.join(repo,dir),path.join(out,dir),{recursive:true,filter:src=>!/[\/](node_modules|\.git)([\/]|$)/.test(src)});
}
/* Shared core CSS for migrated templates. */
mkdirSync(path.join(out,'v8/shared'),{recursive:true});
cpSync(path.join(repo,'v8/shared/core.css'),path.join(out,'v8/shared/core.css'));
writeFileSync(path.join(out,'index.html'),'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/admin/"><title>OnlyEvent Studio</title></head><body><p>正在进入 OnlyEvent Studio… <a href="/admin/">点击进入</a></p></body></html>\n');
// The organizer platform and editor are tools, not content to be indexed. Visitor sites get their own robots.txt from the Worker.
writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /admin/\nDisallow: /v8/\nDisallow: /collect/\nDisallow: /signup/\nDisallow: /api/\nDisallow: /media/\n');
const count=d=>readdirSync(d).reduce((n,f)=>{const p=path.join(d,f);return n+(statSync(p).isDirectory()?count(p):1)},0);
console.log('cloud/web ready: '+count(out)+' files');

/* Production editor: one ESM bundle instead of discovering the full module tree. */
await build({
  entryPoints:[path.join(repo,'v8/editor/studio-entry.js')],
  bundle:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outdir:path.join(out,'v8/dist'),
  entryNames:'editor',
  splitting:false,
  external:['/v8/vendor/*'],
  logLevel:'warning',
  plugins:[{name:'v8',setup(b){b.onResolve({filter:/^\/v8\//},args=>((args.path==='/v8/dist/selection-inspectors.js'||args.path==='/v8/editor/studio-selection-inspectors.js'||args.path==='/v8/dist/page-inspectors.js'||args.path==='/v8/editor/studio-simple-inspectors.js'||args.path==='/v8/dist/custom-pages.js'||args.path==='/v8/editor/studio-custom-pages-entry.js')||args.path.startsWith('/v8/vendor/')||/^\/v8\/templates\/0[2-8]-/.test(args.path))?{path:args.path,external:true}:{path:path.join(repo,args.path)})}}]
});
const selectionBuild=await build({
  entryPoints:[path.join(repo,'v8/editor/studio-selection-inspectors.js')],
  bundle:true,
  metafile:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outfile:path.join(out,'v8/dist/selection-inspectors.js'),
  logLevel:'warning',
  plugins:[{name:'v8',setup(b){b.onResolve({filter:/^\/v8\//},args=>({path:path.join(repo,args.path)}))}}]
});
const customBuild=await build({
  entryPoints:[path.join(repo,'v8/editor/studio-custom-pages-entry.js')],
  bundle:true,
  metafile:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outfile:path.join(out,'v8/dist/custom-pages.js'),
  logLevel:'warning',
  plugins:[{name:'v8',setup(b){b.onResolve({filter:/^\/v8\//},args=>({path:path.join(repo,args.path)}))}}]
});
const pageBuild=await build({
  entryPoints:[path.join(repo,'v8/editor/studio-simple-inspectors.js')],
  bundle:true,
  metafile:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outfile:path.join(out,'v8/dist/page-inspectors.js'),
  logLevel:'warning',
  plugins:[{name:'v8',setup(b){b.onResolve({filter:/^\/v8\//},args=>({path:path.join(repo,args.path)}))}}]
});
{
  const file=path.join(out,'v8/index.html');
  const html=readFileSync(file,'utf8').replace('<script type="module"','<script>window.__OE_PROD_ASSETS__=true</script><script type="module"').replace('/v8/editor/studio-entry.js','/v8/dist/editor.js');
  writeFileSync(file,html);
}

/* Production admin: one minified ESM bundle instead of 14 module requests. */
await build({
  entryPoints:[path.join(repo,'admin/app.js')],
  bundle:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outfile:path.join(out,'admin/dist/app.js'),
  logLevel:'warning',
  plugins:[{name:'admin',setup(b){b.onResolve({filter:/^\/(v8|admin)\//},args=>({path:path.join(repo,args.path)}))}}]
});
{
  const file=path.join(out,'admin/index.html');
  const html=readFileSync(file,'utf8').replace('/admin/app.js','/admin/dist/app.js');
  writeFileSync(file,html);
}

/* Module preload hints. The editor is plain ES modules: each file is only discovered after its
   importer has loaded, so a cold visit pays one network round trip per level of the import tree
   (about 6 for the editor, then about 5 more for the preview frame it creates). Hints listing the whole
   tree let the browser fetch every module in one parallel round. Source files stay untouched. */
import {readFileSync} from 'node:fs';
const IMPORT_RE=/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"](\/[^'"\s]+\.js(?:\?[^'"\s]*)?)['"]/g;
function moduleGraph(entries){
  const seen=new Set(),queue=[...entries];
  while(queue.length){
    const url=queue.shift();if(seen.has(url))continue;seen.add(url);
    const file=path.join(out,url.split('?')[0]);if(!existsSync(file))continue;
    const text=readFileSync(file,'utf8');IMPORT_RE.lastIndex=0;let m;
    while((m=IMPORT_RE.exec(text)))queue.push(m[1]);
  }
  return [...seen].filter(u=>existsSync(path.join(out,u.split('?')[0])));
}
function addPreloadHints(htmlPath){
  const file=path.join(out,htmlPath);let html=readFileSync(file,'utf8');
  const entries=[...html.matchAll(/<script[^>]*type="module"[^>]*src="(\/[^"]+)"/g)].map(m=>m[1]);
  for(const m of html.matchAll(/import\((['"])(\/[^'"]+)\1\)/g))entries.push(m[2]);
  const urls=moduleGraph(entries).filter(u=>!/\/v8\/vendor\//.test(u)&&!/\/v8\/templates\/0[2-8]-/.test(u)&&!/\/v8\/dist\/selection-inspectors\.js/.test(u)&&!/\/v8\/editor\/studio-selection-inspectors\.js/.test(u)&&!/\/v8\/dist\/page-inspectors\.js/.test(u)&&!/\/v8\/editor\/studio-simple-inspectors\.js/.test(u)&&!/\/v8\/dist\/custom-pages\.js/.test(u)&&!/\/v8\/editor\/studio-custom-pages-entry\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/fixes0[5-6]\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/mobile-fixes-tea\.js/.test(u)&&!/\/v8\/renderer\/export\.js/.test(u)&&!/\/v8\/templates\/ip-only-visual-variants\.js/.test(u)&&!/\/v8\/renderer\/ip-only-component-adapters\.js/.test(u)&&!/\/v8\/renderer\/catalogue-book\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/activities\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/base\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/guide\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/booths\.js/.test(u)&&!/\/v8\/renderer\/runtime-style\/generated\//.test(u));
  if(!urls.length||!html.includes('</head>'))return 0;
  const hints=urls.slice(0,24);
  html=html.replace('</head>',hints.map(u=>'<link rel="modulepreload" href="'+u+'">').join('')+'</head>');
  writeFileSync(file,html);return hints.length;
}
const hinted={};
for(const page of ['v8/index.html','v8/render.html','admin/index.html'])hinted[page]=addPreloadHints(page);
console.log('modulepreload hints: '+Object.entries(hinted).map(([p,n])=>p+' '+n).join(', '));

/* Build one self-contained preview bundle per template. The registry keeps readable source paths in
   local development; only the built copy is rewritten. */
{
  const previewFiles=readFileSync(path.join(out,'v8/templates/preview-registry.js'),'utf8');
  const entries=[...previewFiles.matchAll(/'\/v8\/templates\/(\d\d-[a-z0-9-]+)-preview\.js'/g)].map(m=>path.join(repo,'v8/templates/'+m[1]+'-preview.js'));
  await build({
    entryPoints:entries,
    bundle:true,
    minify:true,
    format:'esm',
    platform:'browser',
    target:'esnext',
    outdir:path.join(out,'v8/dist/previews'),
    entryNames:'[name]',
    logLevel:'warning',
    plugins:[{name:'preview',setup(b){b.onResolve({filter:/^\/v8\//},args=>({path:path.join(repo,args.path)}))}}]
  });
  const registryFile=path.join(out,'v8/templates/preview-registry.js');
  const rewritten=readFileSync(registryFile,'utf8').replace(/'\/v8\/templates\/(\d\d-[a-z0-9-]+-preview)\.js'/g,"'/v8/dist/previews/$1.js'");
  writeFileSync(registryFile,rewritten);
  console.log('preview bundles: '+entries.length);
}

/* Previews load on demand (see v8/templates/preview-registry.js), so the hint list for the open template is
   chosen in the page from the ?template= parameter: its module graph is fetched in parallel with the editor. */
{
  const registry=readFileSync(path.join(out,'v8/templates/preview-registry.js'),'utf8');
  const graphs={};
  for(const m of registry.matchAll(/'(\d\d-[a-z0-9-]+)':'(\/v8\/(?:templates|dist\/previews)\/[^']+)'/g))graphs[m[1]]=moduleGraph([m[2]]);
  const file=path.join(out,'v8/index.html');let html=readFileSync(file,'utf8');
  const script='<script>(function(){var G='+JSON.stringify(graphs)+',t=new URLSearchParams(location.search).get("template"),l=G[t]||G["01-ip-only"]||[];l.forEach(function(u){var k=document.createElement("link");k.rel="modulepreload";k.href=u;document.head.appendChild(k)})})()</script>';
  if(html.includes('<head>')){writeFileSync(file,html.replace('<head>','<head>'+script));console.log('template preload graphs: '+Object.keys(graphs).length)}
}

/* Content-version every editor/admin module and stylesheet so repeat visits can use immutable cache. */
function walkFiles(dir,acc=[]){
  for(const name of readdirSync(dir)){
    const file=path.join(dir,name);const st=statSync(file);
    if(st.isDirectory())walkFiles(file,acc);else acc.push(file);
  }
  return acc;
}
const cacheFiles=walkFiles(out).filter(f=>/\.(?:js|css)$/.test(f)&&/[\\/](?:v8|admin)[\\/]/.test(f)).sort();
const editorFile=path.join(out,'v8/dist/editor.js');
const EDITOR_VERSION=createHash('sha256').update(readFileSync(editorFile)).digest('hex').slice(0,12);
const hash=createHash('sha256');
for(const file of cacheFiles){hash.update(path.relative(out,file));hash.update(readFileSync(file))}
const BUILD_VERSION=hash.digest('hex').slice(0,12);
/* The source version is the readable base; the deployed module gets the content hash
   appended at build time so releases no longer need a manual version bump commit. */
{
  const versionFile=path.join(out,'v8','version.js');
  if(existsSync(versionFile)){
    const text=readFileSync(versionFile,'utf8');
    const base=(text.match(/STUDIO_VERSION='([^'+]+)/)||[])[1];
    if(base){
      const next=text.replace(/STUDIO_VERSION='[^']*'/,"STUDIO_VERSION='"+base+'+'+BUILD_VERSION+"'");
      if(next!==text)writeFileSync(versionFile,next);
    }
  }
}
const LOCAL_IMPORT=/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])((?:\.{1,2}\/|\/)[^'"\s]+?\.js(?:\?[^'"\s]*)?)\2/g;
const ver=url=>{const [base,hash='']=String(url).split('#');const [pathname,query='']=base.split('?');const params=new URLSearchParams(query);params.set('v',pathname==='/v8/dist/editor.js'?EDITOR_VERSION:BUILD_VERSION);return pathname+'?'+params.toString()+(hash?'#'+hash:'')};
for(const file of cacheFiles.filter(f=>f.endsWith('.js')&&f!==editorFile)){
  const text=readFileSync(file,'utf8');
  const next=text.replace(LOCAL_IMPORT,(m,prefix,quote,url)=>prefix+quote+ver(url)+quote).replace('/v8/shared/core.css','/v8/shared/core.css?v='+BUILD_VERSION);
  if(next!==text)writeFileSync(file,next);
}
const previewRegistryFile=path.join(out,'v8/templates/preview-registry.js');
const previewBundleRe=new RegExp("'/v8/dist/previews/([^']+)\\.js'","g");
writeFileSync(previewRegistryFile,readFileSync(previewRegistryFile,'utf8').replace(previewBundleRe,(m,name)=>"'/v8/dist/previews/"+name+".js?v="+BUILD_VERSION+"'"));
for(const file of walkFiles(out).filter(f=>/\.html$/.test(f))){
  const text=readFileSync(file,'utf8');
  const next=text.replace(/(\b(?:src|href)=["'])(\/(?:v8|admin)\/[^"']+\.(?:js|css))(["'])/g,(m,prefix,url,suffix)=>prefix+ver(url)+suffix)
    .replace(/"(\/(?:v8|admin)\/[^"]+\.(?:js|css))"/g,(m,url)=>'"'+ver(url)+'"');
  if(next!==text)writeFileSync(file,next);
}
console.log('asset version: '+BUILD_VERSION);
