// Template 02 homepage scroll reveal. Owned by both the editor preview and
// the Visitor Runtime feature pass; callers dispose the returned observer.
export function setupHomeMotion(doc=document){
  const win=doc.defaultView||window;
  if(!win.IntersectionObserver)return null;
  const root=doc.querySelector('.trip-site');
  if(!root)return null;
  const reduce=win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const selectors=[
    '.trip-intro>aside','.trip-intro-copy','.trip-news>header','.trip-news .updates-list',
    '.trip-index>header','.trip-index .quick-grid','.trip-feature>header',
    '.trip-feature .featured-activity-grid','.trip-ticket-cover','.trip-ticket-list',
    '.trip-map-copy','.trip-map-paper','.trip-community>header','.trip-community .community'
  ];
  root.querySelectorAll(selectors.join(',')).forEach(el=>{
    el.classList.add('oe-motion-target');
    if(reduce){el.classList.add('oe-motion-visible');return;}
    const bounds=el.getBoundingClientRect();
    if(bounds.top<win.innerHeight*.8 && bounds.bottom>0)el.classList.add('oe-motion-visible');
  });
  if(reduce)return null;
  const observer=new win.IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.classList.add('oe-motion-visible');
      observer.unobserve(entry.target);
    });
  },{threshold:0.08,rootMargin:'0px 0px -8% 0px'});
  root.querySelectorAll('.oe-motion-target:not(.oe-motion-visible)').forEach(el=>observer.observe(el));
  return observer;
}
