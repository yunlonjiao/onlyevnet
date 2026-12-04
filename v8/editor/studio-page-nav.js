export function pageContentItems({page,state,template,config}){
  const editor=template.editor||{};
  let items=editor.homeContentMode==='scrapbook'&&page==='home'?
   config.home.filter(x=>x.collection!=='ribbonItems'&&x.collection!=='explore').flatMap(x=>x.tool==='hero'?[x,{tool:'intro',label:'活动简介'}]:x.tool==='map'?[x,{collection:'guests',label:'嘉宾阵容'}]:[x]):
   (config[page]||[]).filter(x=>!(template.studioPages?.hiddenContent||[]).includes(x.collection||x.tool));
  if(page==='home'&&Array.isArray(editor.homeContentTail)){items.push(...editor.homeContentTail)}
  if(page==='home'&&Array.isArray(editor.homeContent)){
    const exclude=new Set(editor.excludeHomeContent||[]);
    const baseKeys=new Set(editor.homeContent.map(x=>x.collection||x.tool));
    const extra=editor.appendHomeContent?items.filter(x=>!exclude.has(x.collection||x.tool)&&!baseKeys.has(x.collection||x.tool)):[];
    items=[...editor.homeContent,...extra];
  }
  const hidden=new Set(template.studioPages?.hiddenContent||[]);
  return items.filter(item=>{
    const key=item.collection||item.tool;
    if(hidden.has(key))return false;
    return !(editor.hideStreets&&item.tool==='streets');
  });
}
