import {persistStudioProject} from './studio-storage.js';
export function createSaveController({
  getState, saveStateEl, storageKey, syncContentCounts, syncStudioIdentity,
  syncAdminProject, scheduleCloudSync, onSaved = () => {}, onError = (error) => {}
}) {
  let timer = 0, revision = 0;
  function save() {
    const saving = ++revision;
    saveStateEl.textContent = '保存中…';
    syncContentCounts();
    syncStudioIdentity();
    clearTimeout(timer);
    timer = setTimeout(async () => {
      let source;
      try {
        source = await persistStudioProject(storageKey, getState(), () => revision === saving);
      } catch (error) {
        if (revision !== saving) return;
        console.error('[OnlyEvent save]', error);
        saveStateEl.textContent = error?.message === 'LOCAL_PROJECT_CHANGED'
          ? '其他页面已修改项目，自动同步已暂停'
          : error?.message === 'LOCAL_STORAGE_TOO_LARGE' ? '保存失败：项目过大，请压缩图片或连接云端' : '保存失败：浏览器存储不足';
        onError(error);
        return;
      }
      if (!source || revision !== saving) return;
      onSaved();
      saveStateEl.textContent = source === 'current' ? '已保存' : '已保存到本机大存储';
      scheduleCloudSync();
      try { syncAdminProject(); }
      catch (error) { console.warn('[OnlyEvent admin index]', error); }
    }, 180);
  }
  save.revision = () => revision;
  return save;
}
