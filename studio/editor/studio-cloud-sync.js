export function createCloudSync({
  reconcile = null, remember = null, initialVersion = '', onVersion = (_version = '') => {}, getState, getTemplate, getProjectId, readCloudSession,
  ensureCloudProjectFor, loadCloudConfig, saveCloudConfig,
  syncAdminProject, saveStateEl, getRevision, isLocalSaved = () => true, toast = (_message = '') => {}, onSynced = () => {}
}) {
  let sessionVersion = initialVersion;
  let timer = 0, syncing = null, conflicted = false;

  function available() {
    return !!readCloudSession();
  }

  function showConflict() {
    saveStateEl.textContent = '云端有更新，已暂停同步' + (isLocalSaved() ? ' · 已保存到本机' : '');
  }

  function schedule() {
    if (conflicted) return showConflict();
    if (!available()) return;
    clearTimeout(timer);
    timer = setTimeout(() => { timer=0; sync(); }, 2500);
  }

  function sync() {
    if (conflicted) return;
    if (syncing) return syncing;
    clearTimeout(timer);timer=0;
    syncing = saveCurrent().finally(() => { syncing = null; });
    return syncing;
  }

  async function saveCurrent() {
    let cloudProjectId;
    try {
      const state = getState(), template = getTemplate();
      const revision = getRevision();
      const config = structuredClone({...state, templateId:template.id});
      cloudProjectId = await ensureCloudProjectFor({templateId: template.id, projectId: getProjectId(), name: state.projectName||state.eventName});
      let baseVersion = sessionVersion;
      if (!baseVersion) {
        const remote = await loadCloudConfig(cloudProjectId);
        // Only a newly seeded project can accept a first write without a draft baseline.
        if (!remote.version || remote.project?.createdAt !== remote.version) {
          throw Object.assign(new Error('Missing draft baseline'), {status:409,data:{code:'VERSION_REQUIRED'}});
        }
        baseVersion = remote.version;
      }
      const saved = await saveCloudConfig({projectId: cloudProjectId, config, baseVersion});
      sessionVersion = saved.version;
      remember?.(sessionVersion,saved.config??config);
      onVersion(sessionVersion);
      syncAdminProject({cloudProjectId});
      if (getRevision() !== revision) {
        saveStateEl.textContent = '已保存 · 有新修改等待同步';
        schedule();
        return;
      }
      onSynced();
      saveStateEl.textContent = '已保存 · 云端已同步';
      return {config:saved.config ?? config, version:sessionVersion};
    } catch (err) {
      if (err?.status === 409 && (err?.data?.code === 'CONFIG_CONFLICT' || err?.data?.code === 'VERSION_REQUIRED')) {
        conflicted = true;
        saveStateEl.textContent = '云端有更新，已暂停同步';
        if(reconcile){
          try {
            await reconcile(cloudProjectId,sessionVersion,version=>{
              sessionVersion=version;
              conflicted=false;
              onVersion(version);
            });
          } catch { toast('无法读取云端草稿，请稍后处理冲突'); }
        }else toast('云端有更新，本地修改尚未覆盖');
        return;
      }
      const local = isLocalSaved() ? '已保存在本机' : '本机保存未确认';
      saveStateEl.textContent = err?.status === 413
        ? local + ' · 云端同步失败：项目数据过大'
        : err?.status === 401
          ? local + ' · 登录后可同步到云端'
          : local + ' · 云端同步失败';
    }
  }

  return {available, schedule, sync, version:()=>sessionVersion, hasConflict: () => conflicted,
    snapshot:()=>({cloudAvailable:available(),revision:sessionVersion,conflicted,syncing:!!syncing})};
}
