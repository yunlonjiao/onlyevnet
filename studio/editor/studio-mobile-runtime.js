import {blurCommand} from '../shared/editor-messages.js';
export function createMobileRuntime({
  getState,
  send,
  openCollectionManager,
  refreshPublishChecks,
  stageRowRefresh,
  shouldDropAnimationPage
}) {
  function bindHomeEntryClick() {
    const handler = event => {
      if (event.target.closest?.('#mNativeApp,.page-content-nav,#pageContentNav,#contentListPanel,.sidebar-content-list,.inspector')) return;
      let el = event.target;
      while (el && el !== document.body) {
        const text = (el.textContent || '').trim();
        const keys = ['现场活动', '出演阵容', '观演秩序', '活动日程'];
        const hit = text.length <= 18 && !el.closest('.inspector')
          ? keys.find(key => text.startsWith(key))
          : null;
        if (hit) {
          const map = {'现场活动': 'participation', '出演阵容': 'guests', '观演秩序': 'guide', '活动日程': 'schedule'};
          event.preventDefault();
          event.stopPropagation();
          try {
            openCollectionManager(map[hit]);
          } catch (error) {
            console.warn('[home entry]', error);
          }
          return;
        }
        el = el.parentElement;
      }
    };
    document.addEventListener('click', handler, true);
  }

  function dropUnsupportedAnimationPage() {
    const apply = () => {
      if (!shouldDropAnimationPage(getState())) return;
      document.querySelectorAll('[data-page="animation"],.page-nav [data-market-page="animation"]').forEach(el => el.remove());
    };
    try {
      new MutationObserver(apply).observe(document.body, {childList: true, subtree: true});
      apply();
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function removeExportHtmlControls() {
    const apply = () => document.querySelectorAll('#publishDownload,[data-export-html]').forEach(el => el.remove());
    try {
      new MutationObserver(apply).observe(document.body, {childList: true, subtree: true});
      apply();
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function bindStageRefresh() {
    try {
      document.addEventListener('input', stageRowRefresh);
      document.addEventListener('change', stageRowRefresh);
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
    const refreshAfterAdd = event => {
      if (!event.target.closest?.('#stageAdd') && !event.target.closest?.('.stage-remove')) return;
      setTimeout(() => {
        try {
          refreshPublishChecks();
        } catch (error) {
          console.warn('[OnlyEvent]', error);
        }
      }, 0);
    };
    try {
      document.addEventListener('click', refreshAfterAdd, true);
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function bindKeyboardInsets() {
    try {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const sync = () => {
        const inset = Math.max(0, window.innerHeight - viewport.height - (viewport.offsetTop || 0));
        document.documentElement.style.setProperty('--kb-inset', inset + 'px');
      };
      viewport.addEventListener('resize', sync);
      viewport.addEventListener('scroll', sync);
      sync();
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function bindMobileKeyboardDone() {
    try {
      if (innerWidth > 820) return;
      const done = document.createElement('button');
      done.id = 'mobileKeyboardDone';
      done.type = 'button';
      done.textContent = '完成';
      document.body.appendChild(done);
      const sync = () => {
        const inset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb-inset')) || 0;
        done.hidden = inset < 80;
      };
      const viewport = window.visualViewport;
      if (viewport) {
        viewport.addEventListener('resize', sync);
        viewport.addEventListener('scroll', sync);
      }
      sync();
      done.addEventListener('click', () => {
        try {
          if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        } catch (error) {
          console.warn('[OnlyEvent]', error);
        }
        try {
          window.frames[0].postMessage({type: 'OE_BLUR'}, '*');
        } catch (error) {
          console.warn('[OnlyEvent]', error);
        }
        try {
          send(blurCommand());
        } catch (error) {
          console.warn('[OnlyEvent]', error);
        }
      });
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function bindSafariInsets() {
    try {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const sync = () => {
        const docHeight = document.documentElement.clientHeight || window.innerHeight;
        const extra = Math.min(140, Math.max(0, docHeight - viewport.height, window.innerHeight - (viewport.height + (viewport.offsetTop || 0))));
        document.documentElement.style.setProperty('--safari-inset', extra + 'px');
      };
      viewport.addEventListener('resize', sync);
      viewport.addEventListener('scroll', sync);
      window.addEventListener('orientationchange', () => setTimeout(sync, 300));
      sync();
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function bindMediaTapPicker() {
    try {
      const handler = event => {
        const box = event.target.closest && event.target.closest('.inspector .item-media,.inspector .item-media-empty');
        if (!box || event.target.closest('button,input,textarea,select,a')) return;
        const button = /** @type {HTMLButtonElement|null} */ (document.querySelector('.inspector #replaceImage'));
        if (button) {
          event.preventDefault();
          button.click();
        }
      };
      document.addEventListener('click', handler, false);
    } catch (error) {
      console.warn('[OnlyEvent]', error);
    }
  }

  function start() {
    bindHomeEntryClick();
    dropUnsupportedAnimationPage();
    removeExportHtmlControls();
    bindStageRefresh();
    bindKeyboardInsets();
    bindMobileKeyboardDone();
    bindSafariInsets();
    bindMediaTapPicker();
  }

  return {start};
}
