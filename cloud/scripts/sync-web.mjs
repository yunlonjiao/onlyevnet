import {inspectorChunks} from '../../studio/editor/inspectors/chunks.js';
const inspectorPaths=new Set(Object.values(inspectorChunks).flatMap(({source,dist})=>[source,dist]));
/* Builds cloud/web (the Worker's static assets) from the repo's front end:
   /admin/ (organizer platform) and /studio/ (Studio editor + renderer). cloud/web is generated
   and git-ignored; run through npm run check / dev / deploy. */
import {cpSync,rmSync,mkdirSync,writeFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {build} from 'esbuild';
import './generate-runtime-css.mjs';
import './generate-template-style-sources.mjs';
import {buildVisitorRuntime} from './build-visitor-runtime.mjs';
await buildVisitorRuntime();
const here=path.dirname(fileURLToPath(import.meta.url)),cloud=path.resolve(here,'..'),repo=path.resolve(cloud,'..'),out=path.join(cloud,'web');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
for(const dir of ['admin','studio','collect','signup']){
  if(!existsSync(path.join(repo,dir)))throw new Error('missing '+dir+'/ in the repository root');
  cpSync(path.join(repo,dir),path.join(out,dir),{recursive:true,filter:src=>!/[\/](node_modules|\.git)([\/]|$)/.test(src)});
}
/* Shared core CSS for migrated templates. */
mkdirSync(path.join(out,'studio/shared'),{recursive:true});
cpSync(path.join(repo,'studio/shared/core.css'),path.join(out,'studio/shared/core.css'));
writeFileSync(path.join(out,'index.html'),'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=/admin/"><title>OnlyEvent Studio</title></head><body><p>正在进入 OnlyEvent Studio… <a href="/admin/">点击进入</a></p></body></html>\n');
// The organizer platform and editor are tools, not content to be indexed. Visitor sites get their own robots.txt from the Worker.
writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /admin/\nDisallow: /studio/\nDisallow: /collect/\nDisallow: /signup/\nDisallow: /api/\nDisallow: /media/\n');
const count=d=>readdirSync(d).reduce((n,f)=>{const p=path.join(d,f);return n+(statSync(p).isDirectory()?count(p):1)},0);
console.log('cloud/web ready: '+count(out)+' files');

// Project modules use explicit .js paths. Resolve them from their importer
// without searching parent directories for package metadata.
function projectModules({editor=false}={}){
  return {name:'project-modules',setup(builder){
    builder.onResolve({filter:/\.js$/},args=>{
      if(args.kind==='entry-point')return {path:args.path};
      if(args.path.startsWith('./')||args.path.startsWith('../')){
        return {path:path.resolve(args.resolveDir,args.path)};
      }
      if(!args.path.startsWith('/studio/')&&!args.path.startsWith('/admin/'))return;
      if(editor&&(inspectorPaths.has(args.path)||args.path.startsWith('/studio/vendor/')||/^\/studio\/templates\/0[2-8]-/.test(args.path))){
        return {path:args.path,external:true};
      }
      return {path:path.join(repo,args.path)};
    });
  }};
}

/* Production editor: one ESM bundle instead of discovering the full module tree. */
const editorBuild=await build({
  metafile:true,
  entryPoints:[path.join(repo,'studio/editor/studio-entry.js')],
  bundle:true,
  minify:true,
  format:'esm',
  platform:'browser',
  target:'esnext',
  outdir:path.join(out,'studio/dist'),
  entryNames:'editor',
  splitting:false,
  external:['/studio/vendor/*'],
  logLevel:'warning',
  plugins:[projectModules({editor:true})]
});
for (const {source,dist} of Object.values(inspectorChunks)) {
  await build({
    entryPoints:[path.join(repo,source)],
    bundle:true,
    metafile:true,
    minify:true,
    format:'esm',
    platform:'browser',
    target:'esnext',
    outfile:path.join(out,dist),
    logLevel:'warning',
    plugins:[projectModules()]
  });
}
{
  const file=path.join(out,'studio/index.html');
  const html=readFileSync(file,'utf8').replace('<script type="module"','<script>window.__OE_PROD_ASSETS__=true</script><script type="module"').replace('/studio/editor/studio-entry.js','/studio/dist/editor.js');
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
  plugins:[projectModules()]
});
{
  const file=path.join(out,'admin/index.html');
  const html=readFileSync(file,'utf8').replace('/admin/app.js','/admin/dist/app.js');
  writeFileSync(file,html);
}

