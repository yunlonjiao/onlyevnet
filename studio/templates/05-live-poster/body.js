import {moreLink} from '../shared/navigation.js';
import {loader} from './entry.js';
import {activitySection,coreSection,ownMapSection,ownCommunitySection,ownSponsorsSection} from '../shared-sections.js';
import {visualBody as localBody} from './styles/visual-body.js';
/* 05 live-poster body helpers and markup. */

const more = (href,page,text) => moreLink('ls',page,text,href);
const timetableMarkup=activitySection(localBody,{
  ey:'TIME TABLE', title:'节目表', timeline:'节目表', programs:'企划详情',
  schedule:'RUNNING ORDER', dayTitle:'当天节目', programTitle:'特别企划'
});
const timetableSection=timetableMarkup
  .replace(/<div class="activity-view-tabs">[\s\S]*?<\/div>/,'')
  .replace(/<div class="activity-page-block" data-activity-panel="programs"[\s\S]*?<\/div><\/div>(?=<\/div><\/section>)/,'');

/* Love Live! live special sites: centred logo header, title bar, portrait KV with info table, tab pills, day cards */
const newsSection=`<section class="section ls-news" id="updates"><div class="wrap"><div class="ls-news-head"><span class="ls-ey">NEWS</span><h2>最新公告</h2></div><div class="ls-news-list" data-oe-mount="updates"></div></div></section>`;
const ticketsSection=`<section class="section" id="tickets"><div class="wrap"><div class="head"><div><span class="ey">TICKET</span><h2>票务</h2></div></div><div class="ls-ticket-list" data-oe-mount="tickets"></div><div class="ticket-actions" data-oe-mount="ticket-actions"></div></div></section>`;
const guestsSection=`<section class="section" id="home-guests"><div class="wrap"><div class="head"><div><span class="ey">CAST</span><h2>出演阵容</h2></div></div><div class="ls-cast-grid" data-oe-mount="guests"></div></div></section>`;
const programmeSection=`<section class="section" id="participation"><div class="wrap"><div class="head"><div><span class="ey">PROGRAMME</span><h2>现场活动</h2></div></div><div class="ls-programme-list" data-oe-mount="activity-projects"></div></div></section>`;
export const previewBody=`<div class="ls-site">
<main id="top">
<section class="hero"><div class="wrap hero-grid"><div class="hero-art"><div class="kv"></div></div><div class="hero-copy"><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p><div class="meta ls-info"><span class="pill" data-oe-field="date"></span><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div><div class="ls-cta"></div></div></div></section>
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
