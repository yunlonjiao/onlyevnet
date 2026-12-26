// Pull-driven store ZIP stream. Holds at most one entry's bytes at a time and
// emits central directory/EOCD after all entries. ZIP32 is guarded explicitly:
// if size/offset exceeds 4GiB-1 the stream fails instead of silently overflowing.
import {crc32} from './zip.js';
const encoder=new TextEncoder();
function localHeader(name,crc,size){const header=new Uint8Array(30+name.length),view=new DataView(header.buffer);view.setUint32(0,0x04034b50,true);view.setUint16(4,20,true);view.setUint16(6,0x0800,true);view.setUint32(14,crc,true);view.setUint32(18,size,true);view.setUint32(22,size,true);view.setUint16(26,name.length,true);header.set(name,30);return header}
function centralHeader(name,crc,size,offset){const header=new Uint8Array(46+name.length),view=new DataView(header.buffer);view.setUint32(0,0x02014b50,true);view.setUint16(4,20,true);view.setUint16(6,20,true);view.setUint16(8,0x0800,true);view.setUint32(16,crc,true);view.setUint32(20,size,true);view.setUint32(24,size,true);view.setUint16(28,name.length,true);view.setUint32(42,offset,true);header.set(name,46);return header}
export function createZipStream(entries){
  const iterator=entries[Symbol.asyncIterator](),centrals=[],queue=[];let finished=false,offset=0,centralSize=0;
  function finalize(){const eocd=new Uint8Array(22),view=new DataView(eocd.buffer);view.setUint32(0,0x06054b50,true);view.setUint16(8,centrals.length,true);view.setUint16(10,centrals.length,true);view.setUint32(12,centralSize,true);view.setUint32(16,offset,true);queue.push(...centrals,eocd);finished=true}
  async function fill(){const next=await iterator.next();if(next.done){finalize();return}const entry=next.value,bytes=entry.bytes instanceof Uint8Array?entry.bytes:new Uint8Array(entry.bytes),name=encoder.encode(String(entry.path).replace(/^\/+/,''));if(!name.length||name.some(byte=>byte===92))throw new Error('invalid zip path');if(bytes.length>0xffffffff||offset>0xffffffff||centralSize>0xffffffff)throw Object.assign(new Error('archive exceeds ZIP32 limit'),{code:'ZIP64_REQUIRED'});const crc=crc32(bytes);queue.push(localHeader(name,crc,bytes.length),bytes);const central=centralHeader(name,crc,bytes.length,offset);centrals.push(central);centralSize+=central.length;offset+=30+name.length+bytes.length}
  return new ReadableStream({
    async pull(controller){try{if(!queue.length&&!finished)await fill();const chunk=queue.shift();if(chunk)controller.enqueue(chunk);else if(finished)controller.close()}catch(error){controller.error(error)}},
    async cancel(reason){try{await iterator.return?.()}catch{}}
  });
}
