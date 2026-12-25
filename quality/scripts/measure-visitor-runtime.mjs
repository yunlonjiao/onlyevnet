// Measure visitor runtime bytes (raw/gzip/Brotli) for baseline and candidate checkouts.
import {gzipSync,brotliCompressSync,constants as zlibConstants} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const arg=(name,fallback)=>{const index=process.argv.indexOf('--'+name);return index>=0?process.argv[index+1]:fallback};
const repo=path.resolve(arg('repo',path.resolve(here,'../..')));
const out=path.resolve(arg('out',path.join(repo,'tools/visitor-runtime-size-matrix.json')));
const generated=await import(pathToFileURL(path.join(repo,'studio/visitor/visitor-runtime.generated.js')).href);
const ids=['01-ip-only','02-scrapbook','03-creator-market','04-creator-catalogue','05-live-poster','06-band-live','07-tea-party','08-birthday'];
const bytes=text=>Buffer.byteLength(text);
const row=(id,source)=>({id,raw:bytes(source),gzip:gzipSync(Buffer.from(source),{level:9}).byteLength,brotli:brotliCompressSync(Buffer.from(source),{params:{[zlibConstants.BROTLI_PARAM_QUALITY]:11}}).byteLength});
const report={generatedBy:'quality/scripts/measure-visitor-runtime.mjs',repo,full:row('full',generated.VISITOR_RUNTIME_SOURCE),templates:ids.map(id=>row(id,generated.VISITOR_RUNTIME_SOURCES[id]))};
writeFileSync(out,JSON.stringify(report,null,2)+'\n','utf8');
console.log(JSON.stringify(report,null,2));
