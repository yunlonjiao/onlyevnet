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

export async function loadStudioProjectAsync(options){
 if(options.embedPreview)return loadStudioProject(options);
 const current=readText(options.storageKey);
 if(current!==null)return {raw:current,source:'current'};
 const value=await idbRead(options.storageKey);
 // A different tab may have committed a smaller snapshot during the read.
 const latest=readText(options.storageKey);
 if(latest!==null)return {raw:latest,source:'current'};
 if(value!=null)return {raw:JSON.stringify(value),source:'indexeddb'};
 return loadStudioProject(options);
}

export async function persistStudioProject(key, state, isCurrent, writeLarge = idbWrite) {
  const text = JSON.stringify(state);
  const tooLarge = text.length > 4.5 * 1024 * 1024;
  if (!tooLarge && writeText(key, text)) {
    idbRemove(key).catch(error => console.warn('[OnlyEvent cleanup]', error));
    return 'current';
  }
  const before = readText(key);
  try {
    await writeLarge(key, JSON.parse(text));
  } catch (error) {
    if (tooLarge) throw new Error('LOCAL_STORAGE_TOO_LARGE', {cause:error});
    throw error;
  }
  if (!isCurrent()) return null;
  if (readText(key) !== before) throw new Error('LOCAL_PROJECT_CHANGED');
  if (before !== null) localStorage.removeItem(key);
  return 'indexeddb';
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
  let blocked=false;
  request.onsuccess=()=>{
   if(blocked){request.result.close();return}
   const db=request.result;
   db.onversionchange=()=>{db.close();dbPromise=null};
   resolve(db);
  };
  request.onblocked=()=>{blocked=true;dbPromise=null;resolve(null)};
  request.onerror=()=>{if(!blocked)dbPromise=null;resolve(null)};
 });
 return dbPromise;
}
export async function idbWrite(key,value){
 const db=await openDb();if(!db)throw new Error('INDEXED_DB_UNAVAILABLE');
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(DB_STORE,'readwrite');
  tx.objectStore(DB_STORE).put({value,savedAt:Date.now()},key);
  tx.oncomplete=()=>resolve(true);tx.onabort=tx.onerror=()=>reject(tx.error||new Error('INDEXED_DB_WRITE_FAILED'));
 });
}
export async function idbRead(key){
 const db=await openDb();if(!db)return null;
 return new Promise(resolve=>{
  const tx=db.transaction(DB_STORE,'readonly'),request=tx.objectStore(DB_STORE).get(key);
  request.onsuccess=()=>resolve(request.result?.value??null);request.onerror=tx.onabort=()=>resolve(null);
 });
}
export async function idbRemove(key){
 const db=await openDb();if(!db)return;
 return new Promise(resolve=>{const tx=db.transaction(DB_STORE,'readwrite');tx.objectStore(DB_STORE).delete(key);tx.oncomplete=()=>resolve();tx.onerror=()=>resolve();});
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
  const current = readText(storageKey);
  if (current !== null) return { raw: current, source: 'current' };
  if (projectId === 'default') {
    const legacyDefault = readText(legacyDefaultKey);
    if (legacyDefault !== null) {
      if (writeText(storageKey, legacyDefault)) removeKey(legacyDefaultKey);
      return { raw: legacyDefault, source: 'legacy' };
    }
  }
  if (projectId === 'default' && templateId === defaultTemplateId) {
    const legacy = readText(legacyStorageKey);
    if (legacy !== null) return { raw: legacy, source: 'legacy' };
  }
  return { raw: null, source: null };
}
