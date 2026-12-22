// Applies a project snapshot to an already mounted page: field updates,
// lifecycle/animation DOM states, collections and page visibility. Kept apart
// from message/interaction orchestration in renderer/main.js.
import {qs as $,qsa as qa} from './utils.js';
import {resolveLifecycleStatus} from './lifecycle.js';
import {entryDefaultsFor} from './template-style-plan.js';

export function createPageStateRenderer({getState,setState,getMode,fields,collections,participation,router,renderRecap,pageRenderer,visitorOnly,bindEntry}){
  function applyLifecycleState(){
    const state=getState(),mode=getMode(),status=resolveLifecycleStatus(state);
    const eventStatusLabel=$('[data-oe-status="event"]');
    if(eventStatusLabel)eventStatusLabel.textContent=status==='live'?'活动进行中':status==='ended'?'活动已结束':'活动未开始';
    document.documentElement.classList.remove('event-status-upcoming','event-status-live','event-status-ended');
    document.documentElement.classList.add('event-status-'+status);
    const copy=$('.hero-copy');
    if(copy&&!eventStatusLabel){
      let badge=copy.querySelector('.event-status-badge');
      if(!badge){badge=document.createElement(status==='live'?'a':'span');badge.className='event-status-badge';copy.insertBefore(badge,copy.firstChild)}
      if(status==='live'){
        if(badge.tagName!=='A'){
          const next=document.createElement('a');next.className='event-status-badge';badge.replaceWith(next);badge=next;
        }
        badge.href='#activities';badge.dataset.pageLink='activities';badge.dataset.targetMode='page';badge.textContent='活动进行中 · 查看当天日程';
      }else{
        if(badge.tagName!=='SPAN'){
          const next=document.createElement('span');next.className='event-status-badge';badge.replaceWith(next);badge=next;
        }
        badge.textContent=status==='ended'?'活动已结束':'活动未开始';
      }
    }
    const ended=status==='ended'&&mode!=='edit';
    qa('.ticket-purchase-link,.nav>.wrap>.btn').forEach(el=>{
      el.hidden=ended||(mode!=='edit'&&el.matches('.ticket-purchase-link[href="#"]'));
    });
  }
  function applyEntryState(){
    const state=getState(),a=state.entryAnimation||{},loader=$('#loader');
    if(!loader)return;
    const linkedTitle=String(state.eventName||'ONLYEVENT').trim();
    const linkedDate=String(state.date||'').trim();
    const linkedLocation=String(state.location||'').trim();
    const title=String(a.titleText||linkedTitle).trim();
    const date=String(a.dateText||linkedDate).trim();
    const time=String(a.timeText||'').trim();
    const location=String(a.locationText||linkedLocation).trim();
    const ticketKey='oe-memorial-ticket:'+String(state.projectId||linkedTitle||'default');
    let ticketNo='';
    try{ticketNo=localStorage.getItem(ticketKey)||''}catch(error){console.warn('[OnlyEvent]',error)}
    if(ticketNo.length!==6){
      ticketNo=String(Math.floor(Math.random()*1000000)).padStart(6,'0');
      try{localStorage.setItem(ticketKey,ticketNo)}catch(error){console.warn('[OnlyEvent]',error)}
    }
    loader.style.setProperty('--entry-accent',String(state.theme||'#ff5f91'));
    const set=(sel,value)=>{const el=$(sel);if(el)el.textContent=value};
    const show=(sel,on)=>{const el=$(sel);if(el)el.hidden=!on};
    const photo=$('.entry-photo');
    if(photo){
      const custom=String(a.image||'').trim();
      const entryImageKvOnly=state.presentationProfile?.entryImageKvOnly===true;
      const linked=entryImageKvOnly?'':String(state.heroImage||'').trim();
      const kvDesktop=String(a.kvDesktop||'').trim();
      const kvMobile=String(a.kvMobile||'').trim();
      const src=entryImageKvOnly?(kvDesktop||kvMobile):(kvDesktop||kvMobile||((a.imageMode==='custom'&&custom)?custom:(a.imageMode==='linked'?linked:custom)));
      const mobileSrc=kvMobile||src;
      const splashSrc=(mobileSrc&&typeof matchMedia==='function'&&matchMedia('(max-width:560px)').matches)?mobileSrc:src;
      photo.style.backgroundImage=splashSrc?'url("'+splashSrc.replace(/"/g,'%22')+'")':'';
      photo.classList.toggle('empty',!src);
    }
    const entryDefaults=entryDefaultsFor(state.templateId);
    set('.entry-ticket-label',String(entryDefaults.label||a.labelText||'MEMORIAL TICKET'));
    set('.entry-ticket-title',title);
    set('.entry-ticket-subtitle',String(a.subtitleText||entryDefaults.subtitle||''));
    set('.entry-ticket-date',date);
    set('.entry-ticket-time',time);
    set('.entry-ticket-location',location);
    set('.entry-serial',String(a.ticketPrefix||'NO.')+' '+ticketNo);
    show('.entry-ticket-label',a.showLabel!==false);
    show('.entry-ticket-title',a.showTitle!==false&&!!title);
    show('.entry-ticket-subtitle',!!entryDefaults.subtitle||(a.showSubtitle===true&&!!String(a.subtitleText||'').trim()));
    show('.entry-ticket-date-wrap',a.showDate!==false&&!!date);
    show('.entry-ticket-time-wrap',a.showTime===true&&!!time);
    show('.entry-ticket-location-wrap',a.showLocation!==false&&!!location);
    show('.stub-barcode',a.showBarcode!==false);
    show('.stub-code',a.showTicketNumber!==false);
    const skip=$('#skip');if(skip)skip.hidden=a.showSkip===false;
    if(!visitorOnly&&state.presentationProfile?.entryAutoSkip===true&&!document.documentElement.classList.contains('oe-edit')){
      clearTimeout(window.__oe03EntryTimer);
      const delay=Number(a.autoSkipMs)||2000;
      window.__oe03EntryTimer=setTimeout(()=>{if(document.documentElement.classList.contains('oe-edit'))return;document.querySelector('#loader')?.classList.add('hide')},delay);
    }
  }
  function paintTransitImage(){
    const state=getState(),el=document.getElementById('transitMap');
    if(!el)return;
    const src=String(state.venueMap?.transitImage||'').trim();
    el.dataset.oeImage='venueMap.transitImage';
    el.classList.toggle('empty',!src);
    el.style.backgroundImage=src?'url("'+src.replace(/"/g,'%22')+'")':'';
  }
  function applyState(next){
    const state={...getState(),...next};
    setState(state);
    pageRenderer.setPaletteColor(state.paletteColor);
    Object.keys(fields.fieldMap).forEach(k=>fields.applyField(k,state[k]));
    fields.extraStatePaths.forEach(k=>fields.applyField(k,state[k]));
    applyEntryState();
    collections.renderCollections();
    applyLifecycleState();
    paintTransitImage();
    participation.renderParticipation();
    renderRecap(state);
    if(!visitorOnly&&bindEntry)bindEntry();
    fields.markEditable();
    router.applyModules();
    router.showPage(router.getCurrentPage(),false);
    if(getMode()!=='preview')document.body.dataset.oeReady='1';
  }
  return {applyState,applyLifecycleState,applyEntryState,paintTransitImage};
}
