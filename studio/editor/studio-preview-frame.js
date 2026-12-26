import {bindEmbedPreviewUpgrade} from '/studio/editor/studio-embed-visitor.js';

export function createPreviewFrame({canvas, fitCanvasFrame, origin}) {
  let frame = null;
  let ready = false;
  const pageParams = new URLSearchParams(location.search);
  const embedPreview = pageParams.get('embed') === 'preview';
  const rendererParams = new URLSearchParams();
  if (embedPreview) rendererParams.set('visitorPreview', '1');
  const pageOnlyFlag = pageParams.get('oeDirectoryPageOnly');
  if (pageOnlyFlag === '1' || pageOnlyFlag === '0') rendererParams.set('oeDirectoryPageOnly', pageOnlyFlag);
  const rendererUrl = '/studio/render.html' + (rendererParams.size ? '?' + rendererParams : '');

  function mount() {
    let next = document.getElementById('liveFrame');
    if (!next) {
      next = /** @type {HTMLIFrameElement} */ (document.createElement('iframe'));
      next.id = 'liveFrame';
      next.className = 'live-frame';
      /** @type {HTMLIFrameElement} */ (next).src = rendererUrl;
      next.title = 'OnlyEvent live canvas';
      canvas.replaceChildren(next);
    } else if (next.parentElement !== canvas) {
      canvas.replaceChildren(next);
    }
    document.querySelectorAll('iframe#liveFrame').forEach(node => {
      if (node !== next) node.remove();
    });
    frame = next;
    bindEmbedPreviewUpgrade(frame, origin);
    let loading = canvas.querySelector('.preview-loading');
    if (!loading) {
      loading = document.createElement('div');
      loading.className = 'preview-loading';
      loading.textContent = 'Loading preview…';
      canvas.appendChild(loading);
    }
    loading.hidden = ready;
    frame.addEventListener('load', fitCanvasFrame);
    requestAnimationFrame(fitCanvasFrame);
    const guardWindow = /** @type {any} */ (window);
    if (!guardWindow.__oeLiveFrameGuard) {
      guardWindow.__oeLiveFrameGuard = true;
      new MutationObserver(records => {
        if (!records.some(record => [...record.addedNodes].some(node =>
          node instanceof HTMLElement && (node.id === 'liveFrame' || node.querySelector('iframe#liveFrame'))
        ))) return;
        const frames = [...document.querySelectorAll('iframe#liveFrame')];
        frames.slice(1).forEach(node => node.remove());
      }).observe(document.body, {childList: true, subtree: true});
    }
    return frame;
  }

  function markReady() {
    ready = true;
    const loading = canvas.querySelector('.preview-loading');
    if (loading) loading.hidden = true;
  }

  function send(message) {
    if (ready && frame?.contentWindow) frame.contentWindow.postMessage(message, origin);
  }

  return {
    mount,
    markReady,
    send,
    get frame() { return frame; },
    get ready() { return ready; }
  };
}
