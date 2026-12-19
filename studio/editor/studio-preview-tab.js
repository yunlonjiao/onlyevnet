/* Opens the real preview tab and seeds the snapshot its iframe reads. */
export async function openStudioPreviewTab({window,getState,writeProjectState,toast,fallbackTemplateId}){
  const state=getState();
  const projectId=state.projectId||'default';
  const templateId=state.templateId||fallbackTemplateId;
  const url='/preview?template='+encodeURIComponent(templateId)+'&project='+encodeURIComponent(projectId)+'&v='+Date.now();
  const win=window.open('','oe-preview-'+projectId);
  if(!win)return toast('浏览器拦截了新标签，请允许弹窗后再点预览');
  try{
    await writeProjectState('oe-preview-state:'+templateId+':'+projectId,state);
    win.location.replace(url);
    toast('预览已在新标签打开');
  }catch(error){
    console.warn('[OnlyEvent] preview',error);
    toast('预览生成失败，请重新打开预览');
  }
}
