import {cropActiveCommand} from '../shared/editor-messages.js';
import {patchFieldCommand,replaceStateCommand} from '../shared/project-commands.js';
import {readStatePath,imageTwinPath} from './studio-image-variants.js';
import {editorContractFor} from './studio-template-editor.js';
import {canvasToBlob} from './studio-canvas-download.js';
import {convertImageToWebp} from '../shared/image-webp.js';

export function createImageCropper({ $, getState, send, setDeep, checkpoint, save, finishSave, toast, storeCroppedImage, imageSlotConfig, imageSlotConfigForTwin, createStudioCropper, loadStudioCropper, openImageInspector, openTrafficInspector, refreshHero, renderRecapDialog, openEntryAnimationInspector, openCustomPageItemInspector, openProductInspector, openItemInspector }){
let activeCropper=null,cropContext=null,cropStageObserver=null;
const getCropperModule=loadStudioCropper;
async function prepareCropFile(file,cfg){
 // Current CMS fast path: most files enter the cropper immediately without re-encoding.
 const directLimit=10*1024*1024;
 if(file.size<=directLimit)return {url:URL.createObjectURL(file),optimized:false};
 try{
   const bitmap=await createImageBitmap(file);
   const long=Math.max(bitmap.width,bitmap.height),max=cfg.free?3600:3200;
   if(!long||long<=max){
     bitmap.close?.();
     return {url:URL.createObjectURL(file),optimized:false};
   }
   const scale=max/long,w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale));
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   canvas.getContext('2d',{alpha:false}).drawImage(bitmap,0,0,w,h);
   bitmap.close?.();
   const blob=await canvasToBlob(canvas,'image/webp',.92);
   return {url:URL.createObjectURL(blob),optimized:true};
 }catch(err){
   console.warn('[OnlyEvent large crop preview]',err);
   return {url:URL.createObjectURL(file),optimized:false};
 }
}
function fitCropSelectionToImage(){
 const selection=activeCropper?.getCropperSelection?.(),cropperImage=activeCropper?.getCropperImage?.(),cropperCanvas=activeCropper?.getCropperCanvas?.();
 if(!selection||!cropperImage||!cropperCanvas||!cropContext)return;
 // The dialog can resize after the cropper mounts; re-center before measuring.
 cropperImage.translatable=true;
 cropperImage.$center?.('contain');
 cropperImage.$center?.();
 let canvasRect=cropperCanvas.getBoundingClientRect(),imageRect=cropperImage.getBoundingClientRect();
 // Fractional contain scaling can leave a subpixel checkerboard seam on the right/bottom.
 // Cover that edge by one physical pixel, then recenter; this preserves the crop contract.
 const gapW=canvasRect.width-imageRect.width,gapH=canvasRect.height-imageRect.height;
 const coverW=gapW>0&&gapW<1.5,coverH=gapH>0&&gapH<1.5;
 if(coverW||coverH){
   const factor=Math.max(coverW?(imageRect.width+1)/imageRect.width:1,coverH?(imageRect.height+1)/imageRect.height:1);
   cropperImage.$scale?.(factor);
   cropperImage.$center?.();
   canvasRect=cropperCanvas.getBoundingClientRect();imageRect=cropperImage.getBoundingClientRect();
 }
 const left=Math.max(0,imageRect.left-canvasRect.left),top=Math.max(0,imageRect.top-canvasRect.top);
 const viewW=Math.min(imageRect.width,canvasRect.width),viewH=Math.min(imageRect.height,canvasRect.height);
 if(!viewW||!viewH)return;
 const pad=.65,ratio=cropContext.cfg.ratio;
 let width=viewW*pad,height=viewH*pad;
 if(cropContext.cfg.fixed&&Number.isFinite(ratio)&&ratio>0){
   if(width/height>ratio)width=height*ratio;else height=width/ratio;
   if(width>viewW*pad){width=viewW*pad;height=width/ratio}
   if(height>viewH*pad){height=viewH*pad;width=height*ratio}
 }
 const x=left+(viewW-width)/2,y=top+(viewH-height)/2;
 const preselect=cropContext.cfg.fixed?ratio:NaN;
 selection.$change?.(x,y,width,height,preselect);
 // $change can shift the box while enforcing the ratio; recenter on the visible image.
 const box=selection.getBoundingClientRect(),targetX=left+viewW/2,targetY=top+viewH/2;
 const dx=targetX-(box.left-canvasRect.left+box.width/2);
 const dy=targetY-(box.top-canvasRect.top+box.height/2);
 if(Math.abs(dx)>.5||Math.abs(dy)>.5)selection.$change?.(selection.x+dx,selection.y+dy,selection.width,selection.height,preselect);
}
let cropPreviewFrame=0,cropPreviewSeq=0;
function scheduleCropPreview(){
 cancelAnimationFrame(cropPreviewFrame);
 cropPreviewFrame=requestAnimationFrame(()=>renderCropPreview());
}
async function renderCropPreview(){
 const selection=activeCropper?.getCropperSelection?.(),canvas=$('#cropPreviewCanvas'),shell=$('#cropPreviewShell');
 if(!selection||!canvas||!shell||!cropContext)return;
 const seq=++cropPreviewSeq,ratio=Math.max(.1,Number(selection.width||1)/Math.max(1,Number(selection.height||1)));
 const maxW=Math.max(220,Math.min(420,shell.clientWidth||360));
 const width=Math.round(maxW),height=Math.max(120,Math.round(width/ratio));
 try{
   const cropped=await selection.$toCanvas({width,height});
   if(seq!==cropPreviewSeq||!cropContext)return;
   canvas.width=cropped.width;canvas.height=cropped.height;
   canvas.style.aspectRatio=cropped.width+' / '+cropped.height;
   const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(cropped,0,0);
 }catch(err){console.warn('[OnlyEvent crop preview]',err)}
}

