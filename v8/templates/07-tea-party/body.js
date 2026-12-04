import {coreRibbon,coreSection,head,ownMapSection,ownCommunitySection,ownSponsorsSection} from '../shared-sections.js';
import {visualBody as localBody} from './styles/visual-body.js';
/* 07 body helpers and markup. */
const more=(page,text)=>'<div class="tp-more-row"><a class="tp-more" href="#'+page+'" data-target-mode="page" data-page-link="'+page+'">'+text+' →</a></div>';
const agendaSection=coreSection(localBody,'activities',{ey:'AGENDA',title:'当天流程'})
  .replace('>日程<','>流程<').replace('<b>当天日程</b>','<b>当天流程</b>').replace('<span>SCHEDULE</span>','<span>PROGRAM</span>')
  .replace('>活动详情<','>活动介绍<').replace('<b>活动详情</b>','<b>每个活动怎么玩</b>');

/* hero composition: what the first screen is built from differs from every other template */
export const previewBody=`<div class="tp-site">
<header class="nav"><div class="wrap"><h1 class="brand"><a href="#top" data-oe-field="eventName">BILIBILI ONLY</a></h1><nav class="links" data-oe-mount="nav-links"><a href="#top" data-page-link="home">首页</a><a href="#activities" data-target-mode="page" data-page-link="activities">当天流程</a><a href="#guests" data-target-mode="page" data-page-link="guests">同席的人</a><a href="#guide" data-target-mode="page" data-page-link="guide">须知</a></nav></div></header>
<main id="top"><div class="tp-menu">
<section class="hero"><div class="wrap hero-grid"><div class="hero-copy tp-title"><span class="hero-kicker">TEA PARTY · 茶会邀请</span></div><div class="hero-art"><div class="kv"><strong class="tp-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div><div class="hero-copy tp-detail"><p data-oe-field="tagline"></p><div class="meta tp-rows"><div class="tp-row"><b>日期</b><span class="pill" data-oe-field="date"></span></div><div class="tp-row"><b>地点</b><span class="pill" data-oe-field="location"></span></div><div class="tp-row"><b>详情</b><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div></div></div></div></section>
${coreSection(localBody,'updates').replace('class="updates-strip"','class="updates-strip oe-home-only"').replace('<div class="wrap">','<div class="wrap">'+head('NOTICE','茶会通知'))}
<div id="today">${coreSection(localBody,'participation',{ey:"TODAY'S MENU",title:'今天玩什么'})}</div>
${coreSection(localBody,'activities',{ey:'AGENDA',title:'当天流程'})}
<section class="section oe-home-only" id="lineup"><div class="wrap">${head("WHO'S THERE",'今天同席的人')}<div class="lineup-strip" data-oe-mirror="lineup"></div>${more('guests','全部介绍')}</div></section>
${coreSection(localBody,'tickets',{ey:'ENTRY',title:'参加方式'})}
${ownMapSection('tp',{ey:'PLACE',title:'场地'})}
${coreSection(localBody,'guests',{ey:'MEMBERS',title:'同席的人'})}
${coreSection(localBody,'guide',{ey:'NOTICE',title:'参加须知'})}
${ownCommunitySection('tp',{ey:'CONTACT',title:'联系与交流'})}
${ownSponsorsSection('tp',{ey:'THANKS',title:'合作支持'})}
</div></main>



</div>`;
