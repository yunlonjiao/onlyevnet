// Standalone HTML embeds this factory verbatim. Keep all dependencies inside.
export function createDirectoryView() {
  function normalizeDirectorySearch(value) {
    return String(value ?? '').normalize('NFKC').toLocaleLowerCase().replace(/\s+/g,' ').trim();
  }

  function applyDirectoryView(box, wish, standalone = false) {
    const state = box.dataset;
    const view = state.directoryView === 'products' ? 'products' : 'booths';
    const products = view === 'products';
    const input = box.querySelector('[data-directory-search]');
    const raw = input?.value || '';
    const query = normalizeDirectorySearch(raw);
    const filter = products ? state.directoryBoothFilter : '';
    const saved = state.directorySaved === '1' ? new Set(wish[view]) : null;
    state.directoryView = view;
    state[products ? 'productQuery' : 'boothQuery'] = raw;
    box.querySelectorAll('[data-directory-grid]').forEach(grid => {
      grid.hidden = grid.dataset.directoryGrid !== view;
    });
    box.querySelectorAll('[data-directory-view-btn]').forEach(btn => {
      const active = btn.dataset.directoryViewBtn === view;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const cards = [...box.querySelectorAll('[data-directory-grid="'+view+'"] [data-directory-card]')];
    const matches = cards.filter(({dataset:item}) => {
      if (filter && item.boothId !== filter) return false;
      if (query && !String(item.search || '').includes(query)) return false;
      return !saved || saved.has(products ? item.productId : item.boothId);
    });
    const perPage = products ? 20 : 16;
    const pages = Math.max(1, Math.ceil(matches.length / perPage));
    const page = Math.max(1, Math.min(pages, Math.trunc(Number(state.directoryPage)) || 1));
    state.directoryPage = String(page);
    const visible = new Set(matches.slice((page-1)*perPage, page*perPage));
    for (const card of cards) {
      const filtered = !visible.has(card);
      card.classList.toggle("directory-filtered-out", filtered);
      if (standalone) card.hidden = filtered;
    }
    const pager = box.querySelector('.directory-pagination');
    if (pager) {
      const button = (target, arrow) => '<button type="button" data-directory-page="'+target+'" '+
        (target === page ? 'disabled' : '')+'>'+arrow+'</button>';
      pager.innerHTML = pages > 1 ? button(Math.max(1,page-1),'←')+
        '<span>'+page+' / '+pages+'</span>'+button(Math.min(pages,page+1),'→') : '';
    }
    const empty = box.querySelector('.booth-no-result');
    if (empty) empty.hidden = matches.length > 0 || !(query || saved || filter);
    if (input) input.placeholder = '搜索社团，或制品名称 / Tag';
    const clear = box.querySelector('[data-directory-search-clear]');
    if (clear) clear.hidden = !raw;
    const savedBtn = box.querySelector('[data-directory-saved]');
    if (savedBtn?.firstChild) savedBtn.firstChild.nodeValue = products ? '心愿制品 ' : '收藏社团 ';
    const count = box.querySelector('[data-wishlist-count]');
    if (count) count.textContent = String(wish[view].length);
    const context = box.querySelector('[data-directory-context]');
    if (context) {
      context.hidden = !filter;
      const label = context.querySelector('span');
      if (label) label.textContent = filter ? (state.directoryBoothLabel || '当前摊位')+' · 制品' : '';
    }
  }
  return {normalizeDirectorySearch, applyDirectoryView};
}

export function resetExportDirectory(box) {
  Object.assign(box.dataset, {
    directoryView:'booths', directoryPage:'1', directorySaved:'0',
    directoryBoothFilter:'', directoryBoothLabel:'', productQuery:'', boothQuery:''
  });
  const input = box.querySelector('[data-directory-search]');
  if (input) {
    input.value = '';
    input.removeAttribute('value');
  }
  box.querySelector('[data-directory-saved]')?.classList.remove('active');
  box.querySelectorAll('[data-directory-card]').forEach(card => {
    card.hidden = false;
    card.classList.remove('directory-filtered-out');
  });
  createDirectoryView().applyDirectoryView(box, {booths:[],products:[]}, true);
}
