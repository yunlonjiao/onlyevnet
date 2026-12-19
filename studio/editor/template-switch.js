import {getCloudProjectId,setCloudProjectId} from '../publisher.js';
import {templateIds,ensureTemplate} from '../templates/lazy-registry.js';
import {studioKeys,legacyStateKey,sharedStateKey,activeTemplateKey} from './project-keys.js';
import {writeProjectState,writeText,readText,removeKey,pendingDraft,clearPendingDraft} from './studio-storage.js';
import {switchDraftTemplate} from './template-draft.js';

export function bindTemplateSwitch({button,projectId,activeTemplate,toast,getState,finish,cloudSync,hasLocalDirty,stateKey,publishKey,updateAdmin}){
  async function change(id){
    await finish();
    if(cloudSync.hasConflict())return toast('请先处理草稿冲突');
    if(cloudSync.available()&&hasLocalDirty()&&!await cloudSync.sync())return toast('草稿尚未同步，请稍后切换');
    const target=studioKeys(id,projectId,false);
    const shared=projectId!=='default';
    const oldTarget=shared?legacyStateKey(id,projectId):target.state;
    const other=shared && readText(activeTemplateKey(projectId)) && stateKey!==sharedStateKey(projectId);
    if(await pendingDraft(oldTarget) || (other && await pendingDraft(sharedStateKey(projectId)))){
      if(!confirm('目标模板中有未同步的本机稿。用当前内容替换它吗？'))return;
    }
    const version=cloudSync.version();
    const config=switchDraftTemplate(getState(),activeTemplate.id,await ensureTemplate(id));
    const body=shared?sharedStateKey(projectId):target.state;
    const storage=await writeProjectState(body,config,undefined,{version});
    if(storage==='local')writeText(body+':dirty','1');
    if(version)writeText(body+':baseVersion',version);
    else removeKey(body+':baseVersion');
    if(shared)writeText(activeTemplateKey(projectId),id);
    const cloudId=getCloudProjectId(activeTemplate.id,projectId);
    if(cloudId)setCloudProjectId(id,projectId,cloudId);
    const publication=readText(publishKey);
    if(publication)writeText(target.publish,publication);
    else removeKey(target.publish);
    updateAdmin(id);
    if(stateKey!==body)await clearPendingDraft(stateKey);
    if(oldTarget!==body)await clearPendingDraft(oldTarget);
    const url=new URL(location.href);
    url.searchParams.set('template',id);
    location.replace(url.href);
  }

  button.onclick=async()=>{
    const dialog=document.createElement('dialog');
    dialog.style.cssText='width:min(420px,90vw);padding:22px;border:none;border-radius:16px';
    const title=document.createElement('h3');
    title.textContent='切换草稿模板';
    const note=document.createElement('p');
    note.textContent='保留活动内容，已发布的网站保持原样。';
    dialog.append(title,note);
    const options=templateIds.map(id=>{
      const option=document.createElement('button');
      option.type='button';
      option.dataset.template=id;
      option.textContent=id;
      option.disabled=id===activeTemplate.id;
      option.style.cssText='display:block;width:100%;padding:9px;text-align:left;margin:4px 0';
      option.onclick=()=>dialog.close(id);
      dialog.append(option);
      return option;
    });
    const cancel=document.createElement('button');
    cancel.textContent='取消';
    cancel.onclick=()=>dialog.close();
    dialog.append(cancel);
    dialog.onclose=()=>{
      dialog.remove();
      if(dialog.returnValue)change(dialog.returnValue).catch(()=>toast('切换失败，请检查草稿保存状态'));
    };
    document.body.append(dialog);
    dialog.showModal();
    await Promise.all(templateIds.map(async(id,i)=>{
      const template=await ensureTemplate(id);
      options[i].textContent=template.name;
    }));
  };
}
