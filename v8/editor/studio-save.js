export function createSaveController({
  getState, saveStateEl, storageKey, syncContentCounts, syncStudioIdentity,
  syncAdminProject, scheduleCloudSync, onSaved = () => {}, onError = () => {}
}) {
  let timer = 0, revision = 0;
  const MAX_LOCAL_BYTES = 4.5 * 1024 * 1024;
  function save() {
    revision++;
    saveStateEl.textContent = '保存中…';
    syncContentCounts();
    syncStudioIdentity();
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        const text = JSON.stringify(getState());
        if (text.length > MAX_LOCAL_BYTES) {
          const error = new Error('LOCAL_STORAGE_TOO_LARGE');
          error.size = text.length;
          error.limit = MAX_LOCAL_BYTES;
          throw error;
        }
        localStorage.setItem(storageKey, text);
        syncAdminProject();
        onSaved();
        saveStateEl.textContent = '已保存';
        scheduleCloudSync();
      } catch (error) {
        console.error('[OnlyEvent save]', error);
        const tooLarge = error?.message === 'LOCAL_STORAGE_TOO_LARGE';
        saveStateEl.textContent = tooLarge ? '保存失败：项目过大，请压缩图片或连接云端' : '保存失败：浏览器存储不足';
        onError(error);
      }
    }, 180);
  }
  save.revision = () => revision;
  return save;
}
