import {patchFieldCommand,replaceStateCommand} from '../../shared/project-commands.js';
import {revealDirectoryCommand} from '../../shared/editor-messages.js';
import {productInspectorHtml} from './product-html.js';
import {boothProductsHtml} from '../studio-booth-products-html.js';
import {parseCatalogCsv,confirmCsvPreview,templateCsv} from '../../shared/csv-import.js';

export function createProductInspector({
  $, getState, setInspector, inspector, esc, fitTextarea, checkpoint, save, send,
  cleanValue, openBoothProductManager, openImageCropper, openItemInspector,
  moveBoothProduct, addBoothProduct
}) {
  function product(boothIndex, productIndex, {focusImage = false} = {}) {
    const state = getState();
    const booth = state.booths?.[boothIndex], item = booth?.products?.[productIndex];
    if (!booth || !item) return;
    const path = 'booths.' + boothIndex + '.products.' + productIndex;
    setInspector('制品', '编辑制品', productInspectorHtml(booth, item, esc));
    inspector.querySelector('[data-direct-product-back]')?.addEventListener('click', () => openBoothProductManager(boothIndex));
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
      checkpoint(); booth.products.splice(productIndex, 1); save(); send(replaceStateCommand(state)); openBoothProductManager(boothIndex);
    });
    if (focusImage) requestAnimationFrame(() => inspector.querySelector('[data-direct-product-image]')?.focus());
  }

  function booth(boothIndex) {
    const state = getState();
    const item = state.booths?.[boothIndex];
    if (!item) return;
    setInspector('制品', '制品管理 · ' + (item.no || item.name || '摊位'), boothProductsHtml(item, boothIndex, esc));
    inspector.querySelector('[data-booth-product-back]')?.addEventListener('click', () => openItemInspector('booths', boothIndex));
    inspector.querySelector('[data-booth-product-add]')?.addEventListener('click', () => addBoothProduct(boothIndex));
    const csvFile=inspector.querySelector('[data-booth-products-file]');
    inspector.querySelector('[data-booth-product-import]')?.addEventListener('click',()=>csvFile?.click());
    inspector.querySelector('[data-booth-product-template]')?.addEventListener('click',()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([templateCsv('products')],{type:'text/csv;charset=utf-8'}));a.href=url;a.download='onlyevent-制品导入模板.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
    csvFile?.addEventListener('change',async()=>{const file=csvFile.files?.[0];if(!file)return;try{const parsed=parseCatalogCsv('products',await file.text());if(!confirmCsvPreview('products',parsed))return;checkpoint();item.products??=[];item.products.push(...parsed.rows.map(r=>({id:'p-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),name:r.name,tag:r.tag||'',price:r.price||'',note:r.note||'',image:''})));save();send(replaceStateCommand(state));booth(boothIndex)}catch(err){alert('无法读取 CSV：'+err.message)}finally{csvFile.value=''}});
    inspector.querySelectorAll('[data-booth-product-open]').forEach((btn) => btn.addEventListener('click', () => {
      const productIndex = Number(btn.dataset.boothProductOpen);
      const id = item.products?.[productIndex]?.id;
      if (id !== undefined) send(revealDirectoryCommand('products', String(id)));
      product(boothIndex, productIndex);
    }));
    inspector.querySelectorAll('[data-booth-product-move]').forEach((btn) => btn.addEventListener('click', () => moveBoothProduct(boothIndex, Number(btn.dataset.boothProductMove), Number(btn.dataset.dir))));
  }

  return {product, booth};
}
