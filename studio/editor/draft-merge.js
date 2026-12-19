const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function keyed(rows){
  return Array.isArray(rows)&&rows.every(x=>x?.id!=null)&&new Set(rows.map(x=>x.id)).size===rows.length;
}

export function mergeDraft(base,local,remote,choose=(_path,_left,_right)=>null){
  const conflicts=[];
  function decide(path,left,right){
    const choice=choose(path,left,right);
    if(choice==='remote')return right;
    if(choice!=='local')conflicts.push(path);
    return left;
  }
  function visit(old,left,right,path){
    if(same(left,right))return left;
    const byId=keyed(old)&&keyed(left)&&keyed(right);
    if([old,left,right].every(record)){
      const keys=new Set([...Object.keys(left),...Object.keys(right)]);
      return Object.fromEntries([...keys].map(k=>[k,visit(old[k],left[k],right[k],path?path+'.'+k:k)])
        .filter(([,value])=>value!==undefined));
    }
    if(byId){
      const index=rows=>new Map(rows.map(x=>[x.id,x]));
      const before=index(old),a=index(left),b=index(right);
      const shared=rows=>rows.map(x=>x.id).filter(id=>before.has(id)&&a.has(id)&&b.has(id));
      const original=shared(old),l=shared(left),r=shared(right);
      const order=!same(l,r)&&(!same(l,original)||!same(r,original))
        ?decide(path+' · 排序',l,r):l;
      const ids=new Set([...a.keys(),...b.keys()]);
      const rows=new Map();
      for(const id of ids){
        const row=visit(before.get(id),a.get(id),b.get(id),path+'['+id+']');
        if(row!==undefined)rows.set(id,row);
      }
      const sorted=order.slice();
      for(const source of [left,right]){
        let previous;
        for(const {id} of source){
          if(!rows.has(id))continue;
          if(!sorted.includes(id))sorted.splice(previous===undefined?0:sorted.indexOf(previous)+1,0,id);
          previous=id;
        }
      }
      return sorted.map(id=>rows.get(id));
    }
    if(same(left,old))return right;
    if(same(right,old))return left;
    return decide(path,left,right);
  }
  const config=!base||local.templateId!==remote.templateId
    ?decide(base?'模板不同，选择整份草稿':'缺少共同版本，选择整份草稿',local,remote)
    :visit(base,local,remote,'');
  return {config,conflicts};
}

export function chooseDraftValue(path,local,remote){
  const display=value=>value===undefined?'已删除':JSON.stringify(value,null,2);
  const dialog=document.createElement('dialog');
  dialog.style.cssText='width:min(620px,90vw);border:0;border-radius:16px;padding:20px';
  const title=document.createElement('h3');
  title.textContent='选择要保留的内容 · '+path;
  dialog.append(title);
  for(const [label,value,key] of [['本机',local,'local'],['云端',remote,'remote']]){
    const preview=document.createElement('pre'),button=document.createElement('button');
    preview.style.cssText='max-height:22vh;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere';
    preview.textContent=display(value);
    button.textContent='保留'+label;
    button.onclick=()=>dialog.close(key);
    dialog.append(preview,button);
  }
  const cancel=document.createElement('button');
  cancel.textContent='暂不处理';
  cancel.onclick=()=>dialog.close();
  dialog.append(cancel);
  document.body.append(dialog);
  return new Promise(resolve=>{
    dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue)};
    dialog.showModal();
  });
}
