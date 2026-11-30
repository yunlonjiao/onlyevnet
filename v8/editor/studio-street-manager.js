import {streetListHtml, streetDetailHtml} from './studio-street-manager-html.js';

export function createStreetManager({$, getState, setInspector, inspector, esc, checkpoint, save, send}) {
  function open(name = '') {
    const state = getState();
    const selected = String(name || '').trim();
    setInspector('摊位', selected ? '街道 · ' + selected : '街道', selected ? streetDetailHtml(state, esc, selected) : streetListHtml(state, esc));
    inspector.querySelectorAll('[data-street-open]').forEach((btn) => btn.addEventListener('click', () => open(btn.dataset.streetOpen)));
    inspector.querySelector('[data-street-back]')?.addEventListener('click', () => open());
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
    $('#addStreetBtn')?.addEventListener('click', () => {
      const existing = new Set((getState().streets || []).map((s) => String(s.name || '').trim()));
      (getState().booths || []).forEach((b) => existing.add(String(b.street || '').trim()));
      let name = '新街道', n = 2;
      while (existing.has(name)) name = '新街道 ' + n++;
      checkpoint();
      state.streets = Array.isArray(state.streets) ? state.streets : [];
      state.streets.push({name, image: ''});
      state.streetOrder = Array.isArray(state.streetOrder) ? state.streetOrder : [];
      if (!state.streetOrder.includes(name)) state.streetOrder.push(name);
      save(); send({type: 'OE_REPLACE_STATE', state}); open(name);
    });
  }
  return {open};
}
