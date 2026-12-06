import {streetListHtml, streetDetailHtml, streetSummaries} from './studio-street-manager-html.js';

const isPhoneUi = () => window.innerWidth <= 820;

export function createStreetManager({$, getState, setInspector, inspector, esc, checkpoint, save, send}) {
  function addStreet() {
    const state = getState();
    const existing = new Set((state.streets || []).map((s) => String(s.name || '').trim()));
    (state.booths || []).forEach((b) => existing.add(String(b.street || '').trim()));
    let name = '新街道', n = 2;
    while (existing.has(name)) name = '新街道 ' + n++;
    checkpoint();
    state.streets = Array.isArray(state.streets) ? state.streets : [];
    state.streets.push({name, image: ''});
    state.streetOrder = Array.isArray(state.streetOrder) ? state.streetOrder : [];
    if (!state.streetOrder.includes(name)) state.streetOrder.push(name);
    save(); send({type: 'OE_REPLACE_STATE', state}); open(name);
    if (isPhoneUi()) document.dispatchEvent(new CustomEvent('oe-mobile-open-fields'));
  }
  function renderList(selected = '') {
    const panel = document.querySelector('#contentListPanel');
    if (!panel) return;
    const previousScroll = panel.scrollTop;
    const state = getState();
    const rows = streetSummaries(state).map((g) => {
      const range = [g.from, g.to].filter(Boolean).join('–');
      return '<button type="button" class="sidebar-content-row ' + (g.name === selected ? 'active' : '') + '" data-street-open="' + esc(g.name) + '">' +
        '<span class="sidebar-content-thumb">街</span>' +
        '<span class="sidebar-content-copy"><b>' + esc(g.name) + '</b><small>' + esc(range ? range + ' · ' + g.count + ' 个社团' : g.count + ' 个社团') + '</small></span><i>›</i></button>';
    }).join('');
    panel.innerHTML = '<div class="sidebar-content-head"><div><b>街道</b><span>' + streetSummaries(state).length + ' 项</span></div></div>' +
      '<div class="sidebar-content-rows">' + (rows || '<div class="sidebar-content-empty">还没有街道，点击下方按钮添加。</div>') + '</div>' +
      '<button type="button" class="sidebar-content-add" data-street-add>＋ 添加街道</button>';
    panel.scrollTop = previousScroll;
    panel.querySelectorAll('[data-street-open]').forEach((btn) => btn instanceof HTMLElement && btn.addEventListener('click', () => open(btn.dataset.streetOpen)));
    panel.querySelector('[data-street-add]')?.addEventListener('click', addStreet);
  }
  function open(name = '') {
    const state = getState();
    const selected = String(name || '').trim();
    const hasPanel = !!document.querySelector('#contentListPanel');
    if (hasPanel) renderList(selected);
    const hint = '<div class="sidebar-content-empty">选择街道查看和编辑。</div>';
    setInspector('摊位', selected ? '街道 · ' + selected : '街道', selected ? streetDetailHtml(state, esc, selected).replace('<button type="button" class="street-back" data-street-back>← 街道列表</button>', '') : (hasPanel ? hint : streetListHtml(state, esc)));
    inspector.querySelectorAll('[data-street-open]').forEach((btn) => btn.addEventListener('click', () => open(btn.dataset.streetOpen)));
    inspector.querySelectorAll('[data-street-rename]').forEach((input) => input.addEventListener('change', () => {
      const from = input.dataset.streetRename, to = String(input.value || '').trim();
      if (!to || to === from) return;
      checkpoint();
      state.booths = (state.booths || []).map((b) => String(b.street || '') === from ? {...b, street: to} : b);
      state.streets = (state.streets || []).map((s) => String(s.name || '') === from ? {...s, name: to} : s);
      save(); send({type: 'OE_REPLACE_STATE', state}); open(to);
    }));
    inspector.querySelectorAll('[data-street-delete]').forEach((btn) => btn.addEventListener('click', () => {
      const target = btn.dataset.streetDelete;
      checkpoint();
      state.booths = (state.booths || []).map((b) => String(b.street || '') === target ? {...b, street: ''} : b);
      state.streets = (state.streets || []).filter((s) => String(s.name || '') !== target);
      save(); send({type: 'OE_REPLACE_STATE', state}); open();
    }));
    inspector.querySelector('[data-street-add-booth]')?.addEventListener('change', (e) => {
      const id = String(e.target.value || '');
      if (!id) return;
      const booth = (state.booths || []).find((b) => String(b.id || '') === id);
      if (!booth) return;
      checkpoint();
      booth.street = selected;
      save(); send({type: 'OE_REPLACE_STATE', state}); open(selected);
    });
    inspector.querySelectorAll('[data-street-image]').forEach((btn) => btn.addEventListener('click', () => {
      const target = btn.dataset.streetImage;
      state.streets = Array.isArray(state.streets) ? state.streets : [];
      let idx = state.streets.findIndex((s) => String(s.name || '') === target);
      if (idx < 0) {
        state.streets.push({name: target, image: ''});
        idx = state.streets.length - 1;
        save(); send({type: 'OE_REPLACE_STATE', state});
      }
      const input = $('#imageInput');
      input.dataset.path = 'streets.' + idx + '.image';
      input.click();
    }));
    inspector.querySelectorAll('[data-street-image-remove]').forEach((btn) => btn.addEventListener('click', () => {
      const target = btn.dataset.streetImageRemove;
      const street = (state.streets || []).find((s) => String(s.name || '') === target);
      if (!street) return;
      checkpoint();
      street.image = '';
      save(); send({type: 'OE_REPLACE_STATE', state}); open(selected);
    }));
    $('#addStreetBtn')?.addEventListener('click', addStreet);
  }
  return {open};
}
