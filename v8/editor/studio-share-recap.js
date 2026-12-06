import {createRecapDialog} from './studio-recap-dialog.js';
import {createShareDialog} from './studio-share-dialog.js';
import {shareTextFor} from './studio-share-text.js';
import {stripMediaActions} from './media-action-cleanup.js';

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

  function renderShareDialogContent() {
    shareUi.render();
    stripMediaActions(document.querySelector('#shareDialog .share-body'));
  }

  return {
    openRecapDialog: () => recapUi.open(),
    renderRecapDialog,
    bindRecapDialog: () => recapUi.bind(),
    shareText: () => shareTextFor(getState(), getRecord()),
    renderShareDialog() {
      renderShareDialogContent();
    },
    openShareDialog: () => shareUi.open(),
    openSeoInspector: () => shareUi.openSeo()
  };
}