/* Follow static imports only. Template variants, inspectors and export code
   remain demand-loaded. Resolve relative specifiers as browser URLs. */
import {readFileSync} from 'node:fs';
const STATIC_MODULE=/(?:\bfrom\s*|\bimport\s*)['"]((?:\.{1,2}\/|\/)[^'"\s]+\.js(?:\?[^'"\s]*)?)['"]/g;
function moduleGraph(entries){
  const seen=new Set(),queue=[...entries];
  for(const url of queue){
    if(seen.has(url)||url.startsWith('/studio/vendor/'))continue;
    const file=path.join(out,url.split('?')[0]);
    if(!existsSync(file))continue;
    seen.add(url);
    const parent=new URL(url,'https://build.local');
    for(const [,specifier] of readFileSync(file,'utf8').matchAll(STATIC_MODULE)){
      const dependency=new URL(specifier,parent);
      queue.push(dependency.pathname+dependency.search);
    }
  }
  return [...seen];
}
function addPreloadHints(htmlPath){
  const file=path.join(out,htmlPath);let html=readFileSync(file,'utf8');
  const entries=[...html.matchAll(/<script[^>]*type="module"[^>]*src="(\/[^"]+)"/g)].map(m=>m[1]);
  for(const m of html.matchAll(/import\((['"])(\/[^'"]+)\1\)/g))entries.push(m[2]);
  const urls=moduleGraph(entries);
  if(!urls.length||!html.includes('</head>'))return 0;
  const hints=urls.slice(0,24);
  html=html.replace('</head>',hints.map(u=>'<link rel="modulepreload" href="'+u+'">').join('')+'</head>');
  writeFileSync(file,html);return hints.length;
}
const hinted={};
for(const page of ['studio/index.html','studio/render.html','admin/index.html'])hinted[page]=addPreloadHints(page);
console.log('modulepreload hints: '+Object.entries(hinted).map(([p,n])=>p+' '+n).join(', '));

/* Build one self-contained preview bundle per template. The manifest keeps readable source paths in
   local development; only the built copy is rewritten. */
{
  const previewFiles=readFileSync(path.join(out,'studio/templates/template-manifest.js'),'utf8');
  const entries=[...previewFiles.matchAll(/preview:'\/studio\/templates\/(\d\d-[a-z0-9-]+)-preview\.js'/g)].map(m=>path.join(repo,'studio/templates/'+m[1]+'-preview.js'));
  await build({
    entryPoints:entries,
    charset:'utf8',
    bundle:true,
    minify:true,
    format:'esm',
    platform:'browser',
    target:'esnext',
    outdir:path.join(out,'studio/dist/previews'),
    entryNames:'[name]',
    logLevel:'warning',
    plugins:[projectModules()]
  });
  const manifestFile=path.join(out,'studio/templates/template-manifest.js');
  const rewritten=readFileSync(manifestFile,'utf8').replace(/'\/studio\/templates\/(\d\d-[a-z0-9-]+-preview)\.js'/g,"'/studio/dist/previews/$1.js'");
  writeFileSync(manifestFile,rewritten);
  console.log('preview bundles: '+entries.length);
}

/* Previews load on demand (see studio/templates/preview-registry.js), so the hint list for the open template is
   chosen in the page from the ?template= parameter: its module graph is fetched in parallel with the editor. */
{
  const registry=readFileSync(path.join(out,'studio/templates/template-manifest.js'),'utf8');
  const graphs={};
  for(const m of registry.matchAll(/id:'(\d\d-[a-z0-9-]+)',preview:'([^']+)'/g))graphs[m[1]]=moduleGraph([m[2]]);
  const file=path.join(out,'studio/index.html');let html=readFileSync(file,'utf8');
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
const cacheFiles=walkFiles(out).filter(f=>/\.(?:js|css)$/.test(f)&&/[\\/](?:studio|admin)[\\/]/.test(f)).sort();
const editorFile=path.join(out,'studio/dist/editor.js');
const assetHash=file=>createHash('sha256').update(readFileSync(file)).digest('hex').slice(0,12);
// Version the standalone dependencies before hashing the editor that imports them.
const editorAssets=new Map([
  '/studio/vendor/cropperjs.js','/studio/vendor/qrcode.js',
  ...Object.values(inspectorChunks).map(chunk=>chunk.dist)
].map(url=>[url,assetHash(path.join(out,url))]));
const editorSource=readFileSync(editorFile,'utf8').replace(
  /(["'])(\/studio\/(?:vendor|dist)\/[^"'?]+\.js)(\?[^"']*)?\1/g,
  (match,quote,url,query)=>{
    if(!editorAssets.has(url))return match;
    const params=new URLSearchParams(query);
    params.set('v',editorAssets.get(url));
    return quote+url+'?'+params+quote;
  }
);
writeFileSync(editorFile,editorSource);
const EDITOR_VERSION=assetHash(editorFile);
const hash=createHash('sha256');
for(const file of cacheFiles){hash.update(path.relative(out,file));hash.update(readFileSync(file))}
const BUILD_VERSION=hash.digest('hex').slice(0,12);
/* The source version is the readable base; the deployed module gets the content hash
   appended at build time so releases no longer need a manual version bump commit. */
{
  const versionFile=path.join(out,'studio','version.js');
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
const ver=url=>{const [base,hash='']=String(url).split('#');const [pathname,query='']=base.split('?');const params=new URLSearchParams(query);params.set('v',pathname==='/studio/dist/editor.js'?EDITOR_VERSION:BUILD_VERSION);return pathname+'?'+params.toString()+(hash?'#'+hash:'')};
for(const file of cacheFiles.filter(f=>f.endsWith('.js')&&f!==editorFile)){
  const text=readFileSync(file,'utf8');
  const next=text.replace(LOCAL_IMPORT,(m,prefix,quote,url)=>prefix+quote+ver(url)+quote).replace('/studio/shared/core.css','/studio/shared/core.css?v='+BUILD_VERSION);
  if(next!==text)writeFileSync(file,next);
}
const previewRegistryFile=path.join(out,'studio/templates/template-manifest.js');
const previewBundleRe=new RegExp("'/studio/dist/previews/([^']+)\\.js'","g");
writeFileSync(previewRegistryFile,readFileSync(previewRegistryFile,'utf8').replace(previewBundleRe,(m,name)=>"'/studio/dist/previews/"+name+".js?v="+BUILD_VERSION+"'"));
for(const file of walkFiles(out).filter(f=>/\.html$/.test(f))){
  const text=readFileSync(file,'utf8');
  const next=text.replace(/(\b(?:src|href)=["'])(\/(?:studio|admin)\/[^"']+\.(?:js|css))(["'])/g,(m,prefix,url,suffix)=>prefix+ver(url)+suffix)
    .replace(/"(\/(?:studio|admin)\/[^"]+\.(?:js|css))"/g,(m,url)=>'"'+ver(url)+'"');
  if(next!==text)writeFileSync(file,next);
}
// Resolve lazy template entries against this release without changing the
// editor bundle hash when only a template's dependencies have changed.
const imports={};
for(const output of Object.values(editorBuild.metafile.outputs)){
  for(const dependency of output.imports){
    if(dependency.external&&dependency.path.startsWith('/studio/templates/')){
      imports[dependency.path]=ver(dependency.path);
    }
  }
}
const studioHtml=path.join(out,'studio/index.html');
const importMap='<script type="importmap">'+JSON.stringify({imports})+'</script>';
writeFileSync(studioHtml,readFileSync(studioHtml,'utf8').replace('<head>','<head>'+importMap));
console.log('asset version: '+BUILD_VERSION);
