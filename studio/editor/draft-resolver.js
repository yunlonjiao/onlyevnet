import {mergeDraft,chooseDraftValue} from './draft-merge.js';

export function createDraftResolver({button,key,loadCloudConfig,toast,snapshot,revision,apply,useTemplate,choose=chooseDraftValue}){
  let base;
  const storageKey=key+':mergeBase';
  try{base=JSON.parse(sessionStorage.getItem(storageKey))}catch{}
  function remember(version,config){
    base={version,config:structuredClone(config)};
    try{sessionStorage.setItem(storageKey,JSON.stringify(base))}catch{}
  }
  async function reconcile(projectId,version,resume){
    async function resolve(manual){
      button.disabled=true;
      try{
        const remote=await loadCloudConfig(projectId);
        const start=revision(),local=structuredClone(snapshot());
        const ancestor=base?.version===version?base.config:null;
        const pending=[];
        const result=mergeDraft(ancestor,local,remote.config,(...args)=>{pending.push(args)});
        let config=result.config;
        if(pending.length){
          if(!manual){toast('草稿有冲突，请点击“处理冲突”选择内容');return}
          const choices=[];
          for(const [path,left,right] of pending){
            const choice=await choose(path,left,right);
            if(!choice)return;
            choices.push(choice);
          }
          config=mergeDraft(ancestor,local,remote.config,()=>choices.shift()).config;
        }
        if(start!==revision()){toast('草稿又有修改，请重新处理冲突');return}
        if(config.templateId&&config.templateId!==local.templateId){
          await useTemplate(structuredClone(config),remote.version);
          return;
        }
        remember(remote.version,remote.config);
        resume(remote.version);
        button.hidden=true;
        apply(structuredClone(config));
        toast(pending.length?'已应用所选内容，正在同步草稿':'已合并其他设备的修改，正在同步草稿');
      }catch{toast('草稿合并未完成，请重新处理冲突')}
      finally{button.disabled=false}
    }
    button.hidden=false;
    button.onclick=()=>resolve(true);
    await resolve(false);
  }
  return {remember,reconcile};
}
