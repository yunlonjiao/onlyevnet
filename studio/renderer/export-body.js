// Clean a detached copy. The editor keeps its selection, search and page.
export function visitorBody(document,eventStatus,presentationProfile={},state={}){
    const clone=document.body.cloneNode(true);
    clone.querySelector('#giftLightbox')?.remove();
    // single-page templates (05/06) must not ship their hidden page views
    if(presentationProfile.inlineNavigation===true){
      clone.querySelector('#activities')?.classList.remove('oe-page-view','oe-page-hidden');
      clone.querySelectorAll('.oe-page-view,.mobile-dock,.ls-pills').forEach(n=>n.remove());
    }else{
      // Exported HTML always starts on home. Undo a non-home editor page's
      // visibility toggles (router.showPage) without re-rendering the DOM.
      clone.querySelectorAll('.oe-page-view').forEach(el=>el.classList.add('oe-page-hidden'));
      clone.querySelectorAll('.hero,.quick,.ribbon,.trip-event-facts,.oe-home-only').forEach(el=>{
        if(el.classList.contains('oe-module-off'))return;
        if(el.classList.contains('ribbon')&&(state.modules?.ribbon===false||presentationProfile.ribbon===false))return;
        el.classList.remove('oe-page-hidden');
      });
      for(const id of ['tickets','map-home','participation','schedule-home','community','sponsors','home-guests']){
        const el=clone.querySelector('#'+id);
        if(el&&!el.classList.contains('oe-module-off'))el.classList.remove('oe-page-hidden');
      }
    }
    clone.querySelectorAll('.custom-page-empty,.guide-access-media-empty,.optional-page-image.empty,.social-image.empty,.sponsor-logo.empty').forEach(el=>el.remove());
    clone.querySelectorAll('.guest-image.empty,.directory-product-image.empty').forEach(el=>{el.textContent='';el.removeAttribute('data-oe-image');el.setAttribute('aria-hidden','true')});
    clone.querySelectorAll('.activity-feature-media-empty').forEach(el=>{el.closest('.activity-feature')?.classList.add('no-media');el.remove()});
    clone.querySelectorAll('[data-featured-empty="1"]').forEach(el=>el.remove());
    const featuredGrid=clone.querySelector('#participation .featured-activity-grid');
    if(featuredGrid&&!featuredGrid.children.length)featuredGrid.closest('section')?.setAttribute('hidden','');
    clone.querySelectorAll('.ticket-purchase-link[href="#"],.guide-venue-nav-empty').forEach(el=>el.remove());
    clone.querySelectorAll('[data-oe-field]').forEach(el=>{el.removeAttribute('data-oe-field');el.removeAttribute('contenteditable');el.removeAttribute('spellcheck')});
    clone.querySelectorAll('[data-oe-item]').forEach(el=>{el.removeAttribute('data-oe-item');el.removeAttribute('data-oe-index')});
    clone.querySelectorAll('[data-oe-image]').forEach(el=>el.removeAttribute('data-oe-image'));
    clone.querySelectorAll('[data-map-bound]').forEach(el=>el.removeAttribute('data-map-bound'));
    // Developer comments (version notes, design references) never ship to visitors.
    const comments=document.createTreeWalker(clone,NodeFilter.SHOW_COMMENT),stale=[];
    while(comments.nextNode())stale.push(comments.currentNode);
    stale.forEach(node=>node.remove());
    clone.querySelectorAll('[data-oe-custom-page],[data-oe-custom-index],[data-oe-custom-page-settings],[data-custom-page-root]').forEach(el=>{el.removeAttribute('data-oe-custom-page');el.removeAttribute('data-oe-custom-index');el.removeAttribute('data-oe-custom-page-settings');el.removeAttribute('data-custom-page-root')});
    clone.querySelectorAll('[data-favorite-booth]').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');el.textContent='♡ 收藏社团'});
    clone.querySelectorAll('[data-wishlist-product]').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');el.textContent='☆ 心愿'});
    clone.querySelectorAll('[data-wishlist-count]').forEach(el=>el.textContent='0');
    clone.querySelectorAll('img').forEach(img=>{
      if(!img.hasAttribute('loading'))img.setAttribute('loading','lazy');
      if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async');
      if(!img.hasAttribute('onerror'))img.setAttribute('onerror',"this.hidden=true;var p=this.parentElement;if(p)p.classList.add('image-failed')");
    });
    if(eventStatus==='ended')clone.querySelectorAll('.ticket-purchase-link,.nav>.wrap>.btn').forEach(el=>el.remove());
    const directory=clone.querySelector('#booths .booth-directory-rich');
    if(directory){
      // Publish the first page independently of the organizer's search and pagination.
      Object.assign(directory.dataset,{
        directoryView:'booths',directoryPage:'1',directorySaved:'0',
        boothQuery:'',productQuery:'',directoryBoothFilter:'',directoryBoothLabel:'',directoryStreetFilter:''
      });
      delete directory.dataset.streetShown;
      const streetBar=clone.querySelector('[data-oe-mount="street-filter"]');
      if(streetBar){streetBar.dataset.street='';streetBar.querySelectorAll('[data-street-pick]').forEach(button=>button.classList.toggle('active',!button.dataset.streetPick))}
      directory.querySelectorAll('[data-directory-view-btn]').forEach(button=>{
        const selected=button.dataset.directoryViewBtn==='booths';
        button.classList.toggle('active',selected);
        button.setAttribute('aria-selected',String(selected));
      });
      directory.querySelector('[data-directory-saved]')?.classList.remove('active');
      directory.querySelectorAll('[data-directory-card]').forEach(card=>{
        card.hidden=false;
      });
      const search=directory.querySelector('[data-directory-search]');
      if(search)search.value='';
      directory.querySelector('[data-directory-search-clear]')?.setAttribute('hidden','');
      directory.querySelector('.booth-no-result')?.setAttribute('hidden','');
    }
    return clone;
}
