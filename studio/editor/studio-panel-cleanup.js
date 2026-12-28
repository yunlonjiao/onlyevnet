/* Panels inherited from the generic reference editor are not part of templates 05/06. */
export function cleanTemplatePanels(doc,templateId){
  doc.querySelectorAll('.inspector .reference-panel').forEach(panel=>{
    const title=(panel.querySelector('b')?.textContent||'').trim();
    if(/^0[56]/.test(String(templateId||''))&&(title==='嘉宾类型'||title==='关联活动'))panel.remove();
  });
}

export function bindTemplatePanelCleanup(doc=document,getTemplateId=()=>''){
  const clean=()=>cleanTemplatePanels(doc,getTemplateId());
  try{
    new MutationObserver(clean).observe(doc.body,{childList:true,subtree:true});
  }catch(error){console.warn('[OnlyEvent]',error)}
  return clean;
}
