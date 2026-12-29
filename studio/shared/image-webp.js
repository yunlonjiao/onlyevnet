const WEBP_MIME='image/webp';
const WEBP_QUALITY=.9;

function ascii(bytes,start,end){return String.fromCharCode(...bytes.subarray(start,end))}
function u24(bytes,offset,value){bytes[offset]=value&255;bytes[offset+1]=(value>>8)&255;bytes[offset+2]=(value>>16)&255}

function imageKind(bytes){
 if(bytes.length>=8&&bytes[0]===0x89&&ascii(bytes,1,4)==='PNG')return 'png';
 if(bytes.length>=3&&bytes[0]===0xFF&&bytes[1]===0xD8&&bytes[2]===0xFF)return 'jpeg';
 if(bytes.length>=6&&(ascii(bytes,0,6)==='GIF87a'||ascii(bytes,0,6)==='GIF89a'))return 'gif';
 if(bytes.length>=12&&ascii(bytes,0,4)==='RIFF'&&ascii(bytes,8,12)==='WEBP')return 'webp';
 return '';
}

function gifFrameCount(bytes){
 const tableFlag=bytes[10];let offset=13;
 if(tableFlag&128)offset+=3*(1<<((tableFlag&7)+1));
 const skipBlocks=()=>{while(offset<bytes.length){const size=bytes[offset++];if(!size)break;offset+=size}};
 let frames=0;
 while(offset<bytes.length){
  const marker=bytes[offset++];
  if(marker===0x3B)break;
  if(marker===0x21){offset++;skipBlocks();continue}
  if(marker===0x2C){
   frames++;
   if(offset+9>bytes.length)break;
   const packed=bytes[offset+8];offset+=9;
   if(packed&128)offset+=3*(1<<((packed&7)+1));
   offset++;skipBlocks();continue;
  }
  break;
 }
 return frames;
}

function webpIsAnimated(bytes){
 let offset=12;
 while(offset+8<=bytes.length){
  const id=ascii(bytes,offset,offset+4),size=bytes[offset+4]|bytes[offset+5]<<8|bytes[offset+6]<<16|bytes[offset+7]<<24;
  if(id==='VP8X'&&offset+9<bytes.length&&(bytes[offset+8]&2))return true;
  if(id==='ANIM')return true;
  offset+=8+size+(size&1);
 }
 return false;
}

function webpChunks(bytes){
 const out=[];let offset=12;
 while(offset+8<=bytes.length){
  const id=ascii(bytes,offset,offset+4),size=bytes[offset+4]|bytes[offset+5]<<8|bytes[offset+6]<<16|bytes[offset+7]<<24;
  const end=offset+8+size;if(end>bytes.length)break;
  out.push({id,data:bytes.subarray(offset+8,end)});
  offset=end+(size&1);
 }
 return out;
}

function chunk(id,payload){
 const out=new Uint8Array(8+payload.length+(payload.length&1));
 for(let i=0;i<4;i++)out[i]=id.charCodeAt(i);
 const size=payload.length;
 out[4]=size&255;out[5]=(size>>8)&255;out[6]=(size>>16)&255;out[7]=(size>>24)&255;
 out.set(payload,8);
 return out;
}

async function canvasWebp(canvas,quality){
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,WEBP_MIME,quality));
 if(!blob||blob.type!==WEBP_MIME)throw new Error('当前浏览器无法生成 WebP 图片');
 return blob;
}

async function decodeBitmap(blob){
 try{return await createImageBitmap(blob,{imageOrientation:'from-image'})}
 catch{return await createImageBitmap(blob)}
}

async function stillToWebp(blob,{quality,maxEdge}){
 const bitmap=await decodeBitmap(blob);
 try{
  const scale=maxEdge>0?Math.min(1,maxEdge/Math.max(bitmap.width,bitmap.height)):1;
  const width=Math.max(1,Math.round(bitmap.width*scale)),height=Math.max(1,Math.round(bitmap.height*scale));
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const context=canvas.getContext('2d',{alpha:true});
  if(!context)throw new Error('2d canvas context unavailable');
  context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';
  context.clearRect(0,0,width,height);context.drawImage(bitmap,0,0,width,height);
  return await canvasWebp(canvas,quality);
 }finally{bitmap.close?.()}
}

