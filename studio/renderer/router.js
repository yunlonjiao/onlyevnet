import {applyActivityFilters,setActivityView} from './activity-filters.js';
import {resolveLifecycleStatus} from './lifecycle.js';
import {quickMarkup} from '/studio/renderer/ip-only-component-adapters-lazy.js';
export function createRouter({qs:$,qsa:qa,getState,getMode,renderParticipation,onPageNavigate=()=>{}}){
  const mount=(name,fallback)=>$('[data-oe-mount="'+name+'"]')||(fallback?$(fallback):null);
  const baseStandalonePages=['booths','activities','guests','guide'];
  const fixedModules=new Set(['tickets','map']);
  const homeSections=[
    ['tickets','tickets'],['map-home','map'],['participation','activities'],['schedule-home','activities'],['community','community'],['sponsors','sponsors']
  ];
  let currentPage='home';
  const customPageIds=()=> (getState().customPages||[]).map(p=>'custom-'+p.id);
  const standalonePages=()=>[...baseStandalonePages,...customPageIds()];
  function getCurrentPage(){return currentPage}
  function setCurrentPage(page){currentPage=page||'home'}
  function hasSponsors(){
    return (getState().sponsors||[]).some(x=>String(x?.name||'').trim()||String(x?.logo||'').trim()||String(x?.url||'').trim());
  }
  function moduleHasContent(key){
    const state=getState();
    if(key==='booths')return (state.booths||[]).length>0;
    if(key==='activities')return (state.participation||[]).length>0||(state.schedule||[]).length>0;
    if(key==='guests')return (state.guests||[]).length>0;
    if(key==='guide')return (state.guide?.items||[]).length>0;
    if(key==='community')return (state.socialLinks||[]).some(x=>String(x?.label||'').trim()||String(x?.note||'').trim()||String(x?.url||'').trim()||String(x?.image||'').trim());
    if(key==='ribbon')return (state.ribbonItems||[]).some(x=>String(x?.text||'').trim());
    if(key==='sponsors')return hasSponsors();
    return true;
  }
  function moduleOn(key){
    if(String(key).startsWith('custom-'))return customPageIds().includes(key);
    if(fixedModules.has(key))return true;
    if(key==='sponsors'&&moduleHasContent('sponsors'))return true;
    if(key==='ribbon'&&getState().presentationProfile?.ribbon===false)return false;
    const enabled=getState().modules?.[key]!==false;
    if(!enabled)return false;
    return getMode?.()==='edit'||moduleHasContent(key);
  }
  function isHomeModule(id){return homeSections.some(([section])=>section===id)}
  function isStandalonePage(id){return standalonePages().includes(id)}
  function renderQuickAccess(){
    const grid=mount('quick','.quick-grid');if(!grid)return;
    let defs=[
      ['tickets','tickets','票务与特典','查看票种 →','home'],
      ['booths','booths','摊位与制品','查看摊位 →','page'],
      ['activities','activities','活动','查看活动 →','page'],
      ['guide','guide',(document.documentElement.dataset.oeGuideLabel||'观展指南'),'查看指南 →','page'],
      ['map','map-home','场地图','查看场地 →','home']
    ].filter(x=>moduleOn(x[0]));
    if(getState().templateId==='02-scrapbook')defs=defs.filter(x=>x[0]!=='tickets');
    if(resolveLifecycleStatus(getState())==='live'){
      const order={activities:0,map:1,guide:2,booths:3,tickets:4};
      defs=defs.sort((a,b)=>(order[a[0]]??9)-(order[b[0]]??9));
    }
    if(resolveLifecycleStatus(getState())==='ended')defs=defs.filter(x=>x[0]!=='tickets');
    grid.innerHTML=defs.map((x,i)=>quickMarkup({state:getState(),x,i,esc:s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))})||'<a class="quick-card reveal in" href="#'+x[1]+'" data-target-mode="'+x[4]+'" data-page-link="'+x[1]+'"><span>'+String(i+1).padStart(2,'0')+'</span><b>'+x[2]+'</b><small>'+x[3]+'</small></a>').join('');
  }
  const NAV_SUFFIXES=['展示页','自由行','作品展','展示','专区','指南','阵容','展商','物贩','试玩','交换','企划','展览','活动','特展','展'];
  function shortNavLabel(value){
    let label=String(value||'').trim();
    for(const suffix of NAV_SUFFIXES){
      if(label.endsWith(suffix)&&Array.from(label).length>3){label=label.slice(0,-suffix.length);break}
    }
    label=label.trim();
    const chars=Array.from(label);
    if(chars.length<=3)return label;
    const ascii=(label.match(/[A-Za-z0-9]+/g)||[]).join('');
    if(ascii&&Array.from(ascii).length<=3)return ascii;
    return chars.slice(0,3).join('');
  }
  function renderCustomNav(){
    const pages=getState().customPages||[],desktop=mount('nav-links','.nav .links'),mobile=mount('mobile-nav','[data-oe-mount="mobile-nav"]');
    qa('[data-custom-nav]').forEach(x=>x.remove());
    pages.forEach(page=>{
      const key='custom-'+page.id,label=page.title||'专题页面';
      if(desktop){const a=document.createElement('a');a.href='#'+key;a.dataset.targetMode='page';a.dataset.pageLink=key;a.dataset.customNav='1';a.textContent=label;a.title=label;desktop.appendChild(a)}
      if(mobile){const a=document.createElement('a');a.href='#'+key;a.dataset.targetMode='page';a.dataset.pageLink=key;a.dataset.customNav='1';const strong=document.createElement('strong');strong.textContent=shortNavLabel(label);a.appendChild(strong);a.title=label;mobile.appendChild(a)}
    });
    if(mobile){const visible=[...mobile.querySelectorAll(':scope > a')].filter(a=>!a.hidden);mobile.classList.toggle('is-scroll',visible.length>6)}
  }
  function applyModules(){
    $('.ribbon')?.classList.toggle('oe-page-hidden',!moduleOn('ribbon'));
    homeSections.forEach(([id,key])=>$('#'+id)?.classList.toggle('oe-module-off',!moduleOn(key)));
    standalonePages().forEach(id=>$('#'+id)?.classList.toggle('oe-module-off',!moduleOn(id)));
    const navMap={'tickets':'tickets','map-home':'map','schedule-home':'activities','community':'community','booths':'booths','activities':'activities','guests':'guests','guide':'guide'};
    Object.entries(navMap).forEach(([id,key])=>qa('[data-oe-mount="nav-links"] a[href="#'+id+'"],.nav .links a[href="#'+id+'"],[data-oe-mount="mobile-nav"] a[href="#'+id+'"]').forEach(a=>a.hidden=!moduleOn(key)));
    renderCustomNav();
    renumberSections();
    renderQuickAccess();renderParticipation();
  }
  function renumberSections(){
    const defs=[
      ['tickets','tickets'],
      ['map-home','map'],
      ['participation','activities'],
      ['community','community'],
      ['sponsors','sponsors']
    ];
    let n=1;
    defs.forEach(([id,key])=>{
      const el=$('#'+id),badge=el?.querySelector('.section-no');if(!el||!badge)return;
      if(!moduleOn(key))return;
      badge.textContent='SECTION '+String(n++).padStart(2,'0');
    });
  }
  function showPage(page,updateHash=true){
    const guestHome=getState().templateId==='02-scrapbook'&&page==='guests';
    if(guestHome)page='home';
    if(page!=='home'&&!isStandalonePage(page))page='home';
    const inlineActivities=['05-live-poster','06-band-live'].includes(getState().templateId);
    if(inlineActivities&&page==='activities')page='home';
    // element to show. Never blank the single page by "navigating" to an absent page.
    if(page!=='home'&&!document.getElementById(page))page='home';
    if(page!=='home'&&!moduleOn(page)&&getMode?.()!=='edit')page='home';
    const changed=currentPage!==page;
    currentPage=page;
    document.body.dataset.oeCurrentPage=page;
    if(updateHash&&changed)onPageNavigate(page);
    qa('.oe-home-only').forEach(el=>el.classList.toggle('oe-page-hidden',page!=='home'));$('.trip-event-facts')?.classList.toggle('oe-page-hidden',page!=='home');[ $('.hero'),$('.quick') ].filter(Boolean).forEach(el=>el.classList.toggle('oe-page-hidden',page!=='home'));
    $('.ribbon')?.classList.toggle('oe-page-hidden',page!=='home'||!moduleOn('ribbon'));
    homeSections.forEach(([id,key])=>{const el=$('#'+id);if(el&&!el.closest('.oe-page-view'))el.classList.toggle('oe-page-hidden',page!=='home'||!moduleOn(key))});
    standalonePages().forEach(id=>{
      const target=inlineActivities&&id==='activities'?'home':id;
      $('#'+id)?.classList.toggle('oe-page-hidden',page!==target||(!moduleOn(id)&&getMode?.()!=='edit'));
    });
    const homeGuests=$('#home-guests');if(homeGuests)homeGuests.classList.toggle('oe-page-hidden',page!=='home'||!moduleOn('guests'));

    $('.footer')?.classList.toggle('oe-page-hidden',false);
    if(guestHome)requestAnimationFrame(()=>$('#home-guests')?.scrollIntoView({behavior:'smooth',block:'start'}));
    if(updateHash){
      const hash=page==='home'?'#home':'#'+page;
      if(getMode?.()!=='edit'&&location.hash!==hash){
        if(changed)history.pushState({oePage:page},'',location.pathname+location.search+hash);
        else history.replaceState({oePage:page},'',location.pathname+location.search+hash);
      }
      window.scrollTo({top:0,left:0,behavior:'auto'});
    }
  }
  function scrollHomeSection(id){const changed=currentPage!=='home';showPage('home',false);if(changed)onPageNavigate('home');requestAnimationFrame(()=>$('#'+id)?.scrollIntoView({behavior:'smooth',block:'start'}))}
  function showActivityDetail(index){
    const changed=currentPage!=='activities';
    showPage('activities',false);
    if(changed)onPageNavigate('activities');
    requestAnimationFrame(()=>{
      const row=document.querySelector('#activities [data-activity-index="'+Number(index)+'"]');
      if(!row)return;
      setActivityView('timeline');
      applyActivityFilters(row);
      row.scrollIntoView({behavior:'smooth',block:'start'});
    });
  }
  return {applyModules,showPage,scrollHomeSection,showActivityDetail,moduleOn,isHomeModule,isStandalonePage,getCurrentPage,setCurrentPage};
}
