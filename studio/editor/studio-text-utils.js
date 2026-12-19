export function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 8);
}

export function fitTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.max(22, el.scrollHeight) + 'px';
}

export function fitMobileInspectorTextareas() {
  const fields = document.querySelectorAll('#mNativeApp .inspector-body textarea');
  for (const el of fields) {
    if (el instanceof HTMLTextAreaElement) el.style.height = 'auto';
  }
  const sizes = [];
  for (const el of fields) {
    if (!(el instanceof HTMLTextAreaElement) || !el.clientWidth) continue;
    const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const lines = Math.max(1, Math.round(el.scrollHeight / lineHeight));
    sizes.push({el, height: lines * lineHeight});
  }
  for (const {el, height} of sizes) el.style.height = height + 'px';
}

export function cleanValue(v) {
  return String(v ?? '')
    .split('\n')
    .map(x => x.trimEnd())
    .join('\n')
    .replace(/^\s*\n+/, '')
    .replace(/\n+\s*$/, '')
    .trim();
}
