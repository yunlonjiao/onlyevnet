import {createRecapDialog} from './studio-recap-dialog.js';
import {createShareDialog} from './studio-share-dialog.js';
import {shareTextFor} from './studio-share-text.js';

export function createShareRecap({
  $,
  getState,
  getRecord,
  shareDialog,
  recapDialog,
  checkpoint,
  save,
  send,
  bindInspectorStateInput,
  toast,
  projectStore,
  stripImageActions,
  uid,
  PROMO_CHANNELS,
  escapeHtml,
  qrSvg,
  downloadSvg
}) {
  let recapUi = null;
  let shareUi = null;

  function renderRecapDialog() {
    recapUi.render();
  }

  const recapCommit = ({structural = false} = {}) => {
    projectStore.commit({structural: false});
    if (structural) renderRecapDialog();
  };

  recapUi = createRecapDialog({
    $,
    getState: () => getState(),
    recapDialog,
    recapCommit: (...args) => recapCommit(...args),
    uid,
    checkpoint
  });

  shareUi = createShareDialog({
    $,
    getState: () => getState(),
    getRecord: () => getRecord(),
    shareDialog,
    PROMO_CHANNELS,
    esc: escapeHtml,
    checkpoint,
    save,
    send,
    bindInspectorStateInput,
    toast,
    qrSvg,
    downloadSvg,
    shareTextFor
  });

  function stripShareImageActions(root) {
    if (!root) return;
    const keep = '[data-remove-media],[data-hero-image-remove],[data-custom-item-image-remove],[data-cover-kv-remove],[data-kv-image-remove],[data-optional-image-remove],[data-banner-remove],[data-traffic-image-remove],[data-direct-product-remove-image],[data-seo-image-remove],[data-more-map-remove],.item-media-remove,.mn-media-remove,#removeImage';
    root.querySelectorAll('.item-media-row:has(img),.mn-media-row:has(img)').forEach(row => {
      row.querySelectorAll('button,a').forEach(el => {
        if (!el.matches(keep)) el.remove();
        else el.classList.add('media-action-remove');
      });
    });
  }

  return {
    openRecapDialog: () => recapUi.open(),
    renderRecapDialog,
    bindRecapDialog: () => recapUi.bind(),
    shareText: () => shareTextFor(getState(), getRecord()),
    renderShareDialog() {
      shareUi.render();
      stripShareImageActions(document.querySelector('#shareDialog .share-body'));
    },
    openShareDialog: () => shareUi.open(),
    openSeoInspector: () => shareUi.openSeo()
  };
}
