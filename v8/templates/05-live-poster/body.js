import {coreSection,ownMapSection,ownCommunitySection,ownSponsorsSection} from '../shared-sections.js';
import {visualBody as localBody} from './styles/visual-body.js';
/* 05 live-poster body helpers and markup. */
const loader=`<div class="loader ls-entry" id="loader"><div class="gate ls-gate" role="button" tabindex="0" aria-label="点击进入活动网站"><span class="ls-entry-kicker">LIVE</span><b class="entry-ticket-title">BILIBILI ONLY</b><span class="entry-ticket-subtitle"></span><div class="ls-entry-meta"><span class="entry-ticket-date-wrap"><b class="entry-ticket-date"></b></span><span class="entry-ticket-time-wrap"><b class="entry-ticket-time"></b></span><span class="entry-ticket-location-wrap"><b class="entry-ticket-location"></b></span></div><span class="ls-entry-hint">TAP TO ENTER</span><div class="entry-photo" aria-label="活动KV"></div><span class="entry-ticket-label" hidden></span><span class="stub-barcode" hidden></span><span class="stub-code" hidden><span class="entry-serial"></span></span></div><button class="skip" id="skip">跳过 →</button></div>`;

const more=(href,page,text)=>'<div class="ls-more-row"><a class="ls-more" href="'+href+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
const timetableSection=coreSection(localBody,'activities',{ey:'TIME TABLE',title:'节目表'})
  .replace('>日程<','>节目表<').replace('<b>当天日程</b>','<b>当天节目</b>').replace('<span>SCHEDULE</span>','<span>RUNNING ORDER</span>')
  .replace('>活动详情<','>企划详情<').replace('<b>活动详情</b>','<b>特别企划</b>');

/* Love Live! live special sites: centred logo header, title bar, portrait KV with info table, tab pills, day cards */
const newsSection=`<section class="section ls-news" id="updates"><div class="wrap"><div class="ls-news-head"><span class="ls-ey">NEWS</span><h2>最新公告</h2></div><div class="ls-news-list" data-oe-mount="updates"></div></div></section>`;
const ticketsSection=`<section class="section" id="tickets"><div class="wrap"><div class="head"><div><span class="ey">TICKET</span><h2>票务</h2></div></div><div class="ls-ticket-list" data-oe-mount="tickets"></div><div class="ticket-actions" data-oe-mount="ticket-actions"></div></div></section>`;
const guestsSection=`<section class="section" id="home-guests"><div class="wrap"><div class="head"><div><span class="ey">CAST</span><h2>出演阵容</h2></div></div><div class="ls-cast-grid" data-oe-mount="guests"></div></div></section>`;
const programmeSection=`<section class="section" id="participation"><div class="wrap"><div class="head"><div><span class="ey">PROGRAMME</span><h2>现场活动</h2></div></div><div class="ls-programme-list" data-oe-mount="activity-projects"></div></div></section>`;
export const previewBody=`<div class="ls-site">
<main id="top">
<section class="hero"><div class="wrap hero-grid"><div class="hero-art"><div class="kv"><strong class="ls-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div><div class="hero-copy"><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p><div class="meta ls-info"><span class="pill" data-oe-field="date"></span><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div><div class="ls-cta"></div></div></div></section>
${newsSection}
${ticketsSection}
${ownMapSection('ls',{ey:'ACCESS',title:'场地图'})}
${guestsSection}
${programmeSection}
${timetableSection}
${coreSection(localBody,'guide',{ey:'RULES',title:'观演秩序'}).replace('class="section oe-page-view" id="guide"','class="section" id="home-guide"').replace('<div class="guide-grid guide-detail-grid"></div>','<div class="guide-grid guide-detail-grid" data-oe-mount="guide-detail"></div>')}
${ownCommunitySection('ls',{ey:'COMMUNITY',title:'社群'})}
${ownSponsorsSection('ls',{ey:'SUPPORT',title:'合作支持'})}
</main>
<footer class="footer" hidden aria-hidden="true"></footer>
</div>`;
