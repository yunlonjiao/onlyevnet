/**
 * One image-lightbox implementation for both the Studio renderer and exported sites.
 * Keeping the dialog shell, styling, list stepping and scroll restoration here prevents
 * the two entry points from drifting apart again.
 */
const CLOSE_STYLE='position:absolute;top:-8px;right:-8px;z-index:3;width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#1b1240;font-size:18px;line-height:1;cursor:pointer';
const NAV_STYLE='position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:46px;height:46px;border:0;border-radius:50%;background:#ffffffd9;color:#1b1240;font-size:26px;line-height:1;cursor:pointer;display:grid;place-items:center;box-shadow:0 6px 18px #0005';
const COUNT_STYLE='position:absolute;bottom:-34px;left:50%;transform:translateX(-50%);color:#fff;font:800 12px/1 system-ui;letter-spacing:.12em;opacity:.85';

export function createImageLightbox({id='giftLightbox'}={}){
  let dialog=null;
  let list=[];
  let at=0;

  function paint(){
    const image=dialog?.querySelector('img');
    if(image)image.src=list[at]||'';
    const count=dialog?.querySelector('.gift-lightbox-count');
    if(count)count.textContent=(at+1)+' / '+list.length;
    dialog?.classList.toggle('single',list.length<2);
  }

  function ensure(){
    const existing=document.getElementById(id);
    if(existing){dialog=existing;return dialog}
    dialog=document.createElement('dialog');
    dialog.id=id;
    dialog.className='gift-lightbox';
    dialog.style.cssText='position:fixed;inset:0;margin:auto;overflow:visible';
    dialog.innerHTML='<button type="button" class="gift-lightbox-close" aria-label="关闭">×</button><button type="button" class="gift-lightbox-nav prev" aria-label="上一张">‹</button><button type="button" class="gift-lightbox-nav next" aria-label="下一张">›</button><img alt="图片预览"><span class="gift-lightbox-count"></span>';
    const close=dialog.querySelector('.gift-lightbox-close');
    const prev=dialog.querySelector('.gift-lightbox-nav.prev');
    const next=dialog.querySelector('.gift-lightbox-nav.next');
    const count=dialog.querySelector('.gift-lightbox-count');
    if(close)close.style.cssText=CLOSE_STYLE;
    if(prev){prev.style.cssText=NAV_STYLE;prev.style.left='-58px'}
    if(next){next.style.cssText=NAV_STYLE;next.style.right='-58px'}
    if(count)count.style.cssText=COUNT_STYLE;
    document.body.appendChild(dialog);
    close?.addEventListener('click',()=>dialog?.close());
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog?.close()});
    prev?.addEventListener('click',event=>{event.stopPropagation();step(-1)});
    next?.addEventListener('click',event=>{event.stopPropagation();step(1)});
    dialog.addEventListener('keydown',event=>{
      if(event.key==='ArrowLeft'){event.preventDefault();step(-1)}
      if(event.key==='ArrowRight'){event.preventDefault();step(1)}
    });
    return dialog;
  }

  function step(delta){
    if(!list.length)return;
    at=(at+delta+list.length)%list.length;
    paint();
  }

  function open(src,sources,{ratio=0}={}){
    if(!src)return;
    ensure();
    const all=(Array.isArray(sources)?sources:[]).filter(Boolean);
    list=all.length?all:[src];
    const found=list.indexOf(src);
    at=found>=0?found:0;
    const scrollY=window.scrollY;
    paint();
    const image=dialog.querySelector('img');
    if(ratio>0){
      const maxW=Math.min(innerWidth*.9,900),maxH=innerHeight*.82;
      const box=ratio>=1?{w:Math.min(maxW,maxH*ratio),h:Math.min(maxW,maxH*ratio)/ratio}:{h:Math.min(maxH,maxW/ratio),w:Math.min(maxH,maxW/ratio)*ratio};
      dialog.style.width=box.w+'px';
      dialog.style.height=box.h+'px';
      dialog.style.aspectRatio='';
      dialog.style.maxHeight='';
      if(image){image.style.width='100%';image.style.height='100%';image.style.objectFit='cover';image.style.objectPosition='center'}
    }else{
      dialog.style.width='';
      dialog.style.height='';
      dialog.style.aspectRatio='';
      dialog.style.maxHeight='';
      if(image){image.style.width='';image.style.height='';image.style.objectFit='';image.style.objectPosition=''}
    }
    if(dialog.open)dialog.close();
    dialog.showModal();
    // Modal focus can scroll the document; keep the page where the visitor left it.
    requestAnimationFrame(()=>window.scrollTo(0,scrollY));
    setTimeout(()=>window.scrollTo(0,scrollY),0);
  }

  return {open,close:()=>dialog?.close()};
}
