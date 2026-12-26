import test from 'node:test';
import assert from 'node:assert/strict';
import {archiveHtml,buildSiteArchive,verifySiteArchive} from '../../cloud/src/archive/site-archive.js';

const media={'uploads/u/poster.png':new Uint8Array([1,2,3,4,5]),'uploads/u/logo.webp':new Uint8Array([9,8,7])};
const publicHtml='<!doctype html><html><head><title>公开活动</title></head><body><h1>公开活动</h1><img src="https://onlyevent.cn/media/uploads/u/poster.png"><img src="/media/uploads/u/logo.webp"></body></html>';

test('offline archive includes public HTML, original media bytes, rewritten relative URLs and checksums',async()=>{
  const archived=await buildSiteArchive({html:publicHtml,getObject:async key=>media[key]||null,createdAt:'2026-12-26T00:00:00Z'});
  assert.equal(archived.manifest.format,'onlyevent-offline-archive');assert.equal(archived.manifest.version,1);assert.deepEqual(archived.files.map(f=>f.path).sort(),['assets/uploads/u/logo.webp','assets/uploads/u/poster.png','index.html','source.html']);
  assert.equal(archived.manifest.entry,'index.html');assert.equal(archived.manifest.source,'source.html');
  const index=archived.files.find(f=>f.path==='index.html').bytes;const text=new TextDecoder().decode(index);
  assert.ok(text.includes('src="./assets/uploads/u/poster.png"'));assert.ok(!text.includes('/media/uploads/'));
  const verified=await verifySiteArchive(archived);assert.deepEqual(verified,{ok:true,errors:[]});
});

test('relative and protocol-relative media URLs are extracted and rewritten consistently',()=>{
  const html='<img src="media/uploads/a.jpg"><img src="//cdn.example/media/uploads/b.png"><img src="https://example.com/media/uploads/c.webp"><img src="https://example.com/media/uploads/d.jpg?w=1"><img src="/media/variants/p/a/w480.webp">';
  const result=archiveHtml(html);
  assert.deepEqual([...result.mediaKeys].sort(),['uploads/a.jpg','uploads/b.png','uploads/c.webp','uploads/d.jpg','variants/p/a/w480.webp']);
  assert.ok(result.html.includes('src="./assets/uploads/a.jpg"'));
  assert.ok(result.html.includes('src="./assets/uploads/b.png"'));
  assert.ok(result.html.includes('src="./assets/uploads/c.webp"'));
  assert.ok(result.html.includes('src="./assets/uploads/d.jpg?w=1"'));
  assert.ok(result.html.includes('src="./assets/variants/p/a/w480.webp"'));
  assert.ok(!result.html.includes('cdn.example'));
});

test('missing media fails archive creation instead of silently incomplete backup',async()=>{
  await assert.rejects(()=>buildSiteArchive({html:'<img src="/media/uploads/u/missing.png">',getObject:async()=>null}),error=>Array.isArray(error.missing)&&error.missing[0]==='uploads/u/missing.png');
});

test('verification detects tampering and unlisted files',async()=>{
  const archived=await buildSiteArchive({html:publicHtml,getObject:async key=>media[key]||null});const copy={manifest:structuredClone(archived.manifest),files:archived.files.map(f=>({...f,bytes:new Uint8Array(f.bytes)}))};
  copy.files.find(f=>f.path==='assets/uploads/u/logo.webp').bytes[0]=42;copy.files.push({path:'unlisted.txt',bytes:new Uint8Array([1])});const verified=await verifySiteArchive(copy);
  assert.equal(verified.ok,false);assert.ok(verified.errors.some(e=>e.includes('sha256 mismatch: assets/uploads/u/logo.webp')));assert.ok(verified.errors.includes('unlisted file: unlisted.txt'));
});

test('empty archive and manifest without entry/source files fail verification',async()=>{
  assert.equal((await verifySiteArchive({manifest:{format:'onlyevent-offline-archive',version:1,files:[]},files:[]})).ok,false);
  assert.equal((await verifySiteArchive({manifest:{format:'onlyevent-offline-archive',version:1,files:[{path:'index.html',bytes:3,sha256:'bad'}],entry:'index.html',source:'source.html'},files:[{path:'index.html',bytes:new Uint8Array([1,2,3])}]})).ok,false);
});

test('archive uses only given public HTML and referenced media, not private project objects',async()=>{
  assert.deepEqual([...archiveHtml(publicHtml).mediaKeys].sort(),['uploads/u/logo.webp','uploads/u/poster.png']);
  const archived=await buildSiteArchive({html:publicHtml,getObject:async key=>media[key]||null});const manifest=JSON.stringify(archived.manifest);
  assert.ok(!manifest.includes('password'));assert.ok(!manifest.includes('collectEntries'));assert.ok(!archived.files.some(f=>f.path.includes('private')));
});
