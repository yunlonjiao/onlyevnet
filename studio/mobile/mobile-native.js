import {fitMobileInspectorTextareas as autoGrowTextareas} from '../editor/studio-text-utils.js';
import {setModeCommand} from '../shared/editor-messages.js';
/* Mobile-native editor shell: live site + swipeable editor drawer. */
(function () {
  const isPhone = () => innerWidth <= 820 || (matchMedia('(pointer:coarse)').matches && innerHeight <= 560);
  if (!isPhone()) return;

  const ready = () => {
    const pageNav = document.querySelector('.sidebar .page-nav');
    const contentBlock = document.querySelector('.sidebar .page-content-block');
    const inspector = document.querySelector('.inspector');
    if (!pageNav || !contentBlock || !inspector) return false;

    const app = document.createElement('div');
    app.id = 'mNativeApp';
    app.hidden = true;
    app.innerHTML = `
      <div class="mn-grab" aria-hidden="true"></div>
      <header class="mn-head">
        <button type="button" class="mn-back" data-mn-back aria-label="返回">←</button>
        <div class="mn-title"><b data-mn-title>编辑内容</b></div>
        <div class="mn-actions">
          <button type="button" class="mn-history" data-mn-undo aria-label="撤销" title="撤销" disabled>撤销</button>
          <button type="button" class="mn-history" data-mn-redo aria-label="重做" title="重做" disabled>重做</button>
          <button type="button" data-mn-preview>预览</button>
          <button type="button" class="primary" data-mn-publish>发布</button>
        </div>
      </header>
      <main class="mn-main">
        <div class="mn-track">
          <section class="mn-screen" data-mn-screen="pages"></section>
          <section class="mn-screen" data-mn-screen="contents"></section>
          <section class="mn-screen" data-mn-screen="items"></section>
          <section class="mn-screen" data-mn-screen="fields"></section>
        </div>
      </main>`;
    document.body.appendChild(app);

    const screens = {
      pages: app.querySelector('[data-mn-screen="pages"]'),
      contents: app.querySelector('[data-mn-screen="contents"]'),
      items: app.querySelector('[data-mn-screen="items"]'),
      fields: app.querySelector('[data-mn-screen="fields"]')
    };
    // The desktop sidebar and top bar are hidden in the phone layout.
    const projectBar = document.createElement('div');
    projectBar.className = 'mn-project-bar';
    const controls = ['#workspaceTemplateName', '.save-status'].map(selector => {
      const control = document.querySelector(selector);
      const home = document.createComment(selector);
      control.before(home);
      return {control, home};
    });
    function placeProjectControls() {
      for (const {control, home} of controls) {
        if (isPhone()) projectBar.append(control);
        else home.after(control);
      }
    }
    screens.pages.append(projectBar, pageNav);
    const pagesHint=document.createElement('p');
    pagesHint.className='mn-pages-hint';
    pagesHint.textContent='点按页面，展开可编辑内容';
    screens.pages.insertBefore(pagesHint,pageNav);
    placeProjectControls();
    const createPageBtn=pageNav.querySelector('#createCustomPageBtn');
    if(createPageBtn){const sp=createPageBtn.querySelectorAll('span');if(sp[1])sp[1].textContent='新建页面'}
    screens.contents.appendChild(contentBlock);
    screens.fields.appendChild(inspector);
    screens.items.appendChild(contentBlock.querySelector('#contentListPanel'));

    const titleEl = app.querySelector('[data-mn-title]');
    const track = /** @type {HTMLElement} */ (app.querySelector('.mn-track'));
    titleEl.tabIndex=0;titleEl.setAttribute('role','button');titleEl.setAttribute('aria-expanded','false');
    const setMnTitle=(text)=>{titleEl.textContent=text;titleEl.title=text;titleEl.setAttribute('aria-label',text);titleEl.classList.remove('is-expanded');titleEl.setAttribute('aria-expanded','false')};
    titleEl.addEventListener('click',()=>{const on=titleEl.classList.toggle('is-expanded');titleEl.setAttribute('aria-expanded',String(on))});
    titleEl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();titleEl.click()}});
    let mnViewBar = null;
    let screen = 'pages';
    let fromManager = false;
    let fromCreatePreset = false;
    let lastEditPath = '';
    let lastSection = '';
    let scrollToken = 0;
    let viewReturnScreen = 'pages';
    document.addEventListener('input', (event) => {
      const el = event.target.closest && event.target.closest('[data-sync-path]');
      if (el) lastEditPath = el.dataset.syncPath || '';
    }, true);
    document.addEventListener('change', (event) => {
      const el = event.target.closest && event.target.closest('[data-sync-path]');
      if (el) lastEditPath = el.dataset.syncPath || '';
    }, true);
    const order = ['pages', 'contents', 'items', 'fields'];
    function syncTitle() {
      if (screen === 'pages') setMnTitle('页面');
      else if (screen === 'contents') {
        localizeContentLabels();
        setMnTitle((document.querySelector('#pageContentTitle')?.textContent || '页面内容').trim());
      } else if (screen === 'items') {
        const t = document.querySelector('#contentListPanel .sidebar-content-head b')?.textContent || '条目';
        setMnTitle(t);
      }
      else {
        setMnTitle((inspector.querySelector('.inspector-header b')?.textContent || '编辑').trim());
        localizeFields();
      setTimeout(autoGrowTextareas, 80);
      }
    }
    function localizeContentLabels() {
      screens.contents.querySelectorAll('#pageContentNav button').forEach((btn) => {
        const old = btn.textContent;
        const next = old.replace(/桌面 KV/g, '主图').replace(/手机 KV/g, '主图').replace(/封面 KV/g, '封面图').replace(/\bKV\b/g, '主图');
        if (next !== old) btn.textContent = next;
      });
    }
    function decorateContentGrid() {
      const textIcon=(ch)=>ch+'\uFE0E';
    const icons = {basic:textIcon('✎'),lifecycle:textIcon('◷'),hero:textIcon('▣'),cover:textIcon('▣'),banner:textIcon('▤'),memo:textIcon('✎'),intro:textIcon('¶'),seo:textIcon('⌕'),recap:textIcon('◉'),entryAnimation:textIcon('▶'),updates:textIcon('✉'),tickets:textIcon('◫'),map:textIcon('⌖'),streets:textIcon('⌁'),traffic:textIcon('➜'),guide:textIcon('ⓘ'),booths:textIcon('☷'),socialLinks:textIcon('◎'),sponsors:textIcon('◆'),community:textIcon('◎')};
      screens.contents.querySelectorAll('#pageContentNav button').forEach((btn) => {
        const key = btn.dataset.pageTool || btn.dataset.pageContentManager || '';
        let icon = icons[key];
        if (!icon) { const t = btn.textContent || ''; icon = textIcon(/公告|更新/.test(t) ? '✉' : /精选|探索/.test(t) ? '✦' : /票/.test(t) ? '◫' : /地图/.test(t) ? '⌖' : /社群/.test(t) ? '◎' : /赞助/.test(t) ? '◆' : '▢'); }
        btn.dataset.mnIcon = icon;
        btn.dataset.mnKey = key;
      });
      const tpl = document.documentElement.dataset.oeTemplate || new URLSearchParams(location.search).get('template') || '';
      if(tpl.startsWith('01')) screens.contents.querySelectorAll('[data-page-tool="streets"],[data-page-tool="traffic"]').forEach(b=>b.remove());
    }
    const contentNavEl = screens.contents.querySelector('#pageContentNav');
    if (contentNavEl) {
      new MutationObserver(() => { localizeContentLabels(); decorateContentGrid(); }).observe(contentNavEl, {childList: true});
    }
    if (inspector) {
      new MutationObserver(() => { if (screen === 'fields') { syncTitle(); autoGrowTextareas(); } }).observe(inspector, {childList: true});
      inspector.addEventListener('oe-inspector-title-change', (event) => {
        if (screen === 'fields') setMnTitle(event.detail);
      });
    }
    screens.fields.addEventListener('input', (event) => {
      if (event.target instanceof HTMLTextAreaElement) autoGrowTextareas();
    });

    function showAllFields() {
      screens.fields.querySelectorAll('.m-field-hidden').forEach((el) => el.classList.remove('m-field-hidden'));
    }
    function simplifyForPhone() {
      if (!isPhone()) return;
      const body = screens.fields.querySelector('.inspector-body');
      if (!body) return;
      const mobileOnly = /手机主图|手机 KV|手机焦点|手机端主图/;
      body.querySelectorAll('label,.item-media,p,.inspector-note').forEach((el) => {
        if (mobileOnly.test(el.textContent || '')) { el.hidden = true; el.setAttribute('aria-hidden', 'true'); }
      });
    }
    function localizeFields() {
      showAllFields();
      simplifyForPhone();
      screens.fields.querySelectorAll('.inspector-body span,.inspector-body label,.inspector-body p').forEach((el) => {
        if (!el.textContent || el.children.length) return;
        el.textContent = el.textContent.replace(/手机主图（可选）/g, '主图').replace(/桌面 KV/g, '主图').replace(/手机 KV/g, '主图').replace(/封面 KV/g, '封面图').replace(/\bKV\b/g, '主图');
      });
    }
    let frameMode = 'edit';
    function setFrameMode(mode) {
      if (frameMode === mode) return;
      frameMode = mode;
      const frame = /** @type {HTMLIFrameElement} */ (document.querySelector('#liveFrame'));
    frame?.contentWindow?.postMessage(setModeCommand(mode), location.origin);
    }
    function revealMobileItem(){
      requestAnimationFrame(()=>{
        const active=screens.items.querySelector('[data-open-item].active,[data-custom-item-index].active,[data-street-open].active')||screens.items.querySelector('[data-open-item].active');
        if(!active)return;
        const box=screens.items.getBoundingClientRect(),row=active.getBoundingClientRect();
        screens.items.scrollTop=Math.max(0,screens.items.scrollTop+row.top-box.top-(box.height-row.height)/2);
      });
    }
    let pendingScreen;
    function scheduleScreen(next, delay) {
      clearTimeout(pendingScreen);
      pendingScreen = setTimeout(() => show(next), delay);
    }
    function show(next) {
      clearTimeout(pendingScreen);
      const wasView = document.body.classList.contains('m-native-view');
      screen = next;
      scrollToken += 1;
      app.hidden = false;
      document.body.classList.remove('m-native-view');
      if (wasView) setFrameMode('edit');
      if (mnViewBar) mnViewBar.hidden = true;
      document.documentElement.classList.remove('m-phone-pending');
      document.body.classList.add('m-native-open', 'm-native-split');
      const idx = Math.max(0, order.indexOf(next));
      const main = app.querySelector('.mn-main');
      if (main) main.scrollLeft = 0;
      if (next === 'pages') { fromManager = false; screens.pages.scrollTop = 0; screens.pages.scrollLeft = 0; }
      track.style.transform = 'translateX(' + (-idx * 100) + '%)';
      document.body.classList.toggle('m-native-fields', next === 'fields');
      syncTitle();
      if (next === 'contents') decorateContentGrid();
      if (next === 'items') setTimeout(pinItemsAddButton, 60);
      if (next === 'fields') setTimeout(autoGrowTextareas, 40);
      app.classList.toggle('is-fields', next === 'fields');
    }
    document.addEventListener('oe-mobile-open-fields', () => show('fields'));
    document.addEventListener('oe-mobile-open-items', () => show('items'));
    function schedulePreviewScroll(path) {
      const token = scrollToken;
      [80, 350, 800, 1500].forEach((delay) => setTimeout(() => scrollPreviewToPath(path, token), delay));
    }
    function scrollPreviewToPath(path, token = scrollToken) {
      if (token !== scrollToken) return;
      try {
        const frame = /** @type {HTMLIFrameElement} */ (document.querySelector('#liveFrame'));
        const doc = frame && frame.contentDocument;
        if (!doc) return;
        let el = null;
        if (path) el = doc.querySelector('[data-oe-field="' + path + '"]') || doc.querySelector('[data-oe-image="' + path + '"]');
        if (!el && path) {
          const p = String(path);
          const book = /** @type {Element & {_oeCatalogueGoKind?: (kind: string) => boolean}} */ (doc.querySelector('[data-catalogue-book]'));
          if (book && typeof book._oeCatalogueGoKind === 'function') {
            let kind = '';
            if (/^heroImage|^cover/.test(p)) kind = 'cover';
            else if (/^updates|^news/.test(p)) kind = 'news';
            else if (/^ticket/.test(p)) kind = 'tickets';
            else if (/^venueMap|^map/.test(p)) kind = 'venue';
            else if (/^booths|^circles/.test(p)) kind = 'circles';
            else if (/^streets/.test(p)) kind = 'streets';
            else if (/^guide|^rules/.test(p)) kind = 'rules';
            else if (/^traffic/.test(p)) kind = 'traffic';
            else if (/^socialLinks|^community/.test(p)) kind = 'community';
            else if (/^sponsors/.test(p)) kind = 'sponsors';
            if (kind && book._oeCatalogueGoKind(kind)) el = book;
          }
          if (!el) {
            if (/^(basic|lifecycle|hero|sticker|tagline|date|location|edition)$/.test(p)) el = doc.querySelector('.hero');
            else if (/^intro/.test(p)) el = doc.querySelector('#intro,.intro,.trip-intro,#about');
            else if (/^ribbon/.test(p)) el = doc.querySelector('.ribbon,#ribbon,.ribbon-track');
            else if (/^ticket/.test(p)) el = doc.querySelector('#tickets,#ticket');
            else if (/^venueMap|^map/.test(p)) el = doc.querySelector('#map-home,#map');
            else if (/^booths|^streets/.test(p)) el = doc.querySelector('#booths');
            else if (/^featuredActivities|^participation/.test(p)) el = doc.querySelector('#participation,#home-participation');
            else if (/^schedule|^activities/.test(p)) el = doc.querySelector('#activities,#schedule-home');
            else if (/^traffic/.test(p)) el = doc.querySelector('#guide,#home-guide');
            else if (/^banner|^cover/.test(p)) el = doc.querySelector('.hero,.cover,.trip-hero');
            else if (/^custom/.test(p)) el = doc.querySelector('.oe-page-view:not([hidden]),.custom-page-view,main');
            else if (/^guests/.test(p)) el = doc.querySelector('#guests,#home-guests');
            else if (/^guide/.test(p)) el = doc.querySelector('#guide,#home-guide');
            else if (/^socialLinks|^community/.test(p)) el = doc.querySelector('#community');
            else if (/^sponsors/.test(p)) el = doc.querySelector('#sponsors');
            else if (/^updates/.test(p)) el = doc.querySelector('#updates');
          }
        }
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch(error){console.warn('[OnlyEvent]',error)}
    }
    function pinItemsAddButton() {
      const add = screens.items.querySelector('.sidebar-content-add, [data-add-custom-item]');
      if (!add) return;
      const rows = screens.items.querySelector('.sidebar-content-rows');
      if (rows && add.parentElement === rows.parentElement) {
        if (rows.previousElementSibling !== add) add.parentElement.insertBefore(add, rows);
        return;
      }
      const select = screens.items.querySelector('.sidebar-content-select');
      if (select && add.parentElement === select.parentElement && select.previousElementSibling !== add) {
        add.parentElement.insertBefore(add, select);
      }
    }
    new MutationObserver(pinItemsAddButton).observe(screens.items, {childList: true, subtree: true});

    function ensureViewBar() {
      if (mnViewBar) return mnViewBar;
      mnViewBar = document.createElement('header');
      mnViewBar.id = 'mnViewBar';
      mnViewBar.setAttribute('role','navigation');
      mnViewBar.setAttribute('aria-label','预览操作');
      mnViewBar.innerHTML = '<button type="button" data-view-back aria-label="返回">←</button><button type="button" data-view-edit aria-label="返回编辑">返回编辑</button>';
      mnViewBar.querySelector('[data-view-back]').addEventListener('click', () => document.getElementById('backAdminBtn').click());
      mnViewBar.querySelector('[data-view-edit]').addEventListener('click', () => show(viewReturnScreen || 'pages'));
      document.body.appendChild(mnViewBar);
      return mnViewBar;
    }
    function hide() {
      viewReturnScreen = screen;
      app.hidden = true;
      document.body.classList.add('m-native-view');
      ensureViewBar().hidden = false;
      document.body.classList.remove('m-native-open', 'm-native-split', 'm-native-fields');
      setFrameMode('preview');
    }

    app.querySelector('[data-mn-back]').addEventListener('click', () => {
      clearTimeout(pendingScreen);
      if (screen === 'fields' && fromCreatePreset) { fromCreatePreset = false; show('pages'); return; }
      if (screen === 'fields') {
        const productBack = /** @type {HTMLButtonElement} */ (app.querySelector('[data-direct-product-back]'));
        if (productBack) { productBack.click(); return; }
      }
      if (screen === 'fields') { const p = lastEditPath || lastSection; show(fromManager ? 'items' : 'contents'); revealMobileItem(); schedulePreviewScroll(p); return; }
      else if (screen === 'items') { show('contents'); schedulePreviewScroll(lastSection); }
      else if (screen === 'contents') show('pages');
      else hide();
    });

    screens.pages.addEventListener('click', (event) => {
      if (event.target.closest('[data-page]')) scheduleScreen('contents', 0);
    });
    screens.contents.addEventListener('click', (event) => {
      const customNav = event.target.closest('[data-custom-page-nav]');
      if (customNav) { lastSection='custom-pages'; const next = customNav.dataset.customPageNav === 'settings' ? 'fields' : 'items'; fromManager = next === 'items'; scheduleScreen(next, 80); }
      const hit = event.target.closest('[data-page-tool],[data-page-content-manager]');
      if (hit) lastSection = hit.dataset.pageTool || hit.dataset.pageContentManager || '';
      const manager = event.target.closest('[data-page-content-manager]');
      if (event.target.closest('[data-page-tool]')) {
        const streetTool = event.target.closest('[data-page-tool="streets"]');
        fromManager = !!streetTool;
        fromCreatePreset = false;
        scheduleScreen(streetTool ? 'items' : 'fields', 0);
      } else if (manager) {
        fromManager = true;
        scheduleScreen('items', 0);
      }
    }, true);
    document.addEventListener('oe-mobile-nested-manager', () => { fromManager = true; });
    screens.items.addEventListener('click', (event) => {
      if (event.target.closest('[data-open-item]')) { fromManager = true; scheduleScreen('fields', 0); }
      if (event.target.closest('[data-street-open]')) { fromManager = true; scheduleScreen('fields', 0); }
      if (event.target.closest('[data-custom-item-index]')) { fromManager = true; scheduleScreen('fields', 0); }
      if (event.target.closest('[data-add-custom-item]')) { fromManager = true; scheduleScreen('fields', 160); }
      if (event.target.closest('[data-sidebar-content-add],[data-product-add]')) { fromManager = true; scheduleScreen('fields', 160); }
    });

    app.querySelector('[data-mn-preview]').addEventListener('click', () => hide());
    app.querySelector('[data-mn-publish]').addEventListener('click', () => document.getElementById('publishBtn')?.click());
    const sourceUndo=document.getElementById('undoBtn'),sourceRedo=document.getElementById('redoBtn');
    const mobileUndo=app.querySelector('[data-mn-undo]'),mobileRedo=app.querySelector('[data-mn-redo]');
    const syncHistory=()=>{mobileUndo.disabled=!!sourceUndo?.disabled;mobileRedo.disabled=!!sourceRedo?.disabled};
    if(sourceUndo)new MutationObserver(syncHistory).observe(sourceUndo,{attributes:true,attributeFilter:['disabled']});
    if(sourceRedo)new MutationObserver(syncHistory).observe(sourceRedo,{attributes:true,attributeFilter:['disabled']});
    mobileUndo.addEventListener('click',()=>{sourceUndo?.click();syncHistory()});
    mobileRedo.addEventListener('click',()=>{sourceRedo?.click();syncHistory()});
    syncHistory();

    // Swipe the editor drawer left/right between page → content → field.
    let sx = 0, sy = 0, swiping = false;
    const drawer=/** @type {HTMLElement} */ (app.querySelector('.mn-main'));
    drawer.addEventListener('touchstart', (event) => {
      if (event.target.closest('input,textarea,select,a,button,[contenteditable="true"]')) return;
      const t = event.touches[0]; sx = t.clientX; sy = t.clientY; swiping = true;
    }, { passive: true });
    drawer.addEventListener('touchend', (event) => {
      if (!swiping) return;
      swiping = false;
      const t = event.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      const idx = Math.max(0, order.indexOf(screen));
      const next = dx < 0 ? Math.min(order.length - 1, idx + 1) : Math.max(0, idx - 1);
      if (next !== idx) show(order[next]);
    }, { passive: true });
    show('pages');

    document.addEventListener('click', (event) => {
      if (!isPhone()) return;
      if (event.target.closest('[data-custom-page-preset]')) { scheduleScreen('pages', 350); return; }
      if (event.target.closest('#createCustomPageBtn')) { fromCreatePreset = true; scheduleScreen('fields', 80); return; }
    }, true);

    addEventListener('resize', () => {
      if (isPhone() !== projectBar.hasChildNodes()) placeProjectControls();
      if (!isPhone()) {
        hide();
        document.body.classList.remove('m-native-view');
        if (mnViewBar) mnViewBar.hidden = true;
        document.body.classList.remove('m-native-open', 'm-native-split', 'm-native-fields');
      }
    });
    return true;
  };

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (ready() || tries > 60) clearInterval(timer);
  }, 100);
})();
