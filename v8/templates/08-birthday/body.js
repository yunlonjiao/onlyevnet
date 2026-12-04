import {coreRibbon,coreSection,head,ownMapSection,ownCommunitySection,ownSponsorsSection} from '../shared-sections.js';
import {visualBody as localBody} from './styles/visual-body.js';
/* 08 body helpers and markup. */
const more=(page,text)=>'<div class="bd-more-row"><a class="bd-more" href="#'+page+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
const stepsSection=coreSection(localBody,'activities',{ey:'SCHEDULE',title:'当天安排'})
  .replace('>日程<','>当天安排<').replace('<b>当天日程</b>','<b>当天安排</b>').replace('<span>SCHEDULE</span>','<span>TODAY</span>')
  .replace('>活动详情<','>应援内容<').replace('<b>活动详情</b>','<b>每一项怎么参加</b>');

/* hero composition: what the first screen is built from differs from every other template */
export const previewBody=`<div class="bd-site bd-clean08 bd-final08">
<header class="nav"><div class="wrap"><a class="brand" href="#top" data-oe-field="eventName"><span class="bd-cake" aria-hidden="true">🎂</span>BILIBILI ONLY</a><nav class="links" data-oe-mount="nav-links"><a href="#top" data-page-link="home">首页</a><a href="#activities" data-target-mode="page" data-page-link="activities">当天安排</a><a href="#guests" data-target-mode="page" data-page-link="guests">协力的人</a><a href="#guide" data-target-mode="page" data-page-link="guide">须知</a></nav></div></header>
<main id="top">
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy bd-title"><span class="hero-kicker">HAPPY BIRTHDAY</span><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p></div><div class="hero-art"><div class="kv"><strong class="bd-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div><div class="hero-copy bd-detail"><div class="meta"><span class="pill" data-oe-field="date"></span><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div></div></div></section>
<div class="bd-board">
${coreSection(localBody,'updates').replace('class="updates-strip"','class="updates-strip section oe-home-only"').replace('<div class="wrap">','<div class="wrap">'+head('NEWS','最新消息'))}
${coreSection(localBody,'participation',{ey:'SUPPORT',title:'应援内容'})}
${coreSection(localBody,'tickets',{ey:'GIFTS',title:'赠品与领取'})}
<section class="section oe-home-only" id="timetable"><div class="wrap">${head('SCHEDULE','当天安排')}<div class="timeline" data-oe-mirror="timetable"></div>${more('activities','查看完整安排')}</div></section>
<section class="section oe-home-only" id="lineup"><div class="wrap">${head('THANKS','协力的人')}<div class="lineup-strip" data-oe-mirror="lineup"></div>${more('guests','全部介绍')}</div></section>
${ownMapSection('bd',{ey:'PLACE',title:'场地',routeTitle:'去哪里'})}
${stepsSection}
${coreSection(localBody,'guests',{ey:'MEMBERS',title:'协力的人'})}
${coreSection(localBody,'guide',{ey:'NOTICE',title:'入场须知'}).replace('class="section oe-page-view" id="guide"','class="section oe-page-view bd-guide-stack" id="guide"')}
${ownCommunitySection('bd',{ey:'CONTACT',title:'联系与交流'})}
${ownSponsorsSection('bd',{ey:'PARTNERS',title:'赞助支持'})}
</div></main>
<nav class="mobile-dock"><a href="#top" data-page-link="home">首页</a><a href="#activities" data-target-mode="page" data-page-link="activities">安排</a><a href="#guests" data-target-mode="page" data-page-link="guests">协力</a><a href="#guide" data-target-mode="page" data-page-link="guide">须知</a></nav>
<a class="bd-top" href="#top">PAGE TOP</a>

</div>`;