async function animatedGifToWebp(bytes,{quality,maxEdge}){
 if(typeof ImageDecoder!=='function')throw new Error('当前浏览器无法将 GIF 动图转换为 WebP，请使用新版 Chrome 或 Edge');
 const decoder=new ImageDecoder({data:bytes,type:'image/gif'});
 try{
  await decoder.tracks.ready;await decoder.completed;
  const track=decoder.tracks.selectedTrack;
  if(!track||track.frameCount<2)throw new Error('GIF 动图没有可转换的帧');
  let width=0,height=0,anyAlpha=false;const frames=[];
  for(let index=0;index<track.frameCount;index++){
   const {image}=await decoder.decode({frameIndex:index,completeFramesOnly:true});
   try{
    if(!width){
     const scale=maxEdge>0?Math.min(1,maxEdge/Math.max(image.displayWidth,image.displayHeight)):1;
     width=Math.max(1,Math.round(image.displayWidth*scale));height=Math.max(1,Math.round(image.displayHeight*scale));
    }
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const context=canvas.getContext('2d',{alpha:true});
    if(!context)throw new Error('2d canvas context unavailable');
    context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';
    context.clearRect(0,0,width,height);context.drawImage(image,0,0,width,height);
    const encoded=await canvasWebp(canvas,quality),parts=webpChunks(new Uint8Array(await encoded.arrayBuffer())).filter(part=>part.id==='ALPH'||part.id==='VP8 '||part.id==='VP8L');
    if(!parts.some(part=>part.id==='VP8 '||part.id==='VP8L'))throw new Error('WebP 帧编码失败');
    if(parts.some(part=>part.id==='ALPH'))anyAlpha=true;
    frames.push({parts,duration:Math.max(1,Math.min(0xFFFFFF,Math.round((image.duration||0)/1000)))});
   }finally{image.close?.()}
  }
  if(width>16777216||height>16777216)throw new Error('GIF 尺寸过大');
  const vp8x=new Uint8Array(10);vp8x[0]=0x02|(anyAlpha?0x10:0);u24(vp8x,4,width-1);u24(vp8x,7,height-1);
  const anim=new Uint8Array(6),loop=Number.isFinite(track.repetitionCount)?Math.min(65535,track.repetitionCount+1):0;
  anim[4]=loop&255;anim[5]=(loop>>8)&255;
  const chunks=[chunk('VP8X',vp8x),chunk('ANIM',anim)];
  for(const frame of frames){
   const frameSize=frame.parts.reduce((total,part)=>total+8+part.data.length+(part.data.length&1),0);
   const payload=new Uint8Array(16+frameSize);
   u24(payload,6,width-1);u24(payload,9,height-1);u24(payload,12,frame.duration);payload[15]=0x02;
   let offset=16;
   for(const part of frame.parts){
    const partChunk=chunk(part.id,part.data);payload.set(partChunk,offset);offset+=partChunk.length;
   }
   chunks.push(chunk('ANMF',payload));
  }
  const total=12+chunks.reduce((sum,item)=>sum+item.length,0),out=new Uint8Array(total),fileSize=total-8;
  out.set([82,73,70,70],0);out[4]=fileSize&255;out[5]=(fileSize>>8)&255;out[6]=(fileSize>>16)&255;out[7]=(fileSize>>24)&255;out.set([87,69,66,80],8);
  let offset=12;for(const item of chunks){out.set(item,offset);offset+=item.length}
  return new Blob([out],{type:WEBP_MIME});
 }finally{decoder.close?.()}
}

/**
 * Convert a browser image Blob/File to WebP before uploading. Static images keep
 * transparency; animated GIFs become animated WebP when ImageDecoder is available.
 */
export async function convertImageToWebp(blob,{quality=WEBP_QUALITY,maxEdge=0}={}){
 if(!(blob instanceof Blob))throw new Error('没有收到图片文件');
 const bytes=new Uint8Array(await blob.arrayBuffer()),kind=imageKind(bytes);
 if(!kind)throw new Error('文件内容不是受支持的 JPG、PNG、WebP 或 GIF 图片');
 if(kind==='webp'){
  if(webpIsAnimated(bytes)||!maxEdge||blob.size<600*1024)return new Blob([bytes],{type:WEBP_MIME});
  const bitmap=await decodeBitmap(blob);
  try{
   if(Math.max(bitmap.width,bitmap.height)<=maxEdge)return new Blob([bytes],{type:WEBP_MIME});
  }finally{bitmap.close?.()}
  return stillToWebp(blob,{quality,maxEdge});
 }
 if(kind==='gif'&&gifFrameCount(bytes)>1)return animatedGifToWebp(bytes,{quality,maxEdge});
 // PNG is often screenshots, text or transparent UI assets: keep those pixels
 // lossless in WebP. JPEG/GIF are already lossy sources, so use the requested
 // quality setting for those.
 return stillToWebp(blob,{quality:kind==='png'?1:quality,maxEdge});
}
