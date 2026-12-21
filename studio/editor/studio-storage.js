export function readJson(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try { localStorage.removeItem(key); } catch(error){console.warn('[OnlyEvent]',error)}
}

export function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeText(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export async function readProjectSnapshot(key,raw=readText(key)) {
  if (raw !== null) return {raw,source:'localStorage',baseVersion:readText(key + ':baseVersion')};
  const value = await idbRead(key);
  if (value == null) return {raw:null,source:null,baseVersion:null};
  const pending = await idbRead(pendingKey(key));
  return {raw:JSON.stringify(value),source:'indexeddb',baseVersion:pending?.version || null};
}

export async function loadStudioProjectAsync(options,readSnapshot=readProjectSnapshot){
 const local=loadStudioProject(options);
 if(local.raw||options.embedPreview)return local;
 let timeout;
 try {
   return await Promise.race([
     readSnapshot(options.storageKey,local.raw),
     new Promise((_,reject) => {
       timeout = setTimeout(() => reject(new Error('本机草稿读取超时，请刷新重试')),15000);
     })
   ]);
 } finally {
   clearTimeout(timeout);
 }
}

const DB_NAME='onlyevent-studio';
const DB_STORE='projects';
let dbPromise=null;
function openDb(){
 if(typeof indexedDB==='undefined')return Promise.resolve(null);
 if(dbPromise)return dbPromise;
 dbPromise=new Promise(resolve=>{
  const request=indexedDB.open(DB_NAME,1);
  request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(DB_STORE))request.result.createObjectStore(DB_STORE);};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>resolve(null);
 });
 return dbPromise;
}
const pendingKey = key => key + ':pendingRevision';

export async function pendingDraft(key) {
  if (readText(key) === null) {
    const large = await idbRead(pendingKey(key));
    if (large) return large;
  }
  return readText(key + ':dirty') ? {version:readText(key + ':baseVersion') || ''} : null;
}

export async function idbWrite(key,value,pending=null){
 const db=await openDb();if(!db)throw new Error('INDEXED_DB_UNAVAILABLE');
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(DB_STORE,'readwrite');
  const store=tx.objectStore(DB_STORE);
  const savedAt=Date.now();
  store.put({value,savedAt},key);
  if(pending) store.put({value:pending,savedAt},pendingKey(key));
  else store.delete(pendingKey(key));
  tx.oncomplete=()=>resolve(true);tx.onerror=()=>reject(tx.error||new Error('INDEXED_DB_WRITE_FAILED'));
 });
}
export async function idbRead(key){
 const db=await openDb();if(!db)return null;
 return new Promise(resolve=>{
  const tx=db.transaction(DB_STORE,'readonly'),request=tx.objectStore(DB_STORE).get(key);
  request.onsuccess=()=>resolve(request.result?.value??null);request.onerror=()=>resolve(null);
 });
}
async function removeRecords(keys) {
  const db = await openDb();
  if (!db) return;
  return new Promise(resolve => {
    const tx = db.transaction(DB_STORE,'readwrite');
    const store = tx.objectStore(DB_STORE);
    for (const key of keys) store.delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export function idbRemove(key) {
  return removeRecords([key, pendingKey(key)]);
}

export function markPendingLocal(key) {
  const token=crypto.getRandomValues(new Uint32Array(4)).join('-');
  if(!writeText(key+':dirty',token))throw new Error('LOCAL_MARKER_WRITE_FAILED');
  return token;
}

export function clearPendingDraft(key,expected=undefined) {
  if(expected!==undefined && readText(key+':dirty')!==expected)return Promise.resolve();

  removeKey(key + ':dirty');
  removeKey(key + ':baseVersion');
  return removeRecords([pendingKey(key)]);
}

export function loadStudioProject({
  storageKey,
  legacyDefaultKey,
  legacyStorageKey,
  projectId,
  templateId,
  defaultTemplateId,
  embedPreview
}) {
  if (embedPreview) {
    removeKey(storageKey);
    return { raw: null, source: null };
  }
  if (projectId === 'default') {
    const legacyDefault = readText(legacyDefaultKey);
    if (legacyDefault !== null) {
      writeText(storageKey, legacyDefault);
      removeKey(legacyDefaultKey);
    }
  }
  const current = readText(storageKey);
  if (current !== null) return { raw: current, source: 'current' };
  if (projectId === 'default' && templateId === defaultTemplateId) {
    const legacy = readText(legacyStorageKey);
    if (legacy !== null) return { raw: legacy, source: 'legacy' };
  }
  return { raw: null, source: null };
}

const MAX_LOCAL_CHARS = 4.5 * 1024 * 1024;

export async function writeProjectState(key, state, writeLarge = idbWrite, pending = null) {
  const text = JSON.stringify(state);
  const tooLarge = text.length > MAX_LOCAL_CHARS;
  if (!tooLarge) {
    try {
      localStorage.setItem(key, text);
      idbRemove(key).catch(() => {});
      return 'local';
    } catch {
      // Other projects can already occupy the browser's local storage quota.
    }
  }
  try {
    await writeLarge(key, state, pending);
  } catch (error) {
    if (tooLarge) throw Object.assign(new Error('LOCAL_STORAGE_TOO_LARGE'), {
      size:text.length, limit:MAX_LOCAL_CHARS, cause:error
    });
    throw error;
  }
  localStorage.removeItem(key);
  return 'indexeddb';
}
