// Exported pages can open at a different width from the editor preview.
export const readableTypeStyle = '@media(min-width:821px){.oe-readable-type{--oe-readable-size:clamp(14px,1.15vw,16px)}}';
const originalSizes = new WeakMap();
const floor = 'clamp(12px,1vw,14px)';
const bodySize = 'var(--oe-readable-size,' + floor + ')';
const excluded = 'script,style,svg,textarea,input,select,option,[data-directory-saved],[data-wishlist-count],.guide-access-heading,.trip-intro>aside,.scrap-guest';

function restoreSize(el) {
  const saved = originalSizes.get(el);
  el.classList.remove('oe-readable-type','oe-readable-floor');
  if (!saved) return;
  originalSizes.delete(el);
  // Keep any explicit edit made since the last measurement.
  if (el.style.getPropertyValue('font-size') !== saved.applied ||
      el.style.getPropertyPriority('font-size') !== 'important') return;
  if (saved.value) el.style.setProperty('font-size',saved.value,saved.priority);
  else el.style.removeProperty('font-size');
}

export function applyReadableType() {
  document.querySelectorAll('.oe-readable-type,.oe-readable-floor').forEach(restoreSize);
  const walker = document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const measured = new Set();
  const small = [];
  let node;
  while ((node = walker.nextNode())) {
    const el = node.parentElement;
    if (!el || measured.has(el) || !/[A-Za-z0-9\u3400-\u9fff]/.test(node.nodeValue || '')) continue;
    measured.add(el);
    if (el.closest(excluded)) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const size = parseFloat(style.fontSize);
    if (size > 0 && size < 12) small.push(el);
  }
  for (const el of small) {
    const heading = !!el.closest('h1,h2,h3,h4,h5,h6');
    const value = el.style.getPropertyValue('font-size');
    const priority = el.style.getPropertyPriority('font-size');
    el.classList.add('oe-readable-floor');
    if (!heading) el.classList.add('oe-readable-type');
    el.style.setProperty('font-size',heading ? floor : bodySize,'important');
    originalSizes.set(el,{value,priority,applied:el.style.getPropertyValue('font-size')});
  }
}
