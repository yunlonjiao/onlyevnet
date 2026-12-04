import {coreRibbon,coreSection,head,ownMapSection,ownCommunitySection,ownSponsorsSection} from '../shared-sections.js';
import {visualBody as localBody} from './styles/visual-body.js';
/* 06 body helpers and markup. */
const more=(page,text)=>'<div class="bl-more-row"><a class="bl-more" href="#'+page+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
const setSection=coreSection(localBody,'activities',{ey:'SET TIMES',title:'出场顺序'})
  .replace('>日程<','>出场顺序<').replace('<b>当天日程</b>','<b>当晚出场顺序</b>').replace('<span>SCHEDULE</span>','<span>RUNNING ORDER</span>')
  .replace('>活动详情<','>物贩与交流<').replace('<b>活动详情</b>','<b>物贩与交流</b>');

/* hero composition: what the first screen is built from differs from every other template */
export const previewBody=`<div class="bl-site">
<main id="top"><div class="bl-split"><aside class="bl-bill">
<section class="hero"><div class="wrap hero-grid"><aside class="bl-rail"><span class="bl-rail-label">TODAY'S EVENT</span><b data-oe-field="date"></b><small>LIVE HOUSE</small></aside><div class="hero-copy"><span class="hero-kicker">LIVE HOUSE</span><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p><div class="meta"><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div><div class="bl-cta"></div></div><div class="hero-art"><div class="kv"><strong class="bl-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div></div></section></aside><div class="bl-sheet">
${coreRibbon(localBody)}
${coreSection(localBody,'updates').replace('class="updates-strip"','class="updates-strip section"').replace('<div class="wrap">','<div class="wrap">'+head('NEWS','最新消息'))}
${coreSection(localBody,'tickets',{ey:'TICKET',title:'门票'})}
${ownMapSection('bl',{ey:'ACCESS',title:'场地'})}
${coreSection(localBody,'guests',{ey:'BANDS',title:'出演乐队'}).replace('class="section oe-page-view" id="guests"','class="section" id="home-guests"').replace('id="guests"','id="home-guests"').replace('<div class="guest-grid"></div>','<div class="guest-grid" data-oe-mount="guests"></div>')}
${setSection}
${coreSection(localBody,'participation',{ey:'PROGRAMME',title:'现场企划'})}
${coreSection(localBody,'guide',{ey:'RULES',title:'入场须知'}).replace('class="section oe-page-view" id="guide"','class="section" id="home-guide"').replace('<div class="guide-grid guide-detail-grid"></div>','<div class="guide-grid guide-detail-grid" data-oe-mount="guide-detail"></div>')}
${ownCommunitySection('bl',{ey:'COMMUNITY',title:'社群'})}
${ownSponsorsSection('bl',{ey:'THANKS',title:'合作支持'})}
</div></div></main>
</div>`;
