import test from 'node:test';
import assert from 'node:assert/strict';
import {projectStateKey} from '../../studio/editor/project-keys.js';
import {makeEditableProjectArchive,prepareRestoreFromEditableArchive} from '../../admin/editable-project-archive.js';
import {readProjectZip} from '../../studio/shared/zip.js';

test('editable project archive embeds media, validates integrity and remaps URLs to self-contained data URLs',async()=>{
  const project={id:'p1',templateId:'01-ip-only',name:'Archive',updatedAt:'2026-01-01T00:00:00Z'},state={templateId:'01-ip-only',eventName:'Archive',poster:'/media/uploads/u/a.png',thumb:'https://example.com/media/variants/p/a/h1/w480.webp'},map=new Map([[projectStateKey(project.templateId,project.id),JSON.stringify(state)]]),storage={getItem:key=>map.get(key)||null,setItem:(key,val)=>map.set(key,val),removeItem:key=>map.delete(key)};
  const bytes=await makeEditableProjectArchive([project],storage,{createdAt:'2026-01-01T00:00:00Z',loadProjectMedia:async key=>key.includes('variants')?new Uint8Array([82,73,70,70,2]):new Uint8Array([1,2,3])});
  const files=readProjectZip(bytes);assert.ok(files.some(file=>file.path==='manifest.json'));assert.ok(files.some(file=>file.path==='media/uploads/u/a.png'));assert.ok(files.some(file=>file.path==='media/variants/p/a/h1/w480.webp'));
  const prepared=await prepareRestoreFromEditableArchive(bytes);assert.equal(prepared.manifest.privateDataIncluded,false);assert.equal(prepared.mediaCount,2);assert.match(prepared.backup.records[0].state.poster,/^data:image\/png;base64,/);assert.match(prepared.backup.records[0].state.thumb,/^data:image\/webp;base64,/);assert.ok(!JSON.stringify(prepared.backup).includes('/media/uploads'));
  const tampered=bytes.slice();tampered[100]^=0xff;await assert.rejects(()=>prepareRestoreFromEditableArchive(tampered),/完整性校验失败|ZIP CRC/);
});
