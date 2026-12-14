export function createCloudSync({
  getState, getTemplate, getProjectId, readCloudSession,
  ensureCloudProjectFor, loadCloudConfig, saveCloudConfig, getCloudConfigVersion,
  syncAdminProject, saveStateEl, getRevision, toast = (_message = '') => {}, onSynced = () => {}
}) {
  let timer = 0, syncing = false, conflicted = false;

  function available() {
    return !!readCloudSession();
  }

  function schedule() {
    if (!available() || conflicted) return;
    clearTimeout(timer);
    timer = setTimeout(sync, 2500);
  }

  async function sync() {
    if (conflicted) return;
    if (syncing) { schedule(); return; }
    syncing = true;
    try {
      const state = getState(), template = getTemplate();
      const revision = getRevision();
      const cloudProjectId = await ensureCloudProjectFor({templateId: template.id, projectId: getProjectId(), name: state.eventName});
      let baseVersion = getCloudConfigVersion(cloudProjectId);
      if (!baseVersion) {
        const current = await loadCloudConfig(cloudProjectId);
        baseVersion = current?.version || current?.project?.version || current?.project?.updatedAt || '';
      }
      const config={...state, templateId: template.id};
      try{
        await saveCloudConfig({projectId: cloudProjectId, config, baseVersion});
      }catch(saveError){
        if(!(saveError?.status===409&&(saveError?.data?.code==='CONFIG_CONFLICT'||saveError?.data?.code==='VERSION_REQUIRED')))throw saveError;
        // A save can land on the server even when its response is lost; retry once against the current cloud version.
        const current=await loadCloudConfig(cloudProjectId);
        const latest=current?.version||current?.project?.version||current?.project?.updatedAt||'';
        if(!latest)throw saveError;
        await saveCloudConfig({projectId: cloudProjectId, config, baseVersion: latest});
      }
      syncAdminProject({cloudProjectId});
      onSynced();
      if (getRevision() !== revision) {
        saveStateEl.textContent = '已保存 · 有新修改等待同步';
        schedule();
        return;
      }
      saveStateEl.textContent = '已保存 · 云端已同步';
    } catch (err) {
      if (err?.status === 409 && (err?.data?.code === 'CONFIG_CONFLICT' || err?.data?.code === 'VERSION_REQUIRED')) {
        conflicted = true;
        saveStateEl.textContent = '云端有更新，已暂停同步，请刷新页面后重试';
        toast('云端有更新，本地修改尚未覆盖');
        return;
      }
      saveStateEl.textContent = err?.status === 413
        ? '已保存在本机 · 云端同步失败：项目数据过大'
        : err?.status === 401
          ? '已保存在本机 · 登录后可同步到云端'
          : '已保存在本机 · 云端同步失败';
    } finally {
      syncing = false;
    }
  }

  return {available, schedule, sync, hasConflict: () => conflicted};
}
