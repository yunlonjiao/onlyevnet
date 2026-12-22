// Injects the generated Visitor Runtime into an already rendered preview
// document. The renderer in visitorPreview mode does not bind legacy
// interaction handlers, so this is the only visitor interaction system.
/**
 * @param {HTMLIFrameElement} frame
 * @param {{state?: any, eventStatus?: string}} [options]
 */
export function mountVisitorPreview(frame,options={}){
  const {state,eventStatus}=options;
  if(!frame?.contentWindow)return Promise.reject(new Error('preview frame is not available'));
  if(!state)return Promise.reject(new Error('empty visitor state'));
  const win=/** @type {any} */(frame.contentWindow),doc=win.document;
  return new Promise((resolve,reject)=>{
    let settled=false;
    const cleanup=()=>{
      clearTimeout(timer);
      win.removeEventListener('oe-visitor-ready',onReady);
      win.removeEventListener('oe-visitor-error',onError);
    };
    const finish=(error,value)=>{
      if(settled)return;
      settled=true;cleanup();
      if(error)reject(error);else resolve(value);
    };
    const onReady=()=>{
      if(doc.body)doc.body.dataset.oeReady='1';
      finish(null,win.__oePreviewRuntime);
    };
    const onError=event=>finish(new Error(event?.detail||'visitor runtime failed'));
    const timer=setTimeout(()=>finish(new Error('visitor runtime timeout')),20000);
    win.addEventListener('oe-visitor-ready',onReady);
    win.addEventListener('oe-visitor-error',onError);
    const script=doc.createElement('script');
    script.type='module';
    script.textContent=
      'import("/studio/visitor/generated/visitor-core.js").then(({mountVisitor})=>{' +
        'window.__oePreviewRuntime=mountVisitor({root:document,document:'+JSON.stringify(state)+',eventStatus:'+JSON.stringify(eventStatus??null)+'});' +
        'return window.__oePreviewRuntime.ready;' +
      '}).then(' +
        '()=>window.dispatchEvent(new Event("oe-visitor-ready")),' +
        'error=>window.dispatchEvent(new CustomEvent("oe-visitor-error",{detail:String(error?.message||error)}))' +
      ');';
    (doc.head||doc.documentElement).appendChild(script);
  });
}
