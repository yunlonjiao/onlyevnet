import {hasGuestHomeCapability} from './template-runtime.js';

// 24A: visitor page/scroll routing separated from entry event wiring.
export function createVisitorNavigation({doc,$,qa,S,standalone,homeSections,on,nextFrame}){
  function show(page){
    const previousPage=doc.body.dataset.oeCurrentPage||'';
    const guestHome=hasGuestHomeCapability(S.presentationProfile)&&page==='guests';
    if(guestHome)page='home';
    if(page!=='home'&&!standalone.includes(page))page='home';
    if(page!=='home'&&!on(page))page='home';
    doc.body.dataset.oeCurrentPage=page;
    if(previousPage!==page)nextFrame(()=>{
      doc.defaultView?.scrollTo({top:0,left:0,behavior:'auto'});
      // Layout/scroll anchoring can settle one frame after the page classes
      // toggle; reset once more so a standalone page never opens mid-scroll.
      nextFrame(()=>doc.defaultView?.scrollTo({top:0,left:0,behavior:'auto'}));
    });
    [$('.hero'),$('.quick'),...qa('.oe-home-only')].filter(Boolean).forEach(el=>el.classList.toggle('oe-page-hidden',page!=='home'));
    $('.ribbon')?.classList.toggle('oe-page-hidden',page!=='home'||!on('ribbon'));
    homeSections.forEach(([id,key])=>$('#'+id)?.classList.toggle('oe-page-hidden',page!=='home'||!on(key)));
    standalone.forEach(id=>$('#'+id)?.classList.toggle('oe-page-hidden',page!==id||!on(id)));
    $('.footer')?.classList.remove('oe-page-hidden');
    if(guestHome)nextFrame(()=>$('#home-guests')?.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  function goHomeSection(id){
    show('home');
    nextFrame(()=>$('#'+id)?.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  return {show,goHomeSection};
}
