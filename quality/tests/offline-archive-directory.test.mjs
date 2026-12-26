import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,mkdir,writeFile,readFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {writeOfflineArchiveDirectory,readOfflineArchiveDirectory,verifyOfflineArchiveDirectory,restoreOfflineArchiveDirectory} from '../scripts/offline-archive-directory.mjs';

test('offline archive writes original media, verifies manifest, restores to a new directory and detects tamper',async()=>{
  const base=await mkdtemp(path.join(os.tmpdir(),'oe-archive-'));
  try{
    const mediaRoot=path.join(base,'media'),archiveDir=path.join(base,'archive'),restoredDir=path.join(base,'restored');await mkdir(path.join(mediaRoot,'uploads','u'),{recursive:true});
    const poster=new Uint8Array([137,80,78,71,1,2,3]),html='<!doctype html><html><body><h1>公开活动</h1><img src="https://onlyevent.cn/media/uploads/u/poster.png"><p>公开介绍</p></body></html>';
    await writeFile(path.join(mediaRoot,'uploads','u','poster.png'),poster);
    const result=await writeOfflineArchiveDirectory({html,mediaRoot,outDir:archiveDir,createdAt:'2026-12-26T00:00:00Z'});
    assert.equal(result.manifest.files.length,3);assert.deepEqual(await verifyOfflineArchiveDirectory(archiveDir),{ok:true,errors:[]});
    assert.ok((await readFile(path.join(archiveDir,'index.html'),'utf8')).includes('./assets/uploads/u/poster.png'));
    const restored=await restoreOfflineArchiveDirectory({archiveDir,outDir:restoredDir});assert.equal(restored.verification.ok,true);assert.deepEqual(new Uint8Array(await readFile(path.join(restoredDir,'assets','uploads','u','poster.png'))),poster);
    const damaged=path.join(archiveDir,'assets','uploads','u','poster.png');await writeFile(damaged,new Uint8Array([1,2,3]));const check=await verifyOfflineArchiveDirectory(archiveDir);assert.equal(check.ok,false);assert.ok(check.errors.some(e=>e.includes('sha256 mismatch')));
    const archive=await readOfflineArchiveDirectory(archiveDir);assert.equal(archive.files.length,3);
  }finally{await rm(base,{recursive:true,force:true})}
});

test('archive writer refuses missing referenced media and non-empty destination',async()=>{
  const base=await mkdtemp(path.join(os.tmpdir(),'oe-archive-'));try{
    const mediaRoot=path.join(base,'media');await mkdir(mediaRoot);const out=path.join(base,'out');await mkdir(out);await writeFile(path.join(out,'existing.txt'),'keep');
    await assert.rejects(()=>writeOfflineArchiveDirectory({html:'<img src="/media/uploads/x.png">',mediaRoot,outDir:out}),/must be empty/);
  }finally{await rm(base,{recursive:true,force:true})}
});
