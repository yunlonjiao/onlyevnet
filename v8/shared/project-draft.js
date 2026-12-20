export const draftKey = key => key + ':dirty';
const legacy = 'onlyevent-studio-dirty';

export function hasDraft(key, storage = localStorage) {
  return !!storage.getItem(draftKey(key)) || storage.getItem(legacy) === '1';
}

export function migrateDrafts(storage = localStorage) {
  if (storage.getItem(legacy) !== '1') return;
  const keys = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith('onlyevent-studio-v8:') && key.endsWith(':iframe')) keys.push(key);
  }
  // A global flag cannot identify the edited project among several snapshots.
  for (const key of keys) {
    if (!storage.getItem(draftKey(key))) storage.setItem(draftKey(key), keys.length === 1 ? 'pending' : 'review');
  }
  if (keys.length) storage.removeItem(legacy);
}

export function createDraftTracker(key, storage = localStorage) {
  migrateDrafts(storage);
  let token = storage.getItem(draftKey(key));
  function clean() {
    if (token && token === storage.getItem(draftKey(key))) storage.removeItem(draftKey(key));
    token = null;
  }
  return {
    dirty: () => !!token,
    pending: () => !!token && token !== 'review' && token === storage.getItem(draftKey(key)),
    mark() {
      token = crypto.getRandomValues(new Uint32Array(4)).join('-');
      storage.setItem(draftKey(key), token);
    },
    clean,
    move(target) {
      if (token) {
        storage.setItem(draftKey(target), token);
        if (token === storage.getItem(draftKey(key))) storage.removeItem(draftKey(key));
      }
      key = target;
    }
  };
}