async function centerCropFromSource(src,cfg){
 const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=src});
 const iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;
 const ratio=cfg.width&&cfg.height?cfg.width/cfg.height:(Number(cfg.ratio)||1);
 let sw=iw,sh=iw/ratio;if(sh>ih){sh=ih;sw=ih*ratio}
 const outW=Math.max(1,Math.min(2000,Math.round(cfg.width||1600))),outH=Math.max(1,Math.round(outW/ratio));
 const canvas=document.createElement('canvas');canvas.width=outW;canvas.height=outH;
 const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='#fff';ctx.fillRect(0,0,outW,outH);
 ctx.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,outW,outH);
 return canvasToBlob(canvas,'image/webp',.9);
}
async function open(src,path,returnCollection='',returnIndex='',ownedUrl=''){
 const dlg=$('#imageCropDialog'),stage=$('#cropStage'),img=$('#cropImage'),cfg=imageSlotConfig(path);
 img.src=src;
 try{
   await img.decode();
 }catch(err){
   console.warn('[OnlyEvent image decode]',err);
   toast('图片无法读取，请选择其他图片');
   img.removeAttribute('src');
   if(ownedUrl)URL.revokeObjectURL(ownedUrl);
   return;
 }
 cropContext={path,returnCollection,returnIndex,cfg,src,ownedUrl};
 $('#cropSlotLabel').textContent=cfg.label;
 dlg.dataset.cropShape=cfg.shape==='circle'?'circle':'rect';
 $('#cropRatioLabel').textContent=cfg.ratioLabel;
 dlg.showModal();
 send(cropActiveCommand(true));
 stage.classList.add('loading');
 try{
   if(activeCropper?.destroy)activeCropper.destroy();
   await new Promise(res=>{if(img.complete&&img.naturalWidth)return res();img.addEventListener('load',res,{once:true});img.addEventListener('error',res,{once:true});});
   activeCropper=await createStudioCropper({image:img,stage,ratio:cfg.ratio,coverage:.9});
    cropStageObserver?.disconnect();
    cropStageObserver=new ResizeObserver(()=>{if(!activeCropper||!cropContext)return;fitCropSelectionToImage();scheduleCropPreview()});
    cropStageObserver.observe(stage);
   const selection=activeCropper.getCropperSelection?.();
   if(selection){
     if(cfg.fixed&&Number.isFinite(cfg.ratio)){selection.aspectRatio=cfg.ratio;selection.initialAspectRatio=cfg.ratio}
     selection.addEventListener('change',()=>scheduleCropPreview());
   }
   requestAnimationFrame(()=>{activeCropper?.reset?.();fitCropSelectionToImage();scheduleCropPreview();setTimeout(()=>{fitCropSelectionToImage();scheduleCropPreview()},120)});
 }catch(err){
   console.error('[OnlyEvent cropper]',err);toast('裁剪器加载失败，可稍后重试');close();
 }finally{stage.classList.remove('loading')}
}
function close(){
 cropStageObserver?.disconnect();cropStageObserver=null;
 cancelAnimationFrame(cropPreviewFrame);cropPreviewSeq++;
 if(activeCropper?.destroy)activeCropper.destroy();
 activeCropper=null;
 const ownedUrl=cropContext?.ownedUrl||'';
 cropContext=null;
 if(ownedUrl)URL.revokeObjectURL(ownedUrl);
 send(cropActiveCommand(false));
 const dlg=$('#imageCropDialog');if(dlg.open)dlg.close();
}
async function apply(){
 if(!activeCropper||!cropContext)return;
 const selection=activeCropper.getCropperSelection?.();if(!selection){toast('未找到裁剪区域');return}
 const applyBtn=$('#cropApply');if(applyBtn){applyBtn.dataset.label=applyBtn.textContent;applyBtn.textContent='上传中…';applyBtn.classList.add('is-busy')}
 $('#cropApply').disabled=true;
 try{
   let width=cropContext.cfg.width,height=cropContext.cfg.height;
   if(cropContext.cfg.free){
     const ratio=Math.max(.1,Number(selection.width||1)/Math.max(1,Number(selection.height||1))),max=cropContext.cfg.maxSize||2000;
     if(ratio>=1){width=max;height=Math.max(1,Math.round(max/ratio))}else{height=max;width=Math.max(1,Math.round(max*ratio))}
   }
   const cropped=await selection.$toCanvas({width,height});
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const cx=canvas.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,width,height);cx.drawImage(cropped,0,0,width,height);
   const blob=await canvasToBlob(canvas,'image/webp',.9);
    const productImage=/^booths\.\d+\.products\.\d+\.image$/.test(cropContext.path);
    const stored=await storeCroppedImage(blob,{variant:productImage});
    const data=typeof stored==='string'?stored:stored.url;
    checkpoint();setDeep(cropContext.path,data);
    if(productImage)setDeep(cropContext.path.replace(/\.image$/,'.imageThumb'),typeof stored==='object'?stored.imageThumb||'':'');
   const twinPath=imageTwinPath(cropContext.path);
   if(twinPath&&!readStatePath(getState(),twinPath)){
     try{
       const twinCfg=imageSlotConfigForTwin(twinPath,/Desktop$/.test(twinPath)||twinPath==='heroImage'?1440:390);
       const twinBlob=await centerCropFromSource(cropContext.src,twinCfg);
       setDeep(twinPath,await storeCroppedImage(twinBlob));
     }catch(err){console.warn('[OnlyEvent twin crop]',err);setDeep(twinPath,data)}
   }
   const croppedHero=/^(?:heroImage|mobileHeroImage)$/.test(cropContext.path);
 if(croppedHero&&editorContractFor(getState().templateId).bannerOnly)send(replaceStateCommand(getState()));
 const isTicketImage=/^tickets\.\d+\.image$/.test(cropContext.path);
 if(!croppedHero&&(!isTicketImage||editorContractFor(getState().templateId).entryAnimationMode==='book'))send(replaceStateCommand(getState()));
   const c=cropContext.returnCollection,i=Number(cropContext.returnIndex),croppedPath=cropContext.path;
   if(await finishSave())toast('图片已应用');
   close();
   const entryImage=/^entryAnimation\./.test(croppedPath)||(editorContractFor(getState().templateId).bookHeroCrop&&croppedPath==='heroImage');
   if(entryImage)openEntryAnimationInspector?.();
   else if(croppedPath==='heroImage'||croppedPath==='mobileHeroImage')refreshHero?.();
 if(/^venueMap\.(?:image|more\.\d+\.image)$/.test(croppedPath))openImageInspector('venueMap.image');
 if(croppedPath==='venueMap.transitImage')openTrafficInspector?.();
 if(/^recap\./.test(croppedPath))renderRecapDialog();
   if(c&&Number.isInteger(i)){if(c.startsWith('custom:'))openCustomPageItemInspector(c.slice(7),i);else if(c.startsWith('product:'))openProductInspector(Number(c.slice(8)),i);else openItemInspector(c,i)}
 }catch(err){console.error('[OnlyEvent crop apply]',err);toast('裁剪失败，请重试')}
 finally{const b=$('#cropApply');if(b){b.disabled=false;if(b.dataset.label){b.textContent=b.dataset.label;delete b.dataset.label}b.classList.remove('is-busy')}}
}
function bind(){
$('#cropApply').onclick=apply;
$('#cropCancel').onclick=close;
$('#cropClose').onclick=close;
$('#imageCropDialog').addEventListener('cancel',e=>{e.preventDefault();close()});
$('#cropReset').onclick=()=>{fitCropSelectionToImage();scheduleCropPreview()};
$('#cropZoomOut').onclick=()=>{const im=activeCropper?.getCropperImage?.();if(im?.$zoom){im.$zoom(-.18);scheduleCropPreview()}else toast('裁剪器不支持缩小')};
$('#cropZoomIn').onclick=()=>{const im=activeCropper?.getCropperImage?.();if(im?.$zoom){im.$zoom(.18);scheduleCropPreview()}else toast('裁剪器不支持放大')};
$('#cropRotateLeft').onclick=()=>{activeCropper?.getCropperImage?.()?.$rotate?.('-90deg');requestAnimationFrame(()=>{fitCropSelectionToImage();scheduleCropPreview()})};

$('#imageInput').addEventListener('change',async e=>{
 const file=e.target.files?.[0],path=e.target.dataset.path;
 const returnCollection=e.target.dataset.returnCollection||'',returnIndex=e.target.dataset.returnIndex||'';
 e.target.value='';delete e.target.dataset.returnCollection;delete e.target.dataset.returnIndex;
 if(!file||!path)return;
 const contract=editorContractFor(getState().templateId);
  if(contract.bannerNoCrop&&/^(?:heroImage|mobileHeroImage)$/.test(path)){
   const upload=await convertImageToWebp(file,{quality:.9,maxEdge:2400});
   const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||''));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(upload)});
  checkpoint();setDeep('heroImage',data);setDeep('mobileHeroImage',data);save();send(replaceStateCommand(getState()));toast('横幅已更新');return;
 }
 const cfg=imageSlotConfig(path);
 try{
   if(file.size>10*1024*1024)toast('正在准备超大图片…');
   const prepared=await prepareCropFile(file,cfg);
   open(prepared.url,path,returnCollection,returnIndex,prepared.url);
 }catch(err){console.error('[OnlyEvent image input]',err);toast('图片读取失败')}
});
}
  return {open,close,apply,bind};
}
