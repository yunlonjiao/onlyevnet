// Pull-driven store ZIP stream. Holds at most one entry's bytes at a time and
// emits central directory/EOCD after all entries. ZIP64 metadata is emitted
// automatically when entry count, sizes or central-directory offsets overflow
// their classic 16/32-bit fields. Individual entry bytes still must fit memory.
import {crc32} from './zip.js';
const encoder=new TextEncoder();
const FOUR_GB=0xffffffff;
function localHeader(name,crc,size){
  const header=new Uint8Array(30+name.length),view=new DataView(header.buffer);
  view.setUint32(0,0x04034b50,true);view.setUint16(4,20,true);view.setUint16(6,0x0800,true);view.setUint32(14,crc,true);view.setUint32(18,size,true);view.setUint32(22,size,true);view.setUint16(26,name.length,true);header.set(name,30);return header;
}
function centralHeader(name,crc,size,offset,forceZip64=false){
  const needSize=size>FOUR_GB||forceZip64,needOffset=offset>FOUR_GB||forceZip64,zip64=needSize||needOffset,extra=new Uint8Array((zip64?4:0)+(needSize?16:0)+(needOffset?8:0)),ev=new DataView(extra.buffer);
  if(zip64){ev.setUint16(0,1,true);ev.setUint16(2,extra.length-4,true);let at=4;if(needSize){ev.setBigUint64(at,BigInt(size),true);ev.setBigUint64(at+8,BigInt(size),true);at+=16}if(needOffset){ev.setBigUint64(at,BigInt(offset),true)}}
  const header=new Uint8Array(46+name.length+extra.length),view=new DataView(header.buffer);
  view.setUint32(0,0x02014b50,true);view.setUint16(4,zip64?45:20,true);view.setUint16(6,zip64?45:20,true);view.setUint16(8,0x0800,true);view.setUint32(16,crc,true);view.setUint32(20,needSize?FOUR_GB:size,true);view.setUint32(24,needSize?FOUR_GB:size,true);view.setUint16(28,name.length,true);view.setUint16(30,extra.length,true);view.setUint32(42,needOffset?FOUR_GB:offset,true);header.set(name,46);if(extra.length)header.set(extra,46+name.length);return header;
}
function endRecords(count,centralSize,centralOffset,forceZip64=false){
  const zip64=forceZip64||count>0xffff||centralSize>FOUR_GB||centralOffset>FOUR_GB,parts=[];
  if(zip64){
    const record=new Uint8Array(56),rv=new DataView(record.buffer);rv.setUint32(0,0x06064b50,true);rv.setBigUint64(4,44n,true);rv.setUint16(12,45,true);rv.setUint16(14,45,true);rv.setBigUint64(24,BigInt(count),true);rv.setBigUint64(32,BigInt(count),true);rv.setBigUint64(40,BigInt(centralSize),true);rv.setBigUint64(48,BigInt(centralOffset),true);
    const locator=new Uint8Array(20),lv=new DataView(locator.buffer);lv.setUint32(0,0x07064b50,true);lv.setBigUint64(8,BigInt(centralOffset+centralSize),true);lv.setUint32(16,1,true);parts.push(record,locator);
  }
  const eocd=new Uint8Array(22),view=new DataView(eocd.buffer);view.setUint32(0,0x06054b50,true);view.setUint16(8,Math.min(count,0xffff),true);view.setUint16(10,Math.min(count,0xffff),true);view.setUint32(12,zip64?FOUR_GB:centralSize,true);view.setUint32(16,zip64?FOUR_GB:centralOffset,true);parts.push(eocd);return parts;
}
export function createZipStream(entries,{forceZip64=false}={}){
  const iterator=entries[Symbol.asyncIterator](),centrals=[],queue=[];let finished=false,offset=0,centralSize=0;
  function finalize(){queue.push(...centrals,...endRecords(centrals.length,centralSize,offset,forceZip64));finished=true}
  async function fill(){
    const next=await iterator.next();if(next.done){finalize();return}
    const entry=next.value,bytes=entry.bytes instanceof Uint8Array?entry.bytes:new Uint8Array(entry.bytes),name=encoder.encode(String(entry.path).replace(/^\/+/,''));
    if(!name.length||name.some(byte=>byte===92))throw new Error('invalid zip path');
    if(bytes.length>FOUR_GB||!Number.isSafeInteger(offset)||offset>Number.MAX_SAFE_INTEGER-0x100000)throw Object.assign(new Error('single entry exceeds streaming ZIP64 limits'),{code:'ZIP64_REQUIRED'});
    const crc=crc32(bytes),central=centralHeader(name,crc,bytes.length,offset,forceZip64);queue.push(localHeader(name,crc,bytes.length),bytes);centrals.push(central);centralSize+=central.length;offset+=30+name.length+bytes.length;
  }
  return new ReadableStream({
    async pull(controller){try{if(!queue.length&&!finished)await fill();const chunk=queue.shift();if(chunk)controller.enqueue(chunk);else if(finished)controller.close()}catch(error){controller.error(error)}},
    async cancel(){try{await iterator.return?.()}catch{}}
  });
}
