import test from 'node:test';
import assert from 'node:assert/strict';
import {createZip,crc32} from '../../cloud/src/archive/zip.js';

test('zip writer stores UTF-8 entries with correct CRC and local/central signatures',()=>{
  assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);
  const zip=createZip([{path:'index.html',bytes:new TextEncoder().encode('<h1>你好</h1>')},{path:'assets/uploads/u/a.jpg',bytes:new Uint8Array([1,2,3,4])}]),view=new DataView(zip.buffer,zip.byteOffset,zip.byteLength);
  assert.equal(view.getUint32(0,true),0x04034b50);assert.equal(view.getUint32(zip.length-22,true),0x06054b50);assert.equal(view.getUint16(zip.length-12,true),2);assert.equal(view.getUint16(zip.length-14,true),2);
  const nameLength=view.getUint16(26,true);assert.equal(new TextDecoder().decode(zip.slice(30,30+nameLength)),'index.html');assert.equal(view.getUint32(14,true),crc32(new TextEncoder().encode('<h1>你好</h1>')));
});
