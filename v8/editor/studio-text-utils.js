export function uid(prefix) {
  return prefix + Math.random().toString(36).slice(2, 8);
}

export function fitTextarea(el) {
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = Math.max(36, el.scrollHeight) + 'px';
}

export function fitMobileInspectorTextareas() {
  if (!document.querySelector('#mNativeApp')) return;
  const root = document.querySelector('#mNativeApp .inspector-body');
  if (!root) return;
  root.querySelectorAll('textarea').forEach(el => {
    if (!el.clientWidth) return;
    el.style.setProperty('height', 'auto', 'important');
    el.style.setProperty('overflow', 'hidden', 'important');
    el.style.setProperty('min-height', '0', 'important');
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 20;
    const lines = Math.max(1, Math.round(el.scrollHeight / lh));
    el.style.setProperty('height', lines * lh + 'px', 'important');
  });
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
