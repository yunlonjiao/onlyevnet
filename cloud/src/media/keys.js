const MEDIA_KEY_SOURCE = '(?:uploads|variants)\\/[a-zA-Z0-9_\\/-]+\\.[a-zA-Z0-9]+';
const MEDIA_PATH = new RegExp('(?<![A-Za-z0-9_-])\\/?media\\/(' + MEDIA_KEY_SOURCE + ')', 'g');
// Older drafts and embedded CSS can contain the storage key without the /media/
// URL prefix. The old SQL instr() check also protected those references.
const BARE_MEDIA_KEY = new RegExp('(?<![A-Za-z0-9_\\/-])((?:uploads|variants)\\/[a-zA-Z0-9_\\/-]+\\.[a-zA-Z0-9]+)', 'g');
const MEDIA_REFERENCE = new RegExp('(?<![A-Za-z0-9_-])(?:(?:https?:)?\\/\\/[a-z0-9.-]+)?\\/?media\\/(' + MEDIA_KEY_SOURCE + ')', 'gi');

export function parseMediaReference(value) {
  const text = String(value || '');
  MEDIA_PATH.lastIndex = 0;
  const match = MEDIA_PATH.exec(text);
  return match ? { key: match[1], index: match.index, raw: match[0] } : null;
}

export function collectMediaReferences(value, out = new Set()) {
  if (Array.isArray(value)) {
    for (const item of value) collectMediaReferences(item, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectMediaReferences(item, out);
    return out;
  }
  if (typeof value === 'string') {
    for (const match of value.matchAll(MEDIA_PATH)) out.add(match[1]);
    for (const match of value.matchAll(BARE_MEDIA_KEY)) out.add(match[1]);
  }
  return out;
}

/** Unified key collection for uploads and immutable variants (used by project copy, page indexing, archive and registration). */
export function mediaKeysFromValue(value, out = new Set()) {
  return collectMediaReferences(value, out);
}

// Ordered occurrence list for the unified media-reference model. Unlike the
// legacy Set helper this preserves repeated references and their position in a
// single field string (for example an HTML block containing several images).
export function collectMediaOccurrences(value, out = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectMediaOccurrences(item, out);
    return out;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectMediaOccurrences(item, out);
    return out;
  }
  if (typeof value === 'string') {
    const matches = [];
    MEDIA_PATH.lastIndex = 0;
    for (const match of value.matchAll(MEDIA_PATH)) matches.push({ index: match.index, key: match[1] });
    BARE_MEDIA_KEY.lastIndex = 0;
    for (const match of value.matchAll(BARE_MEDIA_KEY)) matches.push({ index: match.index, key: match[1] });
    matches.sort((a, b) => a.index - b.index);
    for (const match of matches) out.push({ key: match.key, index: match.index });
  }
  return out;
}

export function rewriteMediaReferences(text, prefix = './assets/') {
  return String(text).replace(MEDIA_REFERENCE, (match, key) => prefix + key);
}

export function isMediaKey(value) {
  return /^(?:uploads|variants)\/[a-zA-Z0-9_\/-]+\.[a-zA-Z0-9]+$/.test(String(value || ''));
}
