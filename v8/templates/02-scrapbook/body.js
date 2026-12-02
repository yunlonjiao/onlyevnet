/* 02 scrapbook static markup. */
export const previewBody = `
<div class="loader scrap-entry" id="loader">
  <div class="gate scrap-entry-gate" role="button" tabindex="0" aria-label="点击播放动画，播放中点击立即进入首页">
    <div class="journey-scene-shell">
      <div class="journey-kicker">NOW LOADING<span class="journey-loading-dots">...</span></div>
      <div class="oe-clover-scene" aria-label="四叶草开屏动画">
        <svg class="oe-clover-svg" viewBox="0 0 460 480" role="img" aria-label="四叶草四片叶子和一根无分枝的茎">
          <g class="oe-clover-lines" stroke="#27312b" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round">
            <g transform="translate(230 211)">
              <path class="oe-clover-leaf oe-leaf-1" d="M0 0 C-24 -8 -50 -34 -36 -58 C-24 -78 -5 -67 0 -47 C5 -67 24 -78 36 -58 C50 -34 24 -8 0 0Z" transform="rotate(-45)"/>
              <path class="oe-clover-leaf oe-leaf-2" d="M0 0 C-24 -8 -50 -34 -36 -58 C-24 -78 -5 -67 0 -47 C5 -67 24 -78 36 -58 C50 -34 24 -8 0 0Z" transform="rotate(45)"/>
              <path class="oe-clover-leaf oe-leaf-3" d="M0 0 C-24 -8 -50 -34 -36 -58 C-24 -78 -5 -67 0 -47 C5 -67 24 -78 36 -58 C50 -34 24 -8 0 0Z" transform="rotate(135)"/>
              <path class="oe-clover-leaf oe-leaf-4" d="M0 0 C-24 -8 -50 -34 -36 -58 C-24 -78 -5 -67 0 -47 C5 -67 24 -78 36 -58 C50 -34 24 -8 0 0Z" transform="rotate(225)"/>
            </g>
            <path class="oe-clover-stem" d="M232 220 C252 274 255 329 224 407"/>
            <circle class="oe-clover-center" cx="230" cy="211" r="4"/>
            <g class="oe-clover-twinkles" stroke-width="2">
              <path d="M87 143v19m-9-9h18M376 188v22m-11-11h22M113 328v16m-8-8h16M344 335v18m-9-9h18"/>
            </g>
          </g>
        </svg>
      </div>
      <div class="oe-clover-progress" aria-hidden="true"><span></span></div>
      <span class="oe-clover-prompt" aria-hidden="true">TAP TO START</span>
    </div>
  </div>
  <button class="skip" id="skip">SKIP ↗</button>
</div>
<div class="trip-site">
  <header class="trip-header">
    <a class="trip-logo" href="#top" data-page-link="home">
      <small>活动导航 / EVENT SITE</small>
      <b data-oe-field="eventName">ONLY EVENT</b>
    </a>
    

    
  </header>

  <nav class="trip-mobile-nav" data-oe-mount="mobile-nav">
    <a href="#top" data-page-link="home"><small>00</small><strong>首页</strong><em>HOME</em></a>
    <a href="#booths" data-target-mode="page" data-page-link="booths"><small>01</small><strong>摊位</strong><em>BOOTH</em></a>
    <a href="#activities" data-target-mode="page" data-page-link="activities"><small>02</small><strong>活动</strong><em>EVENT</em></a>
    <a href="#guide" data-target-mode="page" data-page-link="guide"><small>04</small><strong>指南</strong><em>GUIDE</em></a>
  </nav>

  <main id="top">
    <section class="trip-hero hero oe-home-only" id="home">
      <div class="trip-hero-visual">
        <div class="kv"><span class="trip-kv-placeholder" aria-hidden="true">TRAVEL DIARY<small>A SIDE / GOOD MEMORIES</small></span></div>
        
      </div>
      <div class="trip-hero-copy hero-copy">
        <div class="trip-route">EVENT DIARY · <span data-oe-field="date">2030.01.01</span></div>
        <h1 data-oe-field="eventName">BILIBILI ONLY</h1>
        <p data-oe-field="tagline">一次相遇，一段值得珍藏的旅程。</p>
      </div>
    </section>

    <div class="trip-route-ticker ribbon oe-home-only"><div class="trip-route-ticker-track ribbon-track"></div></div>

    <section class="trip-event-facts oe-home-only" aria-label="活动基本信息">
      <div class="trip-event-fact"><span>EVENT DATE</span><strong data-oe-field="date">活动日期</strong></div>
      <div class="trip-event-fact"><span>DESTINATION</span><strong data-oe-field="location">举办城市</strong></div>
      <div class="trip-event-fact"><span>VENUE</span><a class="venue-nav" href="#map-home" title="查看场馆位置"><strong data-oe-field="edition">活动场馆</strong></a></div>
      <div class="trip-event-fact"><span>EVENT STATUS</span><strong data-oe-status="event">活动未开始</strong></div>
    </section>

    <section class="trip-intro oe-home-only oe-editorial-section" id="event-introduction">
      <aside class="oe-editorial-rail"><span>活动简介</span><small>INTRODUCTION</small></aside>
      <div class="trip-intro-copy">
        <h2>关于本次活动<small>ABOUT THE EVENT</small></h2>
        <p data-oe-field="tagline">一次相遇，一段值得珍藏的旅程。</p>
      </div>
      <div class="trip-collage" aria-hidden="true">
        <div class="trip-card c1"><span>EVENT DAY</span></div>
        <div class="trip-card c2"><span>DESTINATION</span></div>
        <div class="trip-card c3"><span>ONLY EVENT</span></div>
        <div class="trip-ticket-stub">ONLY EVENT<br><b>BOARDING PASS</b><small>A DAY TO REMEMBER</small></div>
        <div class="trip-cassette"><i></i><i></i><b>SPECIAL JOURNEY</b><small>MEMORY TAPE / 001</small></div>
      </div>
    </section>

    <section class="trip-news oe-home-only oe-editorial-section" id="updates">
      <header class="oe-editorial-rail"><span>最新公告</span><b>最新公告</b><small>NEWS / UPDATES</small></header>
      <div class="trip-news-columns"><span>DATE</span><span>TYPE</span><span>REMARKS</span></div>
      <div data-oe-mount="updates" class="updates-list"></div>
    </section>

    <section class="trip-transition oe-home-only" hidden aria-hidden="true">
      <span>ONE EVENT / ONE COMMUNITY</span>
      <b>MEET HERE.<br>MAKE MEMORIES.</b>
      <i>→</i>
    </section>

    <section class="trip-index oe-home-only oe-editorial-section">
      <header class="oe-editorial-rail"><span>快速导航 / DIRECTORY</span><b>你想去哪里？</b></header>
      <div data-oe-mount="quick" class="quick-grid"></div>
    </section>

    <section class="trip-feature oe-home-only oe-editorial-section" id="participation">
      <header class="oe-editorial-rail"><span>活动精选 / PICK UP</span><h2>精彩活动<small>JOURNEY HIGHLIGHTS</small></h2></header>
      <div data-oe-mount="featured-activities" class="featured-activity-grid"></div>
    </section>

    <section class="trip-ticket-section oe-home-only oe-editorial-section" id="tickets">
      <div class="trip-ticket-cover oe-editorial-rail"><small>票务信息 / ADMISSION</small><b>入场票<br><i>TICKETS</i></b></div>
      <div class="trip-ticket-list">
        <div data-oe-mount="tickets" class="ticket-grid"></div>
        <div data-oe-mount="ticket-actions" class="ticket-actions"></div>
      </div>
    </section>

    <section class="trip-map oe-home-only oe-editorial-section" id="map-home">
      <div class="trip-map-copy oe-editorial-rail"><span>场地导览 / DESTINATION</span><h2>场地图<small>VENUE MAP</small></h2><div data-oe-mount="map-links" class="map-link-list"></div></div>
      <div class="trip-map-paper"><div data-oe-mount="map" id="venueMap" class="map-static"></div></div>
    </section>

    <section class="trip-home-guests oe-home-only oe-editorial-section" id="home-guests"><span id="guests" aria-hidden="true"></span>
      <header class="oe-editorial-rail"><span>嘉宾阵容 / GUESTS</span><h2>嘉宾<small>GUEST / CHARACTER</small></h2></header>
      <div class="trip-guest-carousel"><div class="guest-grid" data-oe-mount="guests" tabindex="0" aria-label="嘉宾列表，左右滑动浏览"></div></div>
    </section>
    <section class="trip-page oe-page-view" id="booths">
      <header class="trip-page-head"><span>ROUTE 01 / BOOTH</span><h2>摊位与制品</h2><a class="section-back" href="#top" data-page-link="home">← 返回首页</a></header>
      <div class="booth-directory-rich" data-oe-mount="booths"></div>
    </section>

    <section class="trip-page oe-page-view" id="activities">
      <header class="trip-page-head"><span>ROUTE 02 / EVENT</span><h2>活动与日程</h2><a class="section-back" href="#top" data-page-link="home">← 返回首页</a></header>
      <div class="trip-activity-switch">
        <div class="activity-view-tabs"><button type="button" class="active" data-activity-view="timeline">当天日程</button><button type="button" data-activity-view="programs">活动详情</button></div>
        <div data-oe-mount="activity-days" class="activity-day-tabs"></div>
      </div>
      <div class="activity-page-block" data-activity-panel="timeline"><div data-oe-mount="schedule" class="activity-detail-list"></div></div>
      <div class="activity-page-block" data-activity-panel="programs" hidden><div data-oe-mount="activity-projects" class="activity-project-list participation-list"></div></div>
    </section>



    <section class="trip-page oe-page-view" id="guide">
      <header class="trip-page-head"><span>ROUTE 04 / GUIDE</span><h2>观展指南</h2><a class="section-back" href="#top" data-page-link="home">← 返回首页</a></header>
      <div class="guide-detail-grid" data-oe-mount="guide-detail"></div>
    </section>

    <section class="trip-community" id="community"><div class="trip-social-wallpaper" aria-hidden="true"><div class="trip-wallpaper-top trip-wallpaper-marquee"><b>COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;</b><b aria-hidden="true">COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;</b></div><div class="trip-wallpaper-bottom trip-wallpaper-marquee"><b>COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;</b><b aria-hidden="true">COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;COMMUNITY&nbsp; ✦ &nbsp;</b></div></div><header><span>STAY CONNECTED</span></header><div data-oe-mount="community" class="community"></div></section>
    <section class="trip-sponsors" id="sponsors"><header><span>TRAVEL PARTNERS</span><h2>PARTNERS</h2></header><div data-oe-mount="sponsors" class="sponsors"></div></section>
  </main>

</div>
`;
