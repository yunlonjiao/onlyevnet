// Template gallery / embed=preview: after the legacy renderer has painted the
// initial state, replace its listeners with the same visitor runtime used by
// the standalone preview and export. The frame keeps its document and module map.
function upgradeFrame(frame, origin) {
  const win = frame.contentWindow;
  if (!win || !win.__oeRecordedListeners || win.__oeEmbedVisitorUpgrade) return;
  win.__oeEmbedVisitorUpgrade = true;

  (async () => {
    const snapshot = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { window.removeEventListener('message', onMessage); reject(new Error('snapshot timeout')); }, 15000);
      const onMessage = event => {
        if (event.source !== win) return;
        const message = event.data || {};
        if (message.type !== 'OE_VISITOR_SNAPSHOT_RESULT') return;
        clearTimeout(timer);
        window.removeEventListener('message', onMessage);
        resolve(message);
      };
      window.addEventListener('message', onMessage);
      win.postMessage({type: 'OE_VISITOR_SNAPSHOT'}, origin);
    });
    if (!snapshot?.state) throw new Error('empty visitor snapshot');

    const recorded = win.__oeRecordedListeners || [];
    win.__oeRestoreListenerCapture?.();
    for (const [target, type, listener, options] of recorded) {
      if (target === win && type === 'message') continue;
      try { target.removeEventListener(type, listener, options); } catch (error) {}
    }
    win.__oeRestoreObserverCapture?.();
    win.__oeRestoreTimerCapture?.();
    for (const observer of win.__oeRecordedObservers || []) { try { observer.disconnect(); } catch (error) {} }
    for (const id of win.__oeRecordedTimeouts || []) { try { win.clearTimeout(id); } catch (error) {} }
    for (const id of win.__oeRecordedIntervals || []) { try { win.clearInterval(id); } catch (error) {} }
    win.__oeRecordedObservers = null;
    win.__oeRecordedTimeouts = null;
    win.__oeRecordedIntervals = null;
    win.__oeRecordedListeners = null;

    const doc = win.document;
    const script = doc.createElement('script');
    script.type = 'module';
    script.textContent = 'import {mountVisitor} from "/studio/visitor/generated/visitor-core.js";' +
      'window.__oePreviewRuntime=mountVisitor({root:document,document:' + JSON.stringify(snapshot.state) +
      ',eventStatus:' + JSON.stringify(snapshot.eventStatus) + '});';
    (doc.head || doc.documentElement).appendChild(script);

    await new Promise((resolve, reject) => {
      const deadline = Date.now() + 20000;
      const check = () => {
        try {
          if (win.document.documentElement.dataset.oeVisitorReady === '1') resolve();
          else if (Date.now() > deadline) reject(new Error('visitor runtime timeout'));
          else setTimeout(check, 2);
        } catch (error) { reject(error); }
      };
      check();
    });
    if (doc.body) doc.body.dataset.oeReady = '1';
  })().catch(error => console.warn('[OnlyEvent embed preview]', error));
}

export function bindEmbedPreviewUpgrade(frame, origin) {
  if (new URLSearchParams(location.search).get('embed') !== 'preview') return;
  const key = '__oeEmbedPreviewUpgradeBound';
  if (window[key]) return;
  window[key] = true;
  window.addEventListener('message', event => {
    const message = event.data || {};
    if (message.type !== 'OE_INIT_ACK' || event.source !== frame?.contentWindow) return;
    upgradeFrame(frame, origin);
  });
}
