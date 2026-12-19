export function createModuleControls({getState,getTemplate,guideLabelText,checkpoint,save,send}){
 /** @param {string} selector @returns {HTMLElement|null} */
 const el=(selector)=>/** @type {HTMLElement|null} */ (document.querySelector(selector));
 /** @param {string} selector @returns {NodeListOf<HTMLElement>} */
 const all=(selector)=>/** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(selector));
 return function syncModuleControls(){
 const guestPageRow=el('[data-page-row="guests"]');
 const editor=getTemplate().editor||{};
 for(const page of editor.mobileHiddenPages||[]){
   const row=el('[data-page-row="'+page+'"]');
   if(row)row.classList.add('desktop-page-only');
 }
 if(guestPageRow)guestPageRow.style.display=editor.hideGuestToggle?'none':'';
 // Templates without some first-level pages (03 has no 活动 / 嘉宾) or without custom pages.
 const hiddenPages=getTemplate().studioPages?.hidden||[];
 const lockedPages=getTemplate().studioPages?.locked||[];
 hiddenPages.forEach(page=>{const row=el('[data-page-row="'+page+'"]');if(row)row.style.display='none';all('#mNativeApp [data-page="'+page+'"]').forEach(btn=>btn.closest('.page-tree-row')?.remove())});
 /* removeUnusedRows：单页模板不再保留这些页面入口 */
 (editor.removePageRows||[]).forEach(k=>{all('[data-page-row="'+k+'"]').forEach(r=>r.remove())});
 const guideRow=el('[data-page-row="guide"]');if(guideRow){const span=guideRow.querySelector('span:last-child');if(span)span.textContent=guideLabelText()} /* 按活动类型命名指南页 */
 // 04 keeps the street guide inside the catalogue book, not as a separate page row.
 el('[data-page-row="bookStreets"]')?.remove();
 const animRow=el('.entry-animation-row');if(animRow)animRow.style.display=(getTemplate().studioPages?.hidden||[]).includes('animation')?'none':'';
 const customEnabled=getTemplate().studioPages?.customPages!==false;
 const customPageButton=el('#createCustomPageBtn');
 if(customPageButton)customPageButton.hidden=!customEnabled;
 const customPageRows=el('#customPageRows');
 if(customPageRows)customPageRows.hidden=!customEnabled;
 all('[data-module]').forEach(input=>{/** @type {HTMLInputElement} */ (input).checked=getState().modules?.[input.dataset.module]!==false});
 lockedPages.forEach(page=>{const input=el('[data-page-row="'+page+'"] [data-module]');if(!input)return;(/** @type {HTMLInputElement} */ (input)).checked=true;input.closest('.page-inline-switch')?.remove();});
 all('[data-page-row]').forEach(row=>row.classList.toggle('is-disabled',getState().modules?.[row.dataset.pageRow]===false&&!lockedPages.includes(row.dataset.pageRow)));
};
}
