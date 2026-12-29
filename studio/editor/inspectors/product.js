import {replaceStateCommand} from '../../shared/project-commands.js';
import {productInspectorHtml} from './product-html.js';

export function createProductInspector({
  $, getState, setInspector, inspector, esc, fitTextarea, checkpoint, save, send,
  cleanValue, openBoothProductManager, openImageCropper
}) {
  function product(boothIndex, productIndex, {focusImage = false} = {}) {
    const state = getState();
    const booth = state.booths?.[boothIndex], item = booth?.products?.[productIndex];
    if (!booth || !item) return;
    const path = 'booths.' + boothIndex + '.products.' + productIndex;
    const showProductList = () => {
      openBoothProductManager(boothIndex);
      if (document.querySelector('#mNativeApp')) document.dispatchEvent(new CustomEvent('oe-mobile-open-items'));
    };
    setInspector('制品', '编辑制品', productInspectorHtml(booth, item, esc));
    inspector.querySelector('[data-direct-product-back]')?.addEventListener('click', showProductList);
    inspector.querySelectorAll('textarea').forEach(fitTextarea);
    try {
      const h = inspector.querySelector('textarea[data-key="setlist"]');
      if (h && !h.dataset.chips) {
        h.dataset.chips = '1';
        const wrap = document.createElement('div'); wrap.className = 'chip-editor';
        const list = document.createElement('div'); list.className = 'chip-list';
        const inp = document.createElement('input'); inp.type = 'text'; inp.className = 'chip-input'; inp.placeholder = '输入曲名后回车';
        wrap.append(list, inp); h.parentElement.insertBefore(wrap, h); h.classList.add('chip-source');
        const fmtSong = (v) => { const s = String(v || '').trim(); return s ? (/^《.*》$/.test(s) ? s : '《' + s + '》') : ''; };
        const splitSongs = (v) => String(v || '').split(/(?=《)|[\/、,，\n]+/).map(fmtSong).filter(Boolean);
        const sync = () => {
          h.value = [...list.querySelectorAll('.chip')].map((c) => /** @type {HTMLElement} */ (c).dataset.v).join('\n');
          h.dispatchEvent(new Event('input', {bubbles: true})); h.dispatchEvent(new Event('change', {bubbles: true}));
          h.blur && h.blur();
          try { save(); send(replaceStateCommand(state)); } catch (e) { console.warn('[chips sync]', e); }
        };
        const add = (v) => {
          if (!v) return;
          const c = document.createElement('span'); c.className = 'chip'; c.dataset.v = v;
          c.innerHTML = esc(v) + '<button type="button" aria-label="删除">×</button>';
          c.querySelector('button').onclick = () => { c.remove(); sync(); };
          list.appendChild(c);
        };
        splitSongs(h.value).forEach(add);
        let composing = false;
        inp.addEventListener('compositionstart', () => { composing = true; });
        inp.addEventListener('compositionend', () => { composing = false; });
        const commit = () => {
          const value = fmtSong(inp.value);
          if (!value) return;
          add(value); inp.value = ''; inp.blur(); setTimeout(() => sync(), 0);
        };
        inp.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || composing || e.isComposing || e.keyCode === 229) return;
          e.preventDefault(); commit();
        });
        inp.addEventListener('keyup', (e) => {
          if (e.key !== 'Enter' || composing || e.isComposing) return;
          if (inp.value.trim()) { e.preventDefault(); commit(); }
        });
      }
    } catch (err) { console.warn('[chips]', err); }
    inspector.querySelectorAll('[data-direct-product-key]').forEach((input) => {
      let started = false;
      input.addEventListener('input', (e) => {
        if (!started) { checkpoint(); started = true; }
        const key = e.target.dataset.directProductKey;
        item[key] = e.target.value; save(); send(replaceStateCommand(state));
        if (e.target.tagName === 'TEXTAREA') fitTextarea(e.target);
      });
      input.addEventListener('blur', (e) => {
        const key = e.target.dataset.directProductKey, cleaned = cleanValue(e.target.value);
        if (cleaned !== e.target.value) {
          e.target.value = cleaned; item[key] = cleaned; save(); send(replaceStateCommand(state));
          if (e.target.tagName === 'TEXTAREA') fitTextarea(e.target);
        }
      });
    });
    const choose = () => {
      const input = $('#imageInput');
      input.dataset.path = path + '.image';
      input.dataset.returnCollection = 'product:' + boothIndex;
      input.dataset.returnIndex = String(productIndex);
      input.click();
    };
    inspector.querySelector('[data-direct-product-image]')?.addEventListener('click', choose);
    inspector.querySelector('[data-direct-product-crop]')?.addEventListener('click', () => openImageCropper(item.image, path + '.image', 'product:' + boothIndex, String(productIndex)));
    inspector.querySelector('[data-direct-product-remove-image]')?.addEventListener('click', () => {
      checkpoint(); item.image = ''; save(); send(replaceStateCommand(state)); product(boothIndex, productIndex);
    });
    inspector.querySelector('[data-direct-product-delete]')?.addEventListener('click', () => {
      checkpoint(); booth.products.splice(productIndex, 1); save(); send(replaceStateCommand(state)); showProductList();
    });
    if (focusImage) requestAnimationFrame(() => inspector.querySelector('[data-direct-product-image]')?.focus());
  }

  return {product};
}
