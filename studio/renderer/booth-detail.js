// Serialized into the standalone page. Keep dependencies explicit.
export function showBoothDetail(card,state,esc,detailHtml){
  const booth=(state.booths||[]).find(row=>String(row.id)===String(card.dataset.boothId));
  if(!booth)return;
  let dialog=/** @type {HTMLDialogElement} */ (document.querySelector('#oeBoothDetail'));
  if(!dialog){
    dialog=document.createElement('dialog');
    dialog.id='oeBoothDetail';
    dialog.className='oe-booth-detail';
    dialog.innerHTML='<button type="button" class="oe-booth-detail-close" aria-label="关闭">×</button><div class="oe-booth-detail-body"></div>';
    document.body.appendChild(dialog);
    /** @type {HTMLButtonElement} */ (dialog.querySelector('.oe-booth-detail-close')).onclick=()=>dialog.close();
    dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
  }
  dialog.querySelector('.oe-booth-detail-body').innerHTML=detailHtml(booth,state,esc,state.presentationProfile?.boothDetailHidePrice===true);
  dialog.showModal();
}
