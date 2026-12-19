// Shared desktop inspector primitives. Keep markup in one place so new
// editors don't reinvent labels, field cards or item heads.

export function fieldRow(label, control, className = '') {
  const cls = ['oe-inspector-row', className].filter(Boolean).join(' ');
  return `<label class="${cls}"><span>${label}</span>${control}</label>`;
}

export function fieldsBlock(rows, className = 'item-fields') {
  return `<div class="${className}">${rows.join('')}</div>`;
}

export function itemHeadHtml(index, count, toolsHtml = '') {
  const current = String(index + 1).padStart(2, '0');
  const total = String(count).padStart(2, '0');
  return `<div class="item-inspector-head"><div><b>${current} / ${total}</b></div>${toolsHtml}</div>`;
}

export function itemToolsHtml(upAttrs, downAttrs, upDisabled, downDisabled) {
  return `<div class="item-tools"><button ${upAttrs} title="上移" aria-label="上移" ${upDisabled ? 'disabled' : ''}>↑ 上移</button><button ${downAttrs} title="下移" aria-label="下移" ${downDisabled ? 'disabled' : ''}>↓ 下移</button></div>`;
}
