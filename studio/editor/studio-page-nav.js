export function pageContentItems({page,state,template,config,desktop=false}){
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
  if(page==='home'&&items.some(x=>x.collection==='tickets')&&!items.some(x=>x.tool==='ticketSettings')){
    const ticketIndex=items.findIndex(x=>x.collection==='tickets');
    items.splice(ticketIndex+1,0,{tool:'ticketSettings',label:'购票平台'});
  }
  if(page==='home'&&editor.desktopExplore&&desktop){
    const mapIndex=items.findIndex(x=>x.tool==='map');
    if(mapIndex>=0&&!items.some(x=>x.collection==='explore'))items.splice(mapIndex+1,0,{collection:'explore',label:'继续探索'});
  }
  const hidden=new Set(template.studioPages?.hiddenContent||[]);
  const businessLabels={participation:'现场企划',schedule:'活动日程',guests:'嘉宾',booths:'摊位',map:'场地图',hero:'主视觉',banner:'主视觉',cover:'主视觉'};
  return items.filter(item=>{
    const key=item.collection||item.tool;
    if(hidden.has(key))return false;
    return !(editor.hideStreets&&item.tool==='streets');
  }).map(item=>{
    const key=item.collection||item.tool;
    return businessLabels[key]?{...item,label:businessLabels[key]}:item;
  });
}
