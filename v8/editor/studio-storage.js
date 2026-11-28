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
  try { localStorage.removeItem(key); } catch {}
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
