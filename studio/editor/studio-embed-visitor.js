// Template gallery / embed=preview: the renderer runs in render-only mode and
// the generated Visitor Runtime is the single interaction system for the frame.
import {mountVisitorPreview} from '/studio/visitor/preview-mount.js';

function upgradeFrame(frame, ack) {
  const win = frame.contentWindow;
  if (!win || win.__oeEmbedVisitorUpgrade) return;
  win.__oeEmbedVisitorUpgrade = true;
  mountVisitorPreview(frame, {state: ack.state, eventStatus: ack.eventStatus})
    .catch(error => console.warn('[OnlyEvent embed preview]', error));
}

export function bindEmbedPreviewUpgrade(frame, origin) {
  if (new URLSearchParams(location.search).get('embed') !== 'preview') return;
  const key = '__oeEmbedPreviewUpgradeBound';
  if (window[key]) return;
  window[key] = true;
  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type !== 'OE_INIT_ACK' || event.source !== frame?.contentWindow) return;
    upgradeFrame(frame, message);
  });
}
