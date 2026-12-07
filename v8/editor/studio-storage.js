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
 const local=loadStudioProject(options);
 if(local.raw||options.embedPreview)return local;
 const value=await Promise.race([idbRead(options.storageKey),new Promise(res=>setTimeout(()=>res(undefined),800))]);
 if(value==null)return local;
 return {raw:JSON.stringify(value),source:'indexeddb'};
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
export async function idbWrite(key,value){
 const db=await openDb();if(!db)throw new Error('INDEXED_DB_UNAVAILABLE');
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(DB_STORE,'readwrite');
  tx.objectStore(DB_STORE).put({value,savedAt:Date.now()},key);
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
