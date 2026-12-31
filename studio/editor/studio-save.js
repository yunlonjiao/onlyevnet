import {writeProjectState} from './studio-storage.js';

export function createSaveController({
  getState, saveStateEl, storageKey, syncContentCounts, syncStudioIdentity,
  syncAdminProject, scheduleCloudSync, onSaved = (_storage = '') => {}, onError = (error) => {},
  getVersion = () => '', writeState = writeProjectState
}) {
  let timer = 0, revision = 0;
  let writes = Promise.resolve(true);
  let savedRevision = -1;

  async function persist(requested) {
    if (requested !== revision) return false;
    try {
      const storage = await writeState(storageKey, getState(), undefined, {version:getVersion()});
      if (requested !== revision) return false;
      syncAdminProject();
      onSaved(storage);
      saveStateEl.textContent = '已保存';
      savedRevision = requested;
      scheduleCloudSync();
      return true;
    } catch (error) {
      if (requested !== revision) return false;
      console.error('[OnlyEvent save]', error);
      saveStateEl.textContent = error?.message === 'LOCAL_STORAGE_TOO_LARGE'
        ? '保存失败：项目过大，请压缩图片或连接云端' : '保存失败：浏览器存储不足';
      onError(error);
      return false;
    }
  }

  function flush() {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
      const requested = revision;
      writes = writes.then(() => persist(requested));
    }
    return writes;
  }

  function save() {
    revision++;
    saveStateEl.textContent = '保存中…';
    syncContentCounts();
    syncStudioIdentity();
    clearTimeout(timer);
    timer = setTimeout(flush, 180);
  }
  // An edit can arrive while IndexedDB is committing an earlier revision.
  save.finish = async () => {
    let target, saved;
    do {
      target = revision;
      saved = await flush();
    } while (target !== revision);
    return saved;
  };
  save.flush = flush;
  save.revision = () => revision;
  save.isSaved = () => revision === savedRevision;
  window.addEventListener('beforeunload', event=>{
    if(save.isSaved())return;
    event.preventDefault();
    event.returnValue='';
  });
  return save;
}
