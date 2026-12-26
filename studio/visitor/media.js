import {createImageLightbox} from '../renderer/image-lightbox.js';
import {paintMapPop} from '../renderer/runtime.js';

// 24A: visitor media domain: product image lightbox, map popover and pin focus.
export function createVisitorMedia({doc,$,qa,after,cancelAfter}){
  const imageLightbox=createImageLightbox({id:'oeImagePreview'});
  let focusTimer=0;
  function focusPoint(id){
    const pin=doc.querySelector('.map-pin[data-point-id="'+CSS.escape(id)+'"]');
    if(!pin)return;
    cancelAfter(focusTimer);
    qa('.map-pin.focused').forEach(node=>node.classList.remove('focused'));
    pin.classList.add('focused');
    paintMapPop($('#mapPop'),pin);
    focusTimer=after(()=>{pin.classList.remove('focused');focusTimer=0},1800);
  }
  function openLightbox(rich){
    // The explicit lightbox target is authoritative. Cards may display a
    // thumbnail in their <img>, while the lightbox must still open the original.
    const srcOf=node=>node.dataset.productLightbox||node.querySelector('img')?.currentSrc||node.querySelector('img')?.src;
    const sources=[...doc.querySelectorAll('[data-product-lightbox]')]
      .filter(node=>node.getClientRects().length>0).map(srcOf).filter(Boolean);
    imageLightbox.open(srcOf(rich),sources);
  }
  const openPin=pin=>paintMapPop($('#mapPop'),pin);
  function destroy(){
    cancelAfter(focusTimer);
    focusTimer=0;
    imageLightbox.destroy();
  }
  return {focusPoint,openLightbox,openPin,destroy};
}
