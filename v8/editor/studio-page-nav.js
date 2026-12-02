export function pageContentItems({page,state,template,config}){
  const editor=template.editor||{};
  let items=page==='home'&&state.templateId==='02-scrapbook'?
   config.home.filter(x=>x.collection!=='ribbonItems'&&x.collection!=='explore').flatMap(x=>x.tool==='hero'?[x,{tool:'intro',label:'活动简介'}]:x.tool==='map'?[x,{collection:'guests',label:'嘉宾阵容'}]:[x]):
   (config[page]||[]).filter(x=>!(template.studioPages?.hiddenContent||[]).includes(x.collection||x.tool));
  if(page==='home'&&/^0[56]/.test(state.templateId)){items.push({collection:'participation',label:'现场活动'},{collection:'guests',label:'出演阵容'},{collection:'guide',label:'观演秩序'},{collection:'schedule',label:'活动日程'})}
  if(page==='home'&&Array.isArray(editor.homeContent)){
    const exclude=new Set(editor.excludeHomeContent||[]);
    const baseKeys=new Set(editor.homeContent.map(x=>x.collection||x.tool));
    const extra=editor.appendHomeContent?items.filter(x=>!exclude.has(x.collection||x.tool)&&!baseKeys.has(x.collection||x.tool)):[];
    items=[...editor.homeContent,...extra];
  }
  const hideStreets = state.templateId==='01-ip-only'||state.templateId==='02-scrapbook';
  return hideStreets ? items.filter(x=>x.tool!=='streets') : items;
}
