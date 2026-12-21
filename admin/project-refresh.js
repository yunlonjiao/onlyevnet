// Share work only while the same account session is active.
export function shareRefresh(session,run){
  let active;
  return ()=>{
    const key=session();
    if(active && active.key===key)return active.promise;
    const promise=run(key).finally(()=>{
      if(active?.promise===promise)active=null;
    });
    active={key,promise};
    return promise;
  };
}

export async function forEachProject(items,visit){
  let cursor=0;
  async function worker(){
    while(cursor<items.length)await visit(items[cursor++]);
  }
  await Promise.all(Array.from({length:Math.min(4,items.length)},worker));
}

export function remapSelection(selected,projects){
  const before=new Set(selected);
  const byId=new Map(projects.map(p=>[String(p.id),p.id]));
  for(const p of projects){
    for(const id of [p.localProjectId,p.cloudProjectId]){
      if(id&&!byId.has(String(id)))byId.set(String(id),p.id);
    }
  }
  selected.clear();
  for(const id of before){
    const mapped=byId.get(String(id));
    if(mapped!=null)selected.add(mapped);
  }
  return before.size!==selected.size||[...before].some(id=>!selected.has(id));
}
