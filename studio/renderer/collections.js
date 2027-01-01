import {createBoothDirectory} from './booth-directory.js';
import {getDirectoryController} from './directory-controller.js';
import {createCustomPageRenderer} from './custom-pages.js';
import {communityHtml} from './community.js';
import {communityLinks,hasCommunity} from '../shared/community-links.js';
import {scheduleDayLabel} from '../shared/schedule-day.js';
import {refreshPublication} from './publication.js';
import {applyActivityFilters} from './activity-filters.js';
import {socialPlatformHost as guestPlatformHost, socialPlatformMeta as guestPlatformMeta, socialPlatformName as guestPlatformName} from '/studio/shared/social-platform.js';
import {boothStreetName} from '/studio/shared/booth-street.js';
import {spotlightItems,mountProductSpotlight} from '/studio/renderer/product-spotlight.js';
import {streetGroups,mountStreetCard,mountStreetLegend,mountProductTiles,mountStreetBanners} from '/studio/renderer/street-spotlight.js';
import {mountHeroCarousel} from '/studio/renderer/hero-carousel.js';
import {venueMapList,mapCarouselMarkup,bindMapCarousels} from '/studio/renderer/map-carousel.js';
import {catalogueBookData,mountCatalogueBook} from '/studio/renderer/catalogue-book-lazy.js';
import {ticketMarkup,guestMarkup,scheduleMarkup,updateMarkup,sponsorMarkup,guideMarkup,communityMarkup,mapLinkMarkup} from '/studio/renderer/ip-only-component-adapters-lazy.js';
import {createImageLightbox} from '/studio/renderer/image-lightbox.js';
export function createCollections({qs:$,qsa:qa,escapeHtml:esc,getState,getMode,send,interactive=true}){
  const mount=(name,fallback)=>$('[data-oe-mount="'+name+'"]')||(fallback?$(fallback):null);
  const renderBooths=createBoothDirectory({getState,getMode,mount,field,esc,send,enhanceImages,bindStreetFilter,interactive});
  const {renderCustomPages,renderOptionalPages}=createCustomPageRenderer({getState,getMode,$,qa,esc,field,externalHref});

  function enhanceImages(){
    qa('img[data-product-lightbox]').forEach(img=>{if(!img.hasAttribute('style'))img.style.cursor='zoom-in'});
    qa('img').forEach(img=>{
      if(!img.hasAttribute('loading'))img.setAttribute('loading','lazy');
      if(!img.hasAttribute('decoding'))img.setAttribute('decoding','async');
      if(img.dataset.oeImageGuard==='1')return;
      img.dataset.oeImageGuard='1';
      // 所有内容图片都能点开放大（和 01/02 一样）
      if(!img.closest('[data-product-lightbox]')&&!img.closest('.spotlight-feature-art')&&!img.closest('.spotlight-tile-art')&&!img.closest('.cm-tile-art')&&!img.closest('#loader')&&!img.closest('.inspector')&&!img.closest('.sidebar')&&!(getState()?.presentationProfile?.productDirectoryLightbox===false&&img.closest('[data-directory-card][data-kind="product"]'))){
        img.dataset.productLightbox=img.currentSrc||img.getAttribute('src')||'';
        img.style.cursor='zoom-in';
      }
      const markFailed=()=>{
        const host=img.closest('.guest-image,.directory-product-image,.directory-booth-logo,.ticket-image,.guide-access-media,.social-image,.sponsor-logo,.custom-page-image,.optional-page-image,.activity-feature-media')||img.parentElement;
        if(host)host.classList.add('image-failed');
        img.hidden=true;
      };
      img.addEventListener('error',markFailed,{once:true});
      if(img.complete&&img.naturalWidth===0)markFailed();
    });
  }

  function field(path,value,tag='span',cls=''){
    return '<'+tag+(cls?' class="'+cls+'"':'')+' data-oe-field="'+path+'" contenteditable="'+(getMode()==='edit')+'" spellcheck="false">'+esc(value??'')+'</'+tag+'>';
  }
  function renderRibbon(){
    const state=getState(),ribbon=$('.ribbon'),track=$('.ribbon-track');if(!ribbon||!track)return;
    const items=(state.ribbonItems||[]).map((item,index)=>({item,index})).filter(x=>String(x.item?.text||'').trim());
    if(!items.length){track.innerHTML='';ribbon.hidden=getMode()!=='edit';return}
    ribbon.hidden=false;
    const sequence=items.map(({item,index})=>field('ribbonItems.'+index+'.text',item.text,'span','ribbon-edit')).join('');
    track.innerHTML='<div class="ribbon-sequence">'+sequence+'</div><div class="ribbon-sequence" aria-hidden="true">'+sequence+'</div>';
    ribbon.setAttribute('role','marquee');
    ribbon.setAttribute('aria-label',items.map(x=>x.item.text).join(' · '));
    requestAnimationFrame(()=>{const seq=track.querySelector('.ribbon-sequence');if(!seq)return;const seconds=Math.max(16,Math.min(42,seq.scrollWidth/72));track.style.setProperty('--ribbon-duration',seconds.toFixed(2)+'s')});
  }

  const lightbox=createImageLightbox({id:'giftLightbox'});
  function openGiftLightbox(src,list){lightbox.open(src,list)}

  function equalizeTicketCards(box){
    if(!box||!matchMedia('(max-width:560px)').matches)return;
    const cards=[...box.querySelectorAll(':scope > .scrap-pass')];
    if(cards.length<2)return;
    cards.forEach(card=>card.style.removeProperty('height'));
    const tallest=Math.max(...cards.map(card=>card.getBoundingClientRect().height));
    if(tallest>0)cards.forEach(card=>card.style.height=tallest+'px');
  }
  function renderTickets(){
    const box=mount('tickets','#tickets .ticket-grid');if(!box)return;const state=getState();
    box.innerHTML=(state.tickets||[]).map((x,i)=>{
      const image=x.image?'<button class="ticket-gift-image" type="button" data-ticket-image="'+i+'" aria-label="查看赠品图片"><img src="'+esc(x.image)+'" alt="'+esc(x.name||'')+' 赠品"></button>':'';
      const adapted=ticketMarkup({state,x,i,field,esc,image});
      if(adapted)return adapted;
      return '<article class="ticket cut-ticket reveal in" data-oe-item="tickets" data-oe-index="'+i+'"><div class="ticket-top"><div class="ticket-copy">'+field('tickets.'+i+'.name',x.name,'h3')+'<div class="price" data-oe-field="tickets.'+i+'.price" contenteditable="'+(getMode()==='edit')+'" spellcheck="false">'+esc(x.price)+'</div></div>'+image+'</div><div class="gift"><b>包含 / 特典</b>\n'+field('tickets.'+i+'.gift',x.gift,'span')+'</div>'+field('tickets.'+i+'.note',x.note||'','small')+'</article>';
    }).join('');
    if(state.presentationProfile?.hideBaseTicketPrice===true)box.querySelectorAll('.price').forEach(el=>el.remove());
    requestAnimationFrame(()=>equalizeTicketCards(box));
    const raw=String(state.ticketUrl||'').trim(),href=externalHref(raw),valid=!!href,label=String(state.ticketLinkLabel||'前往官方售票平台').trim()||'前往官方售票平台';
    const ticketWrap=mount('ticket-actions','#tickets .ticket-actions');
    if(ticketWrap){
      // Keep the template's spacing when there is no visitor purchase action.
      ticketWrap.innerHTML=!valid&&getMode()!=='edit'?'':'<a class="btn ticket-purchase-link" data-ticket-settings href="'+(valid?esc(href):'#')+'" target="_blank" rel="noopener">'+esc(valid?label+' ↗':'设置购票平台链接')+'</a>';
    }
    qa('[data-ticket-settings]').forEach(navLink=>{
      navLink.classList.add('ticket-purchase-link');navLink.dataset.ticketSettings='1';
      navLink.href=valid?href:'#';navLink.textContent=valid?label+' ↗':'设置购票链接';
      navLink.hidden=!valid&&getMode()!=='edit';
    });
  }

  function renderHighlights(){
    const box=mount('highlights','#highlights .specials');if(!box)return;const state=getState();
    box.innerHTML=(state.highlights||[]).map((x,i)=>'<article class="special reveal in" data-oe-item="highlights" data-oe-index="'+i+'" style="--tone:'+esc(x.tone||'#ffe45c')+'">'+field('highlights.'+i+'.stamp',x.stamp||('STAMP '+String(i+1).padStart(2,'0')),'span','stamp')+field('highlights.'+i+'.title',x.title,'h3')+field('highlights.'+i+'.text',x.text,'p')+'</article>').join('');
  }

  function getGuest(id){return (getState().guests||[]).find(x=>x.id===id)}
  function externalHref(value){
    const raw=String(value||'').trim();if(!raw)return '';
    if(/^https?:\/\//i.test(raw))return raw;
    if(/^www\./i.test(raw)||/^[\w.-]+\.[a-z]{2,}(?:[\/:?#]|$)/i.test(raw))return 'https://'+raw;
    return '';
  }

  function renderSchedule(){
    const state=getState(),items=state.schedule||[];
    const normalized=items.map((x,i)=>{
      const plan=(state.participation||[]).find(p=>p.id===x.participationId);
      return {
        x,i,plan,
        day:scheduleDayLabel(x,i),
        area:String(x.stage||plan?.area||'活动区域').trim()||'活动区域',
        endTime:String(x.endTime||'').trim()
      };
    });
    const detail=mount('schedule','#activities .activity-detail-list');
    if(detail){
      const days=[...new Set(normalized.map(r=>r.day))];
      detail.innerHTML=normalized.map(({x,i,plan,day,area,endTime})=>{
        const guestIds=[...new Set([...(x.guestIds||[]),...(plan?.guestIds||[])])];
        const guests=guestIds.map(getGuest).filter(Boolean);
        const guestHtml=guests.length?'<div class="timetable-guests"><span class="timetable-guests-label">嘉宾：</span>'+guests.map(g=>'<a href="#guests" data-target-mode="page" data-page-link="guests" data-guest-id="'+esc(g.id)+'">'+esc(g.name)+'</a>').join('')+'</div>':'';
        const planLink=plan?'<a class="timetable-plan-link" href="#activities" data-activity-plan-id="'+esc(plan.id)+'">活动详情 →</a>':'';
        const regHref=externalHref(x.registrationUrl),reg=regHref?'<a class="timetable-action" href="'+esc(regHref)+'" target="_blank" rel="noopener">报名 / 外部详情 ↗</a>':'';
        const range=[x.time,endTime].filter(Boolean);
        const songs=String(x.setlist||plan?.setlist||'').split(/\n+/).map(t=>{const s=t.trim();return s?(/^《.*》$/.test(s)?s:'《'+s+'》'):''}).filter(Boolean);
        const setlistHtml=songs.length?'<div class="bl-setlist">'+songs.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'';
        const adapted=scheduleMarkup({state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg});
        if(adapted)return adapted;
        return '<article class="timetable-row" id="schedule-'+esc(x.id||String(i))+'" data-activity-index="'+i+'" data-activity-day="'+esc(day)+'" data-activity-area="'+esc(area)+'" data-oe-item="schedule" data-oe-index="'+i+'">'+
          '<button type="button" class="schedule-card-select" data-schedule-select="'+i+'" aria-label="编辑本条日程"></button>'+
          '<div class="timetable-no">'+String(i+1).padStart(2,'0')+'</div>'+
          '<div class="timetable-time">'+field('schedule.'+i+'.time',range[0]||'时间待定','strong')+(range[1]?'<span>—</span>'+field('schedule.'+i+'.endTime',range[1],'small'):'')+'<em>'+esc(day)+'</em></div>'+
          '<div class="timetable-main"><div class="timetable-kicker"><span>VENUE</span>'+field('schedule.'+i+'.stage',area,'span')+'</div>'+field('schedule.'+i+'.title',x.title,'b')+field('schedule.'+i+'.detail',x.detail||'','p','oe-secondary-copy')+guestHtml+setlistHtml+
          ((planLink||reg)?'<div class="timetable-links">'+planLink+reg+'</div>':'')+'</div></article>';
      }).join('');
      if(interactive)detail.querySelectorAll('.timetable-row[data-oe-item="schedule"]').forEach(row=>row.addEventListener('click',e=>{
        if(getMode()!=='edit'||e.target.closest?.('[data-oe-field],a,button,input,select,textarea,label'))return;
        e.preventDefault();e.stopPropagation();
        send?.({type:'OE_SELECT_ITEM',collection:'schedule',index:Number(row.dataset.oeIndex)});
      }));
      const dayBar=mount('activity-days','#activities .activity-day-tabs');
      if(dayBar){
        dayBar.hidden=days.length<=1;
        dayBar.innerHTML=days.map((day,i)=>'<button type="button" data-activity-day="'+esc(day)+'" class="'+(i===0?'active':'')+'">'+esc(day)+'</button>').join('');
        applyActivityFilters();
      }
    }
  }

  function renderGuide(){
    const state=getState(),items=state.guide?.items||[],homeCount=Math.max(0,Math.min(items.length,Number(state.guide?.homeCount??2)));
    const kindLabel={traffic:'ACCESS',admission:'ENTRY',facilities:'FACILITY',cosplay:'COSPLAY',safety:'SAFETY'};
    const card=(x,i,scope)=>{
      const preset=x.preset||'custom',traffic=preset==='traffic';
      if(scope.startsWith('detail')&&traffic){
        const image=x.image
          ?'<button class="guide-access-media" type="button" data-product-lightbox="'+esc(x.image)+'" data-oe-image="guide.items.'+i+'.image" style="aspect-ratio:auto;height:auto;min-height:0;max-height:none;padding:0;align-self:start"><img src="'+esc(x.image)+'" alt="'+esc(x.title||'交通路线图')+'" style="display:block;width:100%;height:auto;min-height:0;max-height:none;aspect-ratio:auto;object-fit:contain;margin:0"></button>'
          :'';
        const navigationHref=externalHref(state.navigationUrl),navigation=navigationHref?'<a class="btn guide-venue-nav" data-navigation-settings href="'+esc(navigationHref)+'" target="_blank" rel="noopener">导航到场馆 <span>↗</span></a>':'<button class="btn guide-venue-nav guide-venue-nav-empty" type="button" data-navigation-settings>设置场馆导航 <span>↗</span></button>';
        const adapted=guideMarkup({state,x,i,field,esc,image,navigation,preset,kindLabel,scope});
        if(adapted)return adapted;
        return '<article class="guide-access'+(x.image?' has-media':'')+'" id="guide-'+scope+'-'+esc(x.id||String(i))+'" data-oe-item="guide" data-oe-index="'+i+'"><div class="guide-access-copy"><div class="guide-access-head"><span class="guide-chapter-no guide-access-no">'+String(i+1).padStart(2,'0')+'</span><b class="guide-access-heading">'+field('guide.items.'+i+'.title',x.title||'','span')+'</b><small class="guide-access-label">'+esc(x.label||kindLabel[preset]||'GUIDE')+'</small></div><div class="guide-access-rule"></div><div class="guide-body">'+field('guide.items.'+i+'.text',x.text||'','p')+'</div>'+navigation+'</div>'+image+'</article>';
      }
      const adapted=guideMarkup({state,x,i,field,esc,image:'',navigation:'',preset,kindLabel,scope});
      if(adapted)return adapted;
      return '<article class="guide-chapter guide-kind-'+esc(preset)+'" id="guide-'+scope+'-'+esc(x.id||String(i))+'" data-oe-item="guide" data-oe-index="'+i+'"><span class="guide-chapter-no">'+String(i+1).padStart(2,'0')+'</span><div class="guide-chapter-main"><div class="guide-chapter-head"><b>'+field('guide.items.'+i+'.title',x.title||'','span')+'</b><small>'+esc(x.label||kindLabel[preset]||'GUIDE')+'</small></div><div class="guide-body">'+field('guide.items.'+i+'.text',x.text||'','p')+'</div></div></article>';
    };
    const home=$('#guide-home .guide-home-grid');if(home)home.innerHTML=items.slice(0,homeCount).map((x,i)=>card(x,i,'home')).join('');
    const trafficBox=mount('guide-traffic'),rulesBox=mount('guide-rules');
    if(trafficBox||rulesBox){
      const indexed=items.map((x,i)=>({x,i}));
      const traffic=indexed.filter(o=>o.x.preset==='traffic'),rules=indexed.filter(o=>o.x.preset!=='traffic');
      if(trafficBox){
        let trafficHtml=traffic.map(o=>card(o.x,o.i,'detail-traffic')).join('');
        if(!traffic.length&&state.templateId==='03-creator-market'){
          const transitText=String(state.venueMap?.transitText||'');
          const navigationHref=externalHref(state.navigationUrl),navigation=navigationHref?'<a class="btn guide-venue-nav" data-navigation-settings href="'+esc(navigationHref)+'" target="_blank" rel="noopener">导航到场馆 <span>↗</span></a>':'<button class="btn guide-venue-nav guide-venue-nav-empty" type="button" data-navigation-settings>设置场馆导航 <span>↗</span></button>';
          if(transitText.trim()||navigationHref)trafficHtml='<article class="cm-guide guide-kind-traffic" id="guide-detail-traffic"><div class="cm-guide-icon">01</div><div class="cm-guide-body"><small>ACCESS</small><h3>交通到达</h3>'+field('venueMap.transitText',transitText,'p')+navigation+'</div></article>';
        }
        trafficBox.innerHTML='<div class="guide-detail-content">'+trafficHtml+'</div>';
      }
      if(rulesBox)rulesBox.innerHTML='<div class="guide-detail-content">'+rules.map(o=>card(o.x,o.i,'detail-rules')).join('')+'</div>';
    }
    // 05/06 keep the guide inline: prefer the home section over any leftover hidden page, because
    // document order alone used to let the hidden #guide page take the cards.
    const detail=mount('guide-detail')||$('#home-guide .guide-detail-grid')||$('#guide .guide-detail-grid');if(detail)detail.innerHTML='<div class="guide-detail-content">'+items.map((x,i)=>card(x,i,'detail')).join('')+'</div>';
  }

  function renderMap(){
    const state=getState(),map=state.venueMap||{},box=mount('map','#venueMap'),rail=$('[data-oe-mount="map-rail"]')||$('.map-link-rail'),list=mount('map-links','.map-link-list');if(!box)return;
    const maps=venueMapList(map),first=maps[0]?.image||'';
    box.dataset.oeImage='venueMap.image';box.classList.toggle('has-map',!!first);box.classList.toggle('has-map-carousel',maps.length>1);
    // One map keeps the original single-image markup; several maps become a swipeable carousel.
    box.innerHTML=maps.length>1?mapCarouselMarkup(maps,esc):first?'<button class="map-image-view" type="button" data-product-lightbox="'+esc(first)+'" aria-label="查看场地图大图"><img src="'+esc(first)+'" alt="活动场地图"></button>':'<div class="map-static-placeholder"><b>场地图</b><span>主办方暂未上传场地图</span></div>';
    if(maps.length>1)bindMapCarousels(box);
    const firstLevelPages=new Set(['booths','activities','guests','guide',...(state.customPages||[]).map(p=>'custom-'+p.id)]);
    const links=(map.links||[]).map((item,index)=>({item,index})).filter(({item})=>{
      if(!String(item?.label||'').trim()||!firstLevelPages.has(item.target))return false;
      if(state.modules?.[item.target]===false&&getMode()!=='edit')return false;
      return true;
    });
    if(list){
      list.innerHTML=links.map(({item:x,index})=>{
        const target=x.target||'activities',kind=x.itemType||'page',itemId=x.itemId||'';
        return mapLinkMarkup({state,item:x,index,field,esc,target,kind,itemId})||'<a class="map-jump-tag" href="#'+esc(target)+'" data-target-mode="page" data-page-link="'+esc(target)+'" data-explore-link data-explore-kind="'+esc(kind)+'" data-explore-id="'+esc(itemId)+'" data-oe-item="explore" data-oe-index="'+index+'"><span>'+field('venueMap.links.'+index+'.label',x.label,'span')+'</span><i>↗</i></a>';
      }).join('');
    }
    if(rail)rail.hidden=!links.length;
  }

  function guestPlatformIcon(url){
    const meta=guestPlatformMeta(url),host=guestPlatformHost(url);
    if(meta.slug)return 'https://cdn.simpleicons.org/'+encodeURIComponent(meta.slug);
    return host?'https://www.google.com/s2/favicons?domain='+encodeURIComponent(host)+'&sz=64':'';
  }
  function guestPlatformFallbackIcon(url){
    const host=guestPlatformHost(url);
    return host?'https://www.google.com/s2/favicons?domain='+encodeURIComponent(host)+'&sz=64':'';
  }
  function applyPublishSchedule(box,items){
    const editing=getMode()==='edit',now=Date.now();
    box.querySelectorAll('[data-oe-item]').forEach(el=>{
      const item=items?.[Number(el.dataset.oeIndex)],at=item?.publishAt?Date.parse(item.publishAt):NaN;
      if(Number.isFinite(at)){el.dataset.publishAt=item.publishAt;el.hidden=!editing&&at>now}
      else{delete el.dataset.publishAt;if(!editing)el.hidden=false}
    });
  }
  function renderGuests(){
    const state=getState(),box=mount('guests','#home-guests .guest-grid, #guests .guest-grid');if(!box)return;
    box.innerHTML=(state.guests||[]).map((g,i)=>{
      const plans=(state.participation||[]).filter(a=>(a.guestIds||[]).includes(g.id));
      const schedules=(state.schedule||[]).filter(a=>(a.guestIds||[]).includes(g.id));
      const img=g.image?'<button class="guest-image" data-product-lightbox="'+esc(g.image)+'" data-oe-image="guests.'+i+'.image" type="button"><img loading="lazy" decoding="async" src="'+esc(g.image)+'" alt="'+esc(g.name||'嘉宾')+'"></button>':(getMode()==='edit'?'<button class="guest-image empty" type="button" data-oe-image="guests.'+i+'.image">＋ 嘉宾图</button>':'<div class="guest-image empty" aria-hidden="true"></div>');
      const planLinks=plans.map(a=>'<a href="#participation" data-target-mode="home" data-activity-plan-id="'+esc(a.id)+'">'+esc((a.time?a.time+' ':'')+a.title)+'</a>');
      const scheduleLinks=[];
      const related=(planLinks.length)?'<div class="guest-note guest-related-note"><b>关联活动</b><div class="guest-related-links">'+[...planLinks,...scheduleLinks].join('')+'</div></div>':'';
      const guestType=['person','duo','band','group','official'].includes(g.guestType)?g.guestType:'person';
      const works=String(g.works||'').trim();
      const intro=String(g.intro||'').trim();
      const socialLinks=(Array.isArray(g.socialLinks)?g.socialLinks:[]).map(x=>({url:String(x?.url||'').trim()})).filter(x=>x.url);
      const worksBlock=works?'<div class="guest-info-block guest-works-block"><b>代表作 / 主要内容</b>'+field('guests.'+i+'.works',works,'span','oe-secondary-copy')+'</div>':'';
      const introBlock=intro?'<div class="guest-info-block guest-intro-block"><b>介绍</b>'+field('guests.'+i+'.intro',intro,'p','oe-secondary-copy')+'</div>':'';
      const social=socialLinks.length?'<div class="guest-platforms"><b>个人平台：</b><div class="guest-platform-list">'+socialLinks.map(x=>{const name=guestPlatformName(x.url),icon=guestPlatformIcon(x.url),fallback=guestPlatformFallbackIcon(x.url),href=/^https?:\/\//i.test(x.url)?x.url:'https://'+x.url;return '<a href="'+esc(href)+'" target="_blank" rel="noopener">'+(icon?'<img class="guest-platform-logo" width="22" height="22" src="'+esc(icon)+'" data-fallback-src="'+esc(fallback)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="if(this.dataset.fallbackSrc&&this.src!==this.dataset.fallbackSrc){this.src=this.dataset.fallbackSrc}else{this.style.display=\'none\'}">':'')+'<span>'+esc(name)+'</span></a>'}).join('')+'</div></div>':'';
      const adapted=guestMarkup({state,g,i,field,esc,img,related,worksBlock,introBlock,social,guestType});
      if(adapted)return adapted;
      return '<article class="guest-card guest-poster guest-type-'+guestType+'" id="guest-'+esc(g.id)+'" data-oe-item="guests" data-oe-index="'+i+'"><div class="guest-poster-media">'+img+'</div><div class="guest-copy"><div class="guest-poster-kicker"><span>GUEST '+String(i+1).padStart(2,'0')+'</span>'+field('guests.'+i+'.role',g.role||'GUEST','small')+'</div>'+field('guests.'+i+'.name',g.name||'','b','guest-poster-name')+''+worksBlock+introBlock+social+related+'</div></article>';
    }).join('');
    applyPublishSchedule(box,state.guests);
    // Guest cards open the complete guest inspector. Keep independent link
    // controls navigable; image clicks select the guest rather than the generic
    // image field inspector, because photo editing is already in that panel.
    if(interactive)box.querySelectorAll('[data-oe-item="guests"]').forEach(card=>card.addEventListener('click',e=>{
      if(getMode()!=='edit'||e.target.closest?.('[data-oe-field],.guest-appearances a,.guest-related-links a,.guest-platforms a'))return;
      e.preventDefault();e.stopPropagation();
      send?.({type:'OE_SELECT_ITEM',collection:'guests',index:Number(card.dataset.oeIndex)});
    }));
  }

  function renderUpdates(){
    const state=getState(),box=mount('updates','#updates .updates-list');if(!box)return;
    const items=state.updates||[];
    // Keep pending items in order so the standalone page can reveal them on schedule.
    const limit=state.presentationProfile?.updatesUnlimited===true?Infinity:3;
    box.dataset.updateLimit=String(limit);
    let end=items.length;
    if(Number.isFinite(limit)){
      let permanent=0;
      for(let i=0;i<items.length;i++){
        if(items[i].publishAt)continue;
        permanent++;
        if(permanent===limit){end=i+1;break}
      }
    }
    box.innerHTML=items.slice(0,end).map((u,i)=>{const raw=u.target||'';let target=({passport:'activities','guide-home':'guide','schedule-home':'activities'}[raw]||raw||'top');let mode=['booths','activities','guests','guide'].includes(target)||String(target).startsWith('custom-')?'page':'home';if(state.presentationProfile?.inlineNavigation===true){if(raw==='guests'){target='home-guests';mode='home';}else if(raw==='guide'){target='home-guide';mode='home';}else if(raw==='activities'||raw==='schedule-home'){target='activities';mode='home';}}const adapted=updateMarkup({state,u,i,field,esc,target,mode});return adapted||'<a class="update-item" href="#'+esc(target)+'" data-target-mode="'+mode+'" data-page-link="'+esc(target)+'" data-oe-item="updates" data-oe-index="'+i+'"><time>'+esc(u.date||'')+'</time>'+field('updates.'+i+'.title',u.title||'','b')+'<span>→</span></a>'}).join('');
    applyPublishSchedule(box,state.updates);
    refreshPublication(getMode()==='edit');
  }

  function renderCommunity(){
    const state=getState(),box=mount('community','#community .community');if(!box)return;
    box.innerHTML=communityHtml(state,{esc,field,externalHref,communityMarkup});
  }

  function renderSponsors(){
    const state=getState(),box=mount('sponsors','.sponsors');if(!box)return;
    const items=(state.sponsors||[]).map((item,index)=>({item,index})).filter(({item})=>String(item?.name||'').trim()||String(item?.logo||'').trim()||String(item?.url||'').trim());
    box.innerHTML=items.map(({item:x,index:i})=>{
      const logo=x.logo?'<button class="sponsor-logo" data-product-lightbox="'+esc(x.logo)+'" data-oe-image="sponsors.'+i+'.logo" type="button"><img src="'+esc(x.logo)+'" alt="'+esc(x.name||'赞助商')+'"></button>':(getMode()==='edit'?'<button class="sponsor-logo empty" data-oe-image="sponsors.'+i+'.logo" type="button">＋ Logo</button>':'');
      const name=field('sponsors.'+i+'.name',x.name||'','b');
      const level=field('sponsors.'+i+'.level',x.level||'','small');
      const href=externalHref(x.url),action=href?'<a class="sponsor-link" href="'+esc(href)+'" target="_blank" rel="noopener">访问 ↗</a>':'';
      const adapted=sponsorMarkup({state,x,i,field,esc,logo,action});
      const sponsorClass = state.presentationProfile?.compactSponsorCard===true?'sponsor-card cm-sponsor':'sponsor-card';
      return adapted||'<article class="'+sponsorClass+'" data-oe-item="sponsors" data-oe-index="'+i+'">'+logo+'<div class="sponsor-copy">'+name+level+'</div>'+action+'</article>';
    }).join('');
    const sponsorsSection=$('#sponsors');
    sponsorsSection?.classList.toggle('oe-page-hidden',items.length===0);
    if(sponsorsSection)sponsorsSection.hidden=items.length===0;
  }

  function renderFooter(){
    const state=getState(),mods=state.modules||{},editing=getMode()==='edit';
    const has=k=>{
      if(k==='booths')return (state.booths||[]).length>0;
      if(k==='activities')return (state.participation||[]).length>0||(state.schedule||[]).length>0;
      if(k==='guests')return (state.guests||[]).length>0;
      if(k==='guide')return (state.guide?.items||[]).length>0;
      if(k==='community')return hasCommunity(state);
      return true;
    };
    const on=k=>mods[k]!==false&&(editing||has(k));
    const link=(href,label,mode='home')=>'<a href="#'+href+'" data-target-mode="'+mode+'" data-page-link="'+href+'">'+esc(label)+'</a>';
    const brand=mount('footer-brand','.footer-brand');if(brand)brand.innerHTML='<h2>'+esc(state.brandName||state.eventName||'OnlyEvent')+'</h2><p>'+esc(state.date||'')+' · '+esc(state.edition||state.location||'')+'</p>';
    const participate=mount('footer-participate','.footer-participate');if(participate){
      const links=[
        ...(on('booths')?[link('booths','摊位','page')]:[]),
        ...(on('activities')?[link('activities','活动','page')]:[]),
        ...(on('guests')?[link('guests','嘉宾','page')]:[]),
        ...(state.customPages||[]).map(page=>link('custom-'+page.id,page.title||'专题页面','page'))
      ];
      participate.innerHTML='<b>参与</b><nav>'+links.join('')+'</nav>';
      participate.hidden=!links.length;
    }
    const visit=mount('footer-visit','.footer-visit');if(visit){
      const links=[link('tickets','票务'),link('map-home','场地图'),...(on('guide')?[link('guide',guideLabel(),'page')]:[])];
      visit.innerHTML='<b>观展</b><nav>'+links.join('')+'</nav>';
    }
    const social=mount('footer-social','.footer-social');if(social){
      const links=on('community')?communityLinks(state).map(x=>{const href=externalHref(x.url);return href?'<a href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(x.label||'社群')+' ↗</a>':'<span>'+esc(x.label||'社群')+'</span>'}):[];
      social.innerHTML='<b>社群</b><nav>'+links.join('')+'</nav>';
      social.hidden=!links.length;
    }
  }
  function renderProductSpotlight(){
    if(!interactive)return;
    const state=getState();
    const heroCarousel=mount('hero-carousel');
    if(heroCarousel)mountHeroCarousel(heroCarousel,state,{autoplay:getMode()!=='edit',esc});
    const key=String(state.projectId||state.eventName||'event');
    const streetCard=mount('street-card');
    if(streetCard)mountStreetCard(streetCard,state,{esc,storageKey:'oe-street:'+key});
    const productTiles=mount('product-tiles');
    if(productTiles)mountProductTiles(productTiles,spotlightItems(state),{esc,count:6,storageKey:'oe-tiles:'+key});
    if(productTiles&&getMode()==='edit'&&productTiles.dataset.oeProductEditBound!=='1'){
      productTiles.dataset.oeProductEditBound='1';
      productTiles.addEventListener('click',e=>{
        if(getMode()!=='edit')return;
        const card=e.target.closest?.('[data-product-edit-booth]');if(!card)return;
        e.preventDefault();e.stopPropagation();
        send?.({type:'OE_SELECT_PRODUCT',boothIndex:Number(card.dataset.productEditBooth),productIndex:Number(card.dataset.productEditIndex),focusImage:false});
      });
    }
    const streetBanners=mount('street-banners');
    if(streetBanners)mountStreetBanners(streetBanners,state,{esc});
    const streetLegend=mount('street-legend');
    if(streetLegend)mountStreetLegend(streetLegend,state,{esc});
    // 换一换：街道卡与制品格一起重新随机
    const again=document.querySelector('[data-spotlight-shuffle]');
    if(again&&again.dataset.oeShuffleBound!=='1'){
      again.dataset.oeShuffleBound='1';
      again.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();renderProductSpotlight();});
    }
    const box=mount('product-spotlight');if(!box)return;
    if(state.presentationProfile?.productSpotlight===false){box.innerHTML='';return}
    mountProductSpotlight(box,spotlightItems(state),{autoplay:getMode()!=='edit',storageKey:'oe-spotlight:'+key});
    if(box.dataset.oeSpotlightEdit==='1')return;
    box.dataset.oeSpotlightEdit='1';
    // In the editor a spotlight product opens that product, like booth-directory product cards.
    box.addEventListener('click',e=>{
      const card=e.target.closest?.('[data-product-edit-booth]');
      if(getMode()!=='edit'||!card||e.target.closest?.('[data-spotlight-step]'))return;
      e.preventDefault();e.stopPropagation();
      send?.({type:'OE_SELECT_PRODUCT',boothIndex:Number(card.dataset.productEditBooth),productIndex:Number(card.dataset.productEditIndex),focusImage:false});
    },true);
  }
  function renderCatalogueBook(){
    if(!interactive)return;
    const state=getState(),box=mount('catalogue-book');if(!box)return;
    if(state.presentationProfile?.catalogueBook===false){box.innerHTML='';return}
    mountCatalogueBook(box,{...catalogueBookData(state),editable:getMode()==='edit'},{storageKey:'oe-catalogue:'+String(state.projectId||state.eventName||'event')});
    if(box.dataset.oeCatalogueEdit==='1')return;
    box.dataset.oeCatalogueEdit='1';
    // In the editor, circle cuts and works open their booth / product, like the booth directory.
    box.addEventListener('click',e=>{
      if(getMode()!=='edit')return;
      if(e.target.closest?.('[data-catalogue-product-detail]'))return;
      const circle=e.target.closest?.('[data-catalogue-booth]'),work=e.target.closest?.('[data-catalogue-product]');
      if(!circle&&!work)return;
      e.preventDefault();e.stopPropagation();
      if(work){const [boothIndex,productIndex]=work.dataset.catalogueProduct.split(':').map(Number);send?.({type:'OE_SELECT_PRODUCT',boothIndex,productIndex,focusImage:false})}
      else send?.({type:'OE_SELECT_ITEM',collection:'booths',index:Number(circle.dataset.catalogueBooth)});
    },true);
  }
  // Compact copies of the guest list and the running order for a template's home page. They carry
  // data-oe-item so a click in the editor selects the real entry; the full pages stay the place for detail.
  function renderHomeMirrors(){
    const state=getState(),edit=getMode()==='edit',on=k=>(state.modules||{})[k]!==false;
    const lineup=$('[data-oe-mirror="lineup"]');
    if(lineup){
      const guests=state.guests||[],section=lineup.closest('section');
      lineup.innerHTML=guests.slice(0,12).map((g,i)=>{
        const img=g.image?'<img src="'+esc(g.image)+'" alt="'+esc(g.name||'')+'">':'<span class="lineup-initial">'+esc(String(g.name||'?').trim().charAt(0))+'</span>';
        return '<a class="lineup-card guest-type-'+esc(g.guestType||'person')+'" href="#guests" data-target-mode="page" data-page-link="guests" data-oe-item="guests" data-oe-index="'+i+'"><span class="lineup-img">'+img+'</span><b>'+esc(g.name||'')+'</b><small>'+esc(g.role||'')+'</small></a>';
      }).join('')||(edit?'<p class="mirror-empty">还没有嘉宾，在左侧「嘉宾」里添加。</p>':'');
      if(section)section.hidden=!on('guests')||(!guests.length&&!edit);
    }
    const timeline=$('[data-oe-mirror="timetable"]');
    if(timeline){
      const items=(state.schedule||[]).map((x,i)=>({x,i,day:scheduleDayLabel(x,i)})),section=timeline.closest('section');
      const days=[];items.forEach(it=>{if(!days.includes(it.day))days.push(it.day)});
      timeline.innerHTML=days.map(d=>{
        const rows=items.filter(it=>it.day===d).sort((a,b)=>String(a.x.time||'').localeCompare(String(b.x.time||'')));
        return '<div class="timeline-day"><h3>'+esc(d)+'</h3>'+rows.map(({x,i})=>'<a class="timeline-row" href="#activities" data-target-mode="page" data-page-link="activities" data-activity-index="'+i+'" data-oe-item="schedule" data-oe-index="'+i+'"><time>'+esc(x.time||'')+(x.endTime?'<small>'+esc(x.endTime)+'</small>':'')+'</time><span class="timeline-stage">'+esc(x.stage||'')+'</span><b>'+esc(x.title||'')+'</b></a>').join('')+'</div>';
      }).join('')||(edit?'<p class="mirror-empty">还没有节目，在左侧「活动」里添加。</p>':'');
      if(section)section.hidden=!on('activities')||(!items.length&&!edit);
    }
  }
  let lastCollectionsSignature='';
  function renderCollections(){
    const signature=JSON.stringify([getMode(),getState()]);
    if(signature===lastCollectionsSignature)return;
    lastCollectionsSignature=signature;
    renderProductSpotlight();renderCatalogueBook();renderRibbon();renderTickets();renderSchedule();renderGuide();renderMap();renderBooths();renderGuests();renderHomeMirrors();renderUpdates();renderCommunity();renderSponsors();renderCustomPages();renderOptionalPages();renderFooter();
    enhanceImages();
  }
  const escStreet=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function applyStreetFilter(name){
    const picked=String(name||'');
    const bar=mount('street-filter');
    if(bar){bar.dataset.street=picked;bar.querySelectorAll('[data-street-pick]').forEach(b=>b.classList.toggle('active',(b.dataset.streetPick||'')===picked));}
    const box=mount('booths','#booths .booth-directory-rich');
    if(box){
      box.dataset.directoryStreetFilter=picked;box.dataset.directoryPage='1';
      if(interactive)getDirectoryController(box)?.refresh();
      else{if(bar)bar.dataset.street=picked;}
    }
  }
  function bindStreetFilter(){
    const state=getState(),bar=mount('street-filter');
    if(!bar)return;
    const groups=streetGroups(state),picked=String(bar.dataset.street||'');
    bar.innerHTML='<button type="button" class="cm-street-pick'+(picked?'':' active')+'" data-street-pick="">全部<b>'+(state.booths||[]).length+'</b></button>'+
      groups.map(g=>'<button type="button" class="cm-street-pick'+(picked===g.name?' active':'')+'" data-street-pick="'+escStreet(g.name)+'">'+escStreet(g.name)+'<b>'+g.count+'</b></button>').join('');
    const boothById=new Map((state.booths||[]).map(b=>[String(b.id),b]));
    qa('[data-directory-card][data-kind="booth"]').forEach(card=>{
      if(card.querySelector('.cm-booth-street'))return;
      const booth=boothById.get(String(card.dataset.boothId));
      const street=booth?boothStreetName(booth):String(card.dataset.street||'');
      if(!street)return;
      const tag=document.createElement('span');tag.className='cm-booth-street';tag.textContent=street;
      const no=card.querySelector('[data-oe-field$=".no"]');
      if(no&&no.parentElement){no.parentElement.insertBefore(tag,no);}
      else{(card.querySelector('.booth-card-head')||card).prepend(tag);}
    });
    if(interactive&&window.__oeStreetBound!=='1'){
      window.__oeStreetBound='1';
      document.addEventListener('click',e=>{
        const pick=e.target.closest?.('[data-street-pick]');
        if(pick){e.preventDefault();applyStreetFilter(pick.dataset.streetPick||'');return}
        const jump=e.target.closest?.('[data-street-jump]');
        if(jump){e.preventDefault();goBooths(jump.dataset.streetJump||'');return}
        const tile=e.target.closest?.('[data-spotlight-booth]');
        if(tile&&!e.target.closest?.('[data-spotlight-step]')){e.preventDefault();goBooths('',tile.dataset.spotlightBooth||'',tile.dataset.spotlightProduct||'',tile.dataset.spotlightProductName||'');}
      });
    }
  }
  function goBooths(street,boothId,productId,productName){
    applyStreetFilter(street||'');
    const link=/** @type {HTMLAnchorElement} */ (document.querySelector('a[data-page-link="booths"]'));
    if(link)link.click(); else if(window.__oeRouter)window.__oeRouter.showPage('booths');
    const focus=()=>{
      if(productId){
        const tab=/** @type {HTMLButtonElement} */ (document.querySelector('[data-directory-view-btn="products"]'));
        if(tab&&tab.getAttribute('aria-selected')!=='true')tab.click();
        const find=()=>document.querySelector('[data-directory-card][data-kind="product"][data-product-id="'+String(productId).replace(/"/g,'')+'"]');
        let card=find();
        const directoryBox=mount('booths','#booths .booth-directory-rich');
        if(!card&&directoryBox&&getDirectoryController(directoryBox)?.reveal({view:'products',id:productId}))return;
        if(!card&&productName){
          const input=/** @type {HTMLInputElement} */ (document.querySelector('[data-directory-search]'));
          if(input){input.value=productName;input.dispatchEvent(new Event('input',{bubbles:true}))}
          card=find();
        }
        if(card){card.scrollIntoView({block:'center',behavior:'auto'});return}
      }
      if(boothId&&!street){
        const directoryBox=mount('booths','#booths .booth-directory-rich');
        if(directoryBox&&getDirectoryController(directoryBox)?.reveal({view:'booths',id:boothId}))return;
      }
      try{window.scrollTo(0,0)}catch{}
    };
    requestAnimationFrame(focus);setTimeout(focus,220);
  }
  function syncCatalogueEditing(){
    const box=mount('catalogue-book');
    if(box)box.classList.toggle('is-editing',getMode()==='edit');
  }
  return {openGiftLightbox,renderRibbon,renderTickets,renderHighlights,renderSchedule,renderGuide,renderMap,renderBooths,renderGuests,renderHomeMirrors,renderUpdates,renderCommunity,renderSponsors,renderCustomPages,renderOptionalPages,renderFooter,renderCollections,renderProductSpotlight,renderCatalogueBook,enhanceImages,syncCatalogueEditing};
}

function guideLabel(){return document.documentElement.dataset.oeGuideLabel||'观展指南'}
