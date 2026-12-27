export function visitorDocument({state,clone,eventStatus,guideLabel,previewStyle,runtimeExtraStyle,runtime,esc}){
    const entryEnabled=state.entryAnimation?.enabled!==false;
    const entryClass=entryEnabled&&state.presentationProfile?.exportEntryPreview!==false&&clone.querySelector('#loader')?' oe-entry-preview':'';
    const seo=state.seo||{};
    const title=String(seo.pageTitle||state.eventName||'OnlyEvent').trim();
    const description=String(seo.metaDescription||state.tagline||'').trim();
    const canonical=String(seo.canonical||'').trim();
    const ogTitle=String(seo.ogTitle||title).trim();
    const ogDescription=String(seo.ogDescription||description).trim();
    const cover=/^0[1-8]-/.test(String(state.templateId||''))?'/admin/covers/template-'+String(state.templateId).slice(0,2)+'.png':'';
    const ogImage=String(seo.ogImage||state.heroImage||state.mobileHeroImage||cover||'').trim();
    const meta=[
      '<title>'+esc(title)+'</title>',
      description?'<meta name="description" content="'+esc(description)+'">':'',
      canonical?'<link rel="canonical" href="'+esc(canonical)+'">':'',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="'+esc(ogTitle)+'">',
      ogDescription?'<meta property="og:description" content="'+esc(ogDescription)+'">':'',
      ogImage?'<meta property="og:image" content="'+esc(ogImage)+'">':'',
      canonical?'<meta property="og:url" content="'+esc(canonical)+'">':'',
      '<meta property="og:site_name" content="OnlyEvent">',
      '<meta name="twitter:card" content="'+(ogImage?'summary_large_image':'summary')+'">',
      '<meta name="twitter:title" content="'+esc(ogTitle)+'">',
      ogDescription?'<meta name="twitter:description" content="'+esc(ogDescription)+'">':'',
      ogImage?'<meta name="twitter:image" content="'+esc(ogImage)+'">':''
    ].join('');
    const bodyAttrs=state.presentationProfile?.guestHome===true?' data-oe-template="'+esc(state.templateId||'')+'" data-oe-hero-mode="wide"':'';
    // The static HTML already carries the core event content and SEO metadata.
    // No JS: ignore the decorative entry loader and release any scroll lock.
    // Runtime failure (JS enabled but mount never becomes ready): a tiny guard
    // removes the same overlay after a bounded wait, without changing the
    // normal entry animation while the runtime is alive.
    const hasLoader=!!clone.querySelector('#loader');
    const noScriptStyle=hasLoader?'<noscript><style>html #loader.loader,html #loader{display:none;opacity:0;visibility:hidden;pointer-events:none}html:root,html:root body{overflow:auto}</style></noscript>':'';
    const noScriptNote='<noscript><div data-oe-noscript-note role="note" style="padding:12px 16px;background:#fff7dc;color:#362b12;text-align:center;font:14px/1.6 system-ui,sans-serif">静态基础信息可正常阅读；目录搜索、收藏与报名需要启用 JavaScript。</div></noscript>';
    const fallbackStyle=hasLoader?'html.oe-entry-fallback #loader.loader,html.oe-entry-fallback #loader{display:none;opacity:0;visibility:hidden;pointer-events:none}html.oe-entry-fallback:root,html.oe-entry-fallback body{overflow:auto}':'';
    const bootGuard=hasLoader?[
      '<script>(function(){',
      'var d=document.documentElement,o,t=function(){if(d.dataset.oeVisitorReady===\'1\'){clearTimeout(o);d.classList.remove(\'oe-entry-fallback\');d.dataset.oeBoot=\'ready\';d.querySelector(\'#oe-boot-fallback-note\')?.remove()}};',
      'd.dataset.oeBoot=\'loading\';if(typeof MutationObserver===\'function\')new MutationObserver(t).observe(d,{attributes:true,attributeFilter:[\'data-oe-visitor-ready\']});',
      'o=setTimeout(function(){if(d.dataset.oeVisitorReady!==\'1\'){d.dataset.oeBoot=\'fallback\';d.classList.add(\'oe-entry-fallback\');var n=document.createElement(\'div\');n.id=\'oe-boot-fallback-note\';n.setAttribute(\'role\',\'note\');n.style.cssText=\'padding:12px 16px;background:#fff7dc;color:#362b12;text-align:center;font:14px/1.6 system-ui,sans-serif\';n.textContent=\'页面交互暂时不可用，请刷新重试或启用 JavaScript。\';document.body?.insertBefore(n,document.body.firstChild)}},6000)',
      '})();</script>'
    ].join(''):'';
    return '<!doctype html><html lang="zh-CN" class="event-status-'+eventStatus+entryClass+'" data-oe-template="'+esc(state.templateId||'')+'" data-oe-guide-label="'+esc(guideLabel)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+meta+'<style>'+(previewStyle+runtimeExtraStyle+fallbackStyle).replace(/\/\*[\s\S]*?\*\//g,'')+'</style>'+noScriptStyle+'</head><body class="event-status-'+eventStatus+'"'+bodyAttrs+'>'+noScriptNote+clone.innerHTML+bootGuard+'<script>'+runtime+'</script><script>'+"if('serviceWorker' in navigator&&location.protocol==='https:'&&/\\.onlyevent\\.cn$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));"+'</script></body></html>';
}
