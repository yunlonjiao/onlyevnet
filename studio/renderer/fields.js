import {mountHeroCarousel} from '/studio/renderer/hero-carousel.js';
import {splitHeroTitleLines,hasCustomHeroTitle} from '/studio/shared/hero-title-lines.js';
export function createFields({qs:$,qsa:qa,getMode,setModeState,setDeep,renderTickets,getState}){
  const liveField=path=>document.querySelector('.trip-site [data-oe-field="'+path+'"]')||document.querySelector('[data-oe-field="'+path+'"]');
  const fieldMap={
    eventName:()=>liveField('eventName'),
    heroTitle:()=>liveField('heroTitle'),
    brandName:()=>liveField('brandName'),
    tagline:()=> $('[data-oe-field="tagline"]') || $('.hero-copy p'),
    date:()=>liveField('date')||$('.hero .meta .pill:first-child'),
    location:()=>liveField('location')||$('.hero .meta .pill:nth-child(2)'),
    edition:()=>liveField('edition')||$('.hero .meta .venue-nav'),
    heroTitle1:()=>$('.hero-title-1'),
    heroTitle2:()=>$('.hero-title-2'),
    heroTitle3:()=>$('.hero-title-3'),
    sticker1:()=>qa('.sticker .editable-copy')[0],
    sticker2:()=>qa('.sticker .editable-copy')[1],
    sticker3:()=>qa('.sticker .editable-copy')[2],
    heroImage:()=>$('.kv')
  };
  const extraStatePaths=['heroDisplayMode','heroTitleSize','heroTitleColor','heroTitleAccentColor','heroImage','mobileHeroImage','navigationUrl','ticketUrl','ticketLinkLabel'];

  function safeExternalUrl(value){
    const v=String(value||'').trim();
    return /^https?:\/\//i.test(v)?v:'#';
  }

  function applyHeroMedia(){
    const hero=$('.hero'),kv=$('.kv');if(!hero||!kv)return;
    const state=getState?.()||{};
    const desktop=String(state.heroImage||'').trim();
    const mobile=String(state.mobileHeroImage||'').trim()||desktop;
    const safeUrl=src=>src?'url("'+src.replace(/"/g,'%22')+'")':'none';
    hero.style.setProperty('--oe-hero-image-desktop',safeUrl(desktop));
    hero.style.setProperty('--oe-hero-image-mobile',safeUrl(mobile));
    hero.style.setProperty('--oe-hero-focal-desktop',String(state.heroFocalDesktop||'50% 50%'));
    hero.style.setProperty('--oe-hero-focal-mobile',String(state.heroFocalMobile||state.heroFocalDesktop||'50% 50%'));

    if (kv.matches('[data-oe-mount="hero-carousel"]')) {
      mountHeroCarousel(kv,state,{autoplay:getMode()!=='edit',esc:v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;')});
    }
    kv.classList.toggle('empty',!desktop&&!mobile);
    // Let the browser decode the KV once for its CSS background.
    // The previous eager Image() probe decoded large base64 artwork a second time.
    kv.classList.remove('image-failed');
  }

  function applyHeroTitleDisplay(state=getState?.()||{}){
    if(state.templateId==='01-ip-only'){
      const custom=hasCustomHeroTitle(state),lines=custom?['heroTitle1','heroTitle2','heroTitle3'].map(k=>String(state[k]??'')):splitHeroTitleLines(state.eventName,3);
      [1,2,3].forEach((n,i)=>{
        const primary=fieldMap['heroTitle'+n]?.();
        if(primary&&primary!==document.activeElement)primary.textContent=lines[i]||'';
        qa('[data-oe-field="heroTitle'+n+'"]').forEach(el=>{if(el!==document.activeElement)el.textContent=lines[i]||''});
      });
      return;
    }
    const text=String(state.heroTitle??'').trim()?String(state.heroTitle):String(state.eventName??'');
    qa('[data-oe-field="heroTitle"]').forEach(el=>{if(el!==document.activeElement)el.textContent=text});
  }

  function applyBrandNameDisplay(state=getState?.()||{}){
    const text=String(state.brandName??'').trim()?String(state.brandName):String(state.eventName??'');
    qa('[data-oe-field="brandName"]').forEach(el=>{if(el!==document.activeElement)el.textContent=text});
    const footerTitle=$('.footer-brand h2');if(footerTitle)footerTitle.textContent=text;
  }

  function prepareTitleBindings(){
    const tpl=document.documentElement.dataset.oeTemplate||getState?.()?.templateId;
    qa('[data-oe-field="eventName"]').forEach(el=>{
      const brand=tpl!=='02-scrapbook'&&tpl!=='07-tea-party'&&!el.matches('h1')&&!el.closest('.hero');
      el.dataset.oeField=brand?'brandName':'heroTitle';
    });
  }

  function applyField(path,value){
    const currentState=getState?.()||{};
    if(path==='heroTitle'||/^heroTitle[1-3]$/.test(path)){applyHeroTitleDisplay(currentState);return;}
    if(path==='brandName'){applyBrandNameDisplay(currentState);return;}
    if(path==='eventName'){applyHeroTitleDisplay(currentState);applyBrandNameDisplay(currentState);}
    if(path.includes('.')){
      setDeep(path,value);
      const parts=path.split('.'),collection=parts[0],index=Number(parts[1]),key=parts[2];
      if(collection==='tickets'&&key==='image'){
        renderTickets();
        markEditable();
        return;
      }
      // The field being typed in already holds this text; rewriting it would throw the caret back to the start.
      qa('[data-oe-field="'+CSS.escape(path)+'"]').forEach(el=>{if(el!==document.activeElement)el.textContent=value??''});
      return;
    }

    if(path==='heroFocalDesktop'||path==='heroFocalMobile'){
      setDeep(path,value);
      const hero=$('.hero'),s=getState?.()||{};
      if(hero){
        hero.style.setProperty('--oe-hero-focal-desktop',String(s.heroFocalDesktop||'50% 50%'));
        hero.style.setProperty('--oe-hero-focal-mobile',String(s.heroFocalMobile||s.heroFocalDesktop||'50% 50%'));
      }
      return;
    }

    if(path==='heroDisplayMode'){
      document.body.dataset.oeHeroMode=value==='wide'?'wide':'poster';
      return;
    }
    if(path==='heroTitleSize'){
      const n=Math.max(56,Math.min(160,Number(value)||126));
      $('.hero')?.style.setProperty('--oe-hero-title-size',n+'px');
      return;
    }
    if(path==='heroTitleColor'){
      $('.hero')?.style.setProperty('--oe-hero-title-color',String(value||'#17151b'));
      return;
    }
    if(path==='heroTitleAccentColor'){
      $('.hero')?.style.setProperty('--oe-hero-title-accent',String(value||'#ff5f91'));
      return;
    }
    if(['heroImage','mobileHeroImage'].includes(path)){
      applyHeroMedia();
      return;
    }
    if(path==='navigationUrl'){
      const a=$('.venue-nav');
      if(a){const url=safeExternalUrl(value);a.href=url==='#'?'#map-home':url;a.title=url==='#'?'查看场地图':'打开场馆导航';if(url!=='#')a.target='_blank';else a.removeAttribute('target');a.rel='noopener noreferrer';}
      return;
    }
    if(path==='ticketUrl'||path==='ticketLinkLabel'){
      const stateValue=String(value||'').trim();
      if(path==='ticketUrl'){
        const valid=/^https?:\/\//i.test(stateValue);
        qa('.ticket-purchase-link').forEach(a=>{a.href=valid?stateValue:'#';a.hidden=!valid&&getMode()!=='edit'});
      }else{
        qa('.ticket-purchase-link:not(.nav .ticket-purchase-link):not(.tp-reserve)').forEach(a=>{a.textContent=(stateValue||'前往官方售票平台')+' ↗'});
      }
      return;
    }

    const el=fieldMap[path]?.();
    if(!el)return;

    if(path==='date'||path==='edition'||path==='location'){
      const footerMeta=$('.footer-brand p');
      if(footerMeta){
        const currentDate=path==='date'?String(value??''):String(getState?.()?.date??'');
        const currentEdition=path==='edition'?String(value??''):String(getState?.()?.edition??'');
        const currentLocation=path==='location'?String(value??''):String(getState?.()?.location??'');
        footerMeta.textContent=[currentDate,currentEdition||currentLocation].filter(Boolean).join(' · ');
      }
    }

    // Never rewrite the element the organizer is typing in: it would move the caret to the start.
    if(el!==document.activeElement)el.textContent=value??'';
    // Templates may show a field in several places (02 travel ticket, 03 hero card and KV);
    // every copy follows the Shared Core value.
    qa('[data-oe-field="'+CSS.escape(path)+'"]').forEach(mirror=>{
      if(mirror!==el && mirror!==document.activeElement)mirror.textContent=value??'';
    });

    if(path.startsWith('ribbon')){
      const i=Number(path.replace('ribbon',''))-1;
      qa('[data-ribbon-mirror="'+i+'"]').forEach(x=>x.textContent=value??'');
    }
  }

  function markEditable(){
    Object.entries(fieldMap).forEach(([path,get])=>{
      const el=get();
      if(!el)return;
      if(path==='heroImage'||path==='mobileHeroImage'){
        el.dataset.oeImage=path;
        return;
      }
      el.dataset.oeField=path;
      el.contentEditable=getMode()==='edit'?'true':'false';
      el.spellcheck=false;
    });
    qa('[data-oe-field]').forEach(el=>el.contentEditable=(el.closest('#loader')?false:getMode()==='edit')?'true':'false');
  }

  function setMode(next){
    setModeState(next);
    document.documentElement.classList.toggle('oe-preview',next==='preview');
    document.documentElement.classList.toggle('oe-edit',next==='edit');
    qa('[data-oe-field]').forEach(el=>el.contentEditable=(next==='edit'&&!el.closest('#loader'))?'true':'false');
  }

  return {fieldMap,extraStatePaths,applyField,markEditable,setMode,prepareTitleBindings};
}
