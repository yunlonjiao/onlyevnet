// Minimal standards-compliant ZIP (store method) for offline archives. No
// compression dependency: images are already compressed and HTML is small.
const encoder=new TextEncoder();
const crcTable=(()=>{const table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}return table})();
export function crc32(bytes){let crc=0xffffffff;for(const byte of bytes)crc=crcTable[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0}
export function createZip(files){
  const entries=files.map(file=>({name:encoder.encode(String(file.path).replace(/^\/+/,'')),data:file.bytes instanceof Uint8Array?file.bytes:new Uint8Array(file.bytes)})),locals=[],centrals=[];let offset=0;
  for(const entry of entries){
    if(!entry.name.length||entry.name.some(byte=>byte===92))throw new Error('invalid zip path');const name=entry.name.length,crc=crc32(entry.data),local=new Uint8Array(30+name),view=new DataView(local.buffer);
    view.setUint32(0,0x04034b50,true);view.setUint16(4,20,true);view.setUint16(6,0x0800,true);view.setUint16(8,0,true);view.setUint16(10,0,true);view.setUint16(12,0,true);view.setUint32(14,crc,true);view.setUint32(18,entry.data.length,true);view.setUint32(22,entry.data.length,true);view.setUint16(26,name,true);view.setUint16(28,0,true);local.set(entry.name,30);
    const central=new Uint8Array(46+name),cv=new DataView(central.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);cv.setUint16(10,0,true);cv.setUint16(12,0,true);cv.setUint16(14,0,true);cv.setUint32(16,crc,true);cv.setUint32(20,entry.data.length,true);cv.setUint32(24,entry.data.length,true);cv.setUint16(28,name,true);cv.setUint16(30,0,true);cv.setUint16(32,0,true);cv.setUint16(34,0,true);cv.setUint16(36,0,true);cv.setUint32(38,0,true);cv.setUint32(42,offset,true);central.set(entry.name,46);
    locals.push(local,entry.data);centrals.push(central);offset+=local.length+entry.data.length;
  }
  const centralSize=centrals.reduce((sum,part)=>sum+part.length,0),eocd=new Uint8Array(22),view=new DataView(eocd.buffer);view.setUint32(0,0x06054b50,true);view.setUint16(8,entries.length,true);view.setUint16(10,entries.length,true);view.setUint32(12,centralSize,true);view.setUint32(16,offset,true);
  const total=offset+centralSize+eocd.length,out=new Uint8Array(total);let at=0;for(const part of [...locals,...centrals,eocd]){out.set(part,at);at+=part.length}return out;
}
