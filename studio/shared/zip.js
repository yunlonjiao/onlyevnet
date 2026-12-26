// Small store-method ZIP (ZIP32) writer/reader used by organizer-side editable
// project archives. Limits are checked before allocating/copying entries.
const encoder=new TextEncoder(),decoder=new TextDecoder();
const table=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
export function zipCrc32(bytes){let crc=0xffffffff;for(const byte of bytes)crc=table[(crc^byte)&255]^(crc>>>8);return(crc^0xffffffff)>>>0}
export function createProjectZip(files){
  const locals=[],centrals=[];let offset=0;
  for(const file of files){
    const name=encoder.encode(String(file.path).replace(/^\/+/,'')),data=file.bytes instanceof Uint8Array?file.bytes:new Uint8Array(file.bytes),crc=zipCrc32(data);if(data.length>0xffffffff||offset>0xffffffff)throw new Error('项目包超过普通 ZIP 4GB 限制');
    const local=new Uint8Array(30+name.length),lv=new DataView(local.buffer);lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x800,true);lv.setUint32(14,crc,true);lv.setUint32(18,data.length,true);lv.setUint32(22,data.length,true);lv.setUint16(26,name.length,true);local.set(name,30);
    const central=new Uint8Array(46+name.length),cv=new DataView(central.buffer);cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,name.length,true);cv.setUint32(42,offset,true);central.set(name,46);
    locals.push(local,data);centrals.push(central);offset+=local.length+data.length;
  }
  const centralSize=centrals.reduce((sum,part)=>sum+part.length,0),eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,centrals.length,true);ev.setUint16(10,centrals.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
  const out=new Uint8Array(offset+centralSize+22);let at=0;for(const part of [...locals,...centrals,eocd]){out.set(part,at);at+=part.length}return out;
}
export function readProjectZip(input){
  const bytes=input instanceof Uint8Array?input:new Uint8Array(input),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let eocd=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){eocd=i;break}if(eocd<0)throw new Error('不是有效的项目 ZIP');if(view.getUint16(eocd+4,true)!==0||view.getUint16(eocd+6,true)!==0)throw new Error('不支持分卷 ZIP');const count=view.getUint16(eocd+10,true),size=view.getUint32(eocd+12,true),start=view.getUint32(eocd+16,true);if(count===0xffff||size===0xffffffff||start===0xffffffff)throw new Error('暂不支持 ZIP64 可编辑项目包');if(start+size>eocd||start+size+view.getUint16(eocd+20,true)!==eocd)throw new Error('ZIP 目录损坏');
  const files=[];let at=start;
  for(let index=0;index<count;index++){
    if(at+46>bytes.length||view.getUint32(at,true)!==0x02014b50)throw new Error('ZIP 目录损坏');const method=view.getUint16(at+10,true),crc=view.getUint32(at+16,true),compressed=view.getUint32(at+20,true),uncompressed=view.getUint32(at+24,true),nameLength=view.getUint16(at+28,true),extraLength=view.getUint16(at+30,true),commentLength=view.getUint16(at+32,true),localOffset=view.getUint32(at+42,true);if(method!==0||compressed!==uncompressed)throw new Error('项目包包含不支持的压缩格式');if(localOffset+30>bytes.length||view.getUint32(localOffset,true)!==0x04034b50)throw new Error('ZIP 文件头损坏');const localName=view.getUint16(localOffset+26,true),localExtra=view.getUint16(localOffset+28,true),dataStart=localOffset+30+localName+localExtra,name=decoder.decode(bytes.slice(at+46,at+46+nameLength));if(dataStart+compressed>bytes.length)throw new Error('ZIP 文件数据损坏');const data=bytes.slice(dataStart,dataStart+compressed);if(zipCrc32(data)!==crc)throw new Error('ZIP CRC 校验失败：'+name);files.push({path:name,bytes:data});at+=46+nameLength+extraLength+commentLength;
  }
  if(at!==start+size)throw new Error('ZIP 目录长度不一致');return files;
}
