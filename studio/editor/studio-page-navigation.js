import {showPageCommand,hideEntryPreviewCommand} from '../shared/editor-messages.js';
export function createPageNavigation({
  $,
  getState,
  getCurrentPage,
  setCurrentPage,
  getTemplate,
  pageLabel,
  customPageByKey,
  pageContentItems,
  PAGE_CONTENT_CONFIG,
  pageNavHtml,
  customPageNavHtml,
  escapeHtml,
  syncContentCounts,
  openCustomPageItemsManager,
  openCollectionManager,
  openPageTool,
  send,
  checkpoint,
  commit,
  syncModuleControls,
  guestPageFallsBackHome
}) {
  function renderPageContentNav(page, {openDefault = true} = {}) {
    const nav = $('#pageContentNav');
    const title = $('#pageContentTitle');
    const panel = $('#contentListPanel');
    const custom = customPageByKey(page);
    if (title) title.textContent = pageLabel(page) + '内容';
    if (!nav) return;
    if (custom) {
      nav.innerHTML = customPageNavHtml((custom.items || []).length);
      nav.querySelector('[data-custom-page-nav="items"]')?.addEventListener('click', () => {
        nav.querySelectorAll('[data-custom-page-nav]').forEach(item => item.classList.toggle('active', item.dataset.customPageNav === 'items'));
        openCustomPageItemsManager(custom.id);
      });
      if (panel) panel.innerHTML = '';
      if (openDefault) {
        nav.querySelector('[data-custom-page-nav="items"]')?.classList.add('active');
        openCustomPageItemsManager(custom.id);
      }
      return;
    }
    const state = getState();
    const visibleItems = pageContentItems({page, state, template: getTemplate(), desktop:window.matchMedia('(min-width:821px)').matches, config: PAGE_CONTENT_CONFIG});
    nav.innerHTML = pageNavHtml(visibleItems, escapeHtml);
    syncContentCounts();
    nav.querySelectorAll('[data-page-content-manager]').forEach(button => button.addEventListener('click', () => openCollectionManager(button.dataset.pageContentManager)));
    nav.querySelectorAll('[data-page-tool]').forEach(button => button.addEventListener('click', () => openPageTool(button.dataset.pageTool)));
    if (panel) panel.innerHTML = '<div class="sidebar-content-empty">选择上方内容进行管理。</div>';
    if (openDefault && visibleItems[0]) {
      if (visibleItems[0].collection) openCollectionManager(visibleItems[0].collection);
      else openPageTool(visibleItems[0].tool);
    }
  }

  function syncStudioPageUI(page, {openContent = true} = {}) {
    if (page === 'guests' && guestPageFallsBackHome()) page = 'home';
    const nextPage = page || 'home';
    setCurrentPage(nextPage);
    document.querySelectorAll('.page-nav [data-page]').forEach(button => /** @type {HTMLElement} */ (button).classList.toggle('active', /** @type {HTMLElement} */ (button).dataset.page === nextPage));
    document.querySelectorAll('[data-page-row]').forEach(row => /** @type {HTMLElement} */ (row).classList.toggle('active', /** @type {HTMLElement} */ (row).dataset.pageRow === nextPage));
    const title = document.querySelector('.canvas-title b');
    if (title) title.textContent = pageLabel(nextPage);
    if (openContent) renderPageContentNav(nextPage);
  }

  function setStudioPage(page, {openContent = true} = {}) {
    syncStudioPageUI(page, {openContent});
    const currentPage = getCurrentPage();
    const state = getState();
    if (currentPage === 'animation') {
      send(showPageCommand('home'));
      send(state.entryAnimation?.enabled !== false
        ? {type: 'OE_PREVIEW_ENTRY', state, play: false}
        : {type: 'OE_HIDE_ENTRY_PREVIEW'});
    } else {
      send(hideEntryPreviewCommand());
      send(showPageCommand(currentPage));
    }
  }

  function bindModuleControls() {
    document.querySelectorAll('[data-module]').forEach(input => /** @type {HTMLInputElement} */ (input).addEventListener('change', () => {
      checkpoint();
      const state = getState();
      state.modules ??= {};
      state.modules[/** @type {HTMLInputElement} */ (input).dataset.module] = /** @type {HTMLInputElement} */ (input).checked;
      commit({structural: false});
      if (!/** @type {HTMLInputElement} */ (input).checked && getCurrentPage() === /** @type {HTMLInputElement} */ (input).dataset.module) setStudioPage('home');
      syncModuleControls();
    }));
  }

  return {renderPageContentNav, syncStudioPageUI, setStudioPage, bindModuleControls};
}
