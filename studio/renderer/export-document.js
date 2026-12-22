export function visitorDocument({state,clone,eventStatus,guideLabel,previewStyle,runtimeExtraStyle,runtime,esc}){
    const entryEnabled=state.entryAnimation?.enabled!==false;
    const entryClass=entryEnabled&&state.presentationProfile?.exportEntryPreview!==false&&clone.querySelector('#loader')?' oe-entry-preview':'';
    const seo=state.seo||{};
    const title=String(seo.pageTitle||state.eventName||'OnlyEvent').trim();
    const description=String(seo.metaDescription||state.tagline||'').trim();
    const canonical=String(seo.canonical||'').trim();
    const ogTitle=String(seo.ogTitle||title).trim();
    const ogDescription=String(seo.ogDescription||description).trim();
    const ogImage=String(seo.ogImage||state.heroImage||state.mobileHeroImage||'').trim();
    const meta=[
      '<title>'+esc(title)+'</title>',
      description?'<meta name="description" content="'+esc(description)+'">':'',
      canonical?'<link rel="canonical" href="'+esc(canonical)+'">':'',
      '<meta property="og:type" content="website">',
      '<meta property="og:title" content="'+esc(ogTitle)+'">',
      ogDescription?'<meta property="og:description" content="'+esc(ogDescription)+'">':'',
      ogImage?'<meta property="og:image" content="'+esc(ogImage)+'">':'',
      canonical?'<meta property="og:url" content="'+esc(canonical)+'">':''
    ].join('');
    const bodyAttrs=state.presentationProfile?.guestHome===true?' data-oe-template="'+esc(state.templateId||'')+'" data-oe-hero-mode="wide"':'';
    return '<!doctype html><html lang="zh-CN" class="event-status-'+eventStatus+entryClass+'" data-oe-template="'+esc(state.templateId||'')+'" data-oe-guide-label="'+esc(guideLabel)+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+meta+'<style>'+(previewStyle+runtimeExtraStyle).replace(/\/\*[\s\S]*?\*\//g,'')+'</style></head><body class="event-status-'+eventStatus+'"'+bodyAttrs+'>'+clone.innerHTML+'<script>'+runtime+'</script><script>'+"if('serviceWorker' in navigator&&location.protocol==='https:'&&/\\.onlyevent\\.cn$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));"+'</script></body></html>';
}
