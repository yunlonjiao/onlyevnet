export function createModuleControls({getState,getTemplate,guideLabelText,checkpoint,save,send}){
 /** @param {string} selector @returns {HTMLElement|null} */
 const el=(selector)=>/** @type {HTMLElement|null} */ (document.querySelector(selector));
 /** @param {string} selector @returns {NodeListOf<HTMLElement>} */
 const all=(selector)=>/** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll(selector));
 return function syncModuleControls(){
 const guestPageRow=el('[data-page-row="guests"]');
 if(guestPageRow)guestPageRow.style.display=getState().templateId==='02-scrapbook'?'none':'';
 // Templates without some first-level pages (03 has no 活动 / 嘉宾) or without custom pages.
 (getTemplate().studioPages?.hidden||[]).forEach(page=>{const row=el('[data-page-row="'+page+'"]');if(row)row.style.display='none'});
 /* removeUnusedRows：单页模板不再保留这些页面入口 */
 if(/^0[56]/.test(getTemplate().id||'')){['activities','guests','guide'].forEach(k=>{all('[data-page-row="'+k+'"]').forEach(r=>r.remove())})}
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
 all('[data-page-row]').forEach(row=>row.classList.toggle('is-disabled',getState().modules?.[row.dataset.pageRow]===false));
};
}
