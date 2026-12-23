import {head, pageHead} from '../shared/navigation.js';
import {loader} from './entry.js';
/* 03 creator-market body helpers and markup. */


const tileSkeleton='<a class="cm-tile" aria-hidden="true"><span class="cm-tile-art"></span><b>占位</b></a>';
const streetSkeleton='<a class="cm-street-card" aria-hidden="true"><span class="cm-street-name">占位</span></a><a class="cm-street-card secondary" aria-hidden="true"><span class="cm-street-name">占位</span></a>';
export const previewBody=`<div class="cm-site">${loader}

<main id="top" aria-label="创作者集市">
<section class="hero"><div class="wrap"><div class="hero-art"><div class="kv" data-oe-mount="hero-carousel"><strong class="cm-kv-fallback" data-oe-field="eventName">BILIBILI ONLY</strong></div></div></div></section>
<section class="cm-headline oe-home-only"><div class="wrap"><div class="cm-title"><span class="hero-kicker">同人创作展</span><h1 data-oe-field="eventName">BILIBILI ONLY</h1><p data-oe-field="tagline"></p></div><div class="meta"><span class="pill cm-status" data-oe-status="event">活动状态</span><span class="pill" data-oe-field="date"></span><span class="pill" data-oe-field="location"></span><a class="pill venue-nav" href="#map-home" data-oe-field="edition"></a></div></div></section>

<div class="cm-cols oe-home-only"><div class="cm-feed">
<section class="cm-spotlight oe-home-only" id="spotlight" aria-label="随机推荐制品"><div class="wrap"><div class="cm-feed-head"><h2>推荐制品</h2><a class="cm-feed-link" href="#booths" data-target-mode="page" data-page-link="booths">社团作品 →</a><button type="button" class="cm-shuffle" data-spotlight-shuffle>换一换 ↻</button></div><div class="cm-market-grid"><div class="cm-market-left" data-oe-mount="street-card">${streetSkeleton}</div><div class="cm-market-right" data-oe-mount="product-tiles">${tileSkeleton.repeat(6)}</div></div></div></section>
<section class="section oe-home-only" id="map-home"><div class="wrap">${head('VENUE MAP','场地图')}<div class="cm-map-wrap"><div class="map-static-shell"><div class="map-static" id="venueMap" data-oe-image="venueMap.image"></div></div><div class="cm-streets" data-oe-mount="street-legend"></div></div></div></section>
<section class="section oe-home-only" id="traffic"><div class="wrap">${head('ACCESS','交通到达')}<div class="cm-transit"><div class="cm-transit-map" id="transitMap" data-oe-image="venueMap.transitImage"></div><div class="cm-transit-text" data-oe-mount="guide-traffic"></div></div></div></section><section class="section oe-home-only" id="rules"><div class="wrap">${head('RULES','入场与规则')}<div class="cm-rules" data-oe-mount="guide-rules"></div></div></section>

</div><aside class="cm-rail" aria-label="公告与票务">
<section class="updates-strip oe-home-only" id="updates"><div class="wrap">${head('NEWS','最新公告')}<div class="updates-list"></div></div></section>
<section class="section" id="tickets"><div class="wrap">${head('ADMISSION','入场票')}<div class="ticket-grid"></div><div class="ticket-actions"></div></div></section>
<section class="section" id="community"><div class="wrap">${head('COMMUNITY','社群')}<div class="community"></div></div></section>

</aside></div>
<section class="section" id="sponsors"><div class="wrap">${head('SPONSORS','合作伙伴')}<div class="sponsors"></div></div></section>
<section class="section oe-page-view" id="booths"><div class="wrap">${pageHead('CIRCLES & WORKS','参展社团与制品')}<div class="cm-street-banners" data-oe-mount="street-banners" aria-label="街道宣传图"></div><div class="cm-street-filter" data-oe-mount="street-filter" aria-label="按街道筛选"></div><div class="booth-directory-rich" id="booth-directory"></div></div></section>

<section class="section oe-page-view" id="guide"><div class="wrap">${pageHead('GUIDE','创作展指南')}<div class="cm-rules guide-detail-grid" data-oe-mount="guide-detail"></div></div></section>
</main>

</div>`;
