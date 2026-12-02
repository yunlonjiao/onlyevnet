/* 02 layout styles. Keep source order when editing. */
export const layoutStyle = `/* v8.40.1 — purpose-built travel editorial art direction.
   Keep Shared Core mount anchors unchanged; presentation does not own data. */
:root{--trip-bg:#eaf1ef;--trip-paper:#fffcf5;--trip-ink:#263e4b;--trip-pink:#e77a72;--trip-blue:#a7dce5;--trip-lime:#e4e9b4;--trip-line:#a5b7b4}
.trip-site{background:var(--trip-bg)}
.trip-header{background:rgba(250,252,246,.92);border-bottom:1px solid #a1b7b4}
.trip-logo{background:#dbe9e8}.trip-logo b{font-family:Arial,"Noto Sans SC",sans-serif;font-size:21px;letter-spacing:-.04em;font-weight:850}
.trip-nav a{font-family:Arial,"Noto Sans SC",sans-serif;letter-spacing:.045em;transition:background .25s,color .25s}
.trip-nav a:hover{background:#dcebec;color:#173b51}
.trip-ticket{background:#f2ddbc}
.trip-hero{grid-template-columns:minmax(0,1.35fr) minmax(360px,.65fr);background:#e5f2f2;min-height:760px}
.trip-hero-visual{overflow:hidden;background:radial-gradient(circle at 22% 14%,#fff9d5 0 8%,transparent 9%),linear-gradient(145deg,#b9dce7 0%,#d9eceb 43%,#f6ebe0 100%);min-height:700px}
.trip-hero-visual:after{content:"TRAVEL DIARY / 02";position:absolute;right:25px;top:22px;font:800 10px/1.3 monospace;letter-spacing:.18em;color:#37596a;writing-mode:vertical-rl}
.trip-hero-visual .kv{inset:5vw 9% 4.5vw 7%;border:10px solid white;border-bottom-width:44px;transform:rotate(-1deg);box-shadow:16px 22px 40px rgba(37,61,65,.19);transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.trip-hero-visual:hover .kv{transform:rotate(0) scale(1.018)}
.trip-hero-copy{background:#f7f4e9;padding:6vw 4vw 5vw 4vw}
.trip-hero-copy h1{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:900;font-size:clamp(62px,8vw,132px);letter-spacing:-.095em;line-height:.82;text-transform:uppercase}
.trip-hero-copy h1 em{font-style:normal;color:#d76970}
.trip-route{color:#49788a;font-size:10px;letter-spacing:.19em}
.trip-hero-copy>p{font-size:14px;line-height:2;color:#3c5862}
.trip-stamp{border-color:#4e99a5;color:#397e8d}
.trip-weather-strip{background:#294854;grid-template-columns:repeat(4,minmax(0,1fr))}
.trip-weather-strip span{min-width:0;overflow-wrap:anywhere}
.trip-weather-strip strong{font:750 clamp(11px,1.1vw,16px)/1.4 "Noto Sans SC",sans-serif}
.trip-weather-strip b{font-size:9px;color:#b4dce0}
.trip-route-ticker{background:#e4e9b4}
.trip-news{background:#fffdfa}
.trip-intro{background:#e7eee8}
.trip-intro-copy h2{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:850;letter-spacing:-.055em}
.trip-transition{background:#dcebea}
.trip-transition b{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:800}
.trip-index{background:#294854}.trip-index>header{border-color:#57727b}.trip-index .scrap-index-card{border-color:#57727b!important}
.trip-feature{background:#eaf3f3}
.trip-ticket-cover{background:#d16b72}
.trip-map-copy{background:#f5f4e9}
.trip-page{background:#f7f8f2}
@media(min-width:1100px){.trip-hero-copy h1{max-width:9ch}}
@media(max-width:900px){.trip-hero{grid-template-columns:1fr}.trip-hero-visual{min-height:60vh;padding:0}.trip-hero-visual .kv{inset:6% 8% 8%;border-width:8px;border-bottom-width:38px}.trip-hero-copy{padding:55px 6vw 74px}.trip-weather-strip{grid-template-columns:1fr 1fr}}
@media(max-width:560px){.trip-hero{min-height:0}.trip-hero-visual{min-height:50vh}.trip-hero-copy h1{font-size:clamp(52px,17vw,88px)}.trip-hero-copy{padding:44px 24px 72px}.trip-weather-strip strong{font-size:12px}.trip-photo-caption{bottom:11%;left:12%}.trip-ticket-cover b{font-size:58px}}
@media(prefers-reduced-motion:reduce){.trip-route-ticker>div{animation:none}.trip-hero-visual .kv{transition:none}.trip-hero-visual:hover .kv{transform:rotate(-1deg)}}

/* v8.40.1 — safe entry usability and responsive travel composition */
.scrap-entry-gate{cursor:pointer;outline-offset:6px}
.scrap-entry-gate:focus-visible{outline:3px solid #286e86}
.trip-hero-copy h1{overflow-wrap:anywhere}
.trip-header [data-oe-field],.trip-weather-strip [data-oe-field]{overflow-wrap:anywhere}
.trip-weather-strip span{align-content:center}
.trip-site :focus-visible{outline:3px solid #3d93a5;outline-offset:3px}
@media(max-width:720px){.trip-header{grid-template-columns:minmax(0,1fr) auto}.trip-logo{min-width:0}.trip-flight-info{display:none}.trip-ticket{padding:0 16px}.trip-hero-copy{min-width:0}.trip-hero-visual{min-width:0}.trip-weather-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.trip-site *, .scrap-entry *{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}

/* Template 02 / independent guest editorial and route-list composition */
.trip-page#guests{background:linear-gradient(180deg,#e9f1ef 0,#f8f4ed 38%,#f8f4ed 100%)}
.trip-page#guests .trip-page-head{border-bottom:1px solid #b5c9c5;padding-bottom:36px}
.trip-page#guests .trip-page-head h2{font-family:Arial,"Noto Sans SC",sans-serif;font-size:clamp(56px,8.6vw,128px);font-weight:900;letter-spacing:-.09em;line-height:.9}
.trip-page#guests .guest-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border-top:1px solid #b5c9c5;border-left:1px solid #b5c9c5}
.trip-page#guests .scrap-guest{min-width:0;grid-template-columns:minmax(120px,.9fr) minmax(0,1fr);gap:clamp(12px,2vw,30px);padding:clamp(18px,2.5vw,40px);border-right:1px solid #b5c9c5;border-bottom:1px solid #b5c9c5;background:#f8f4ed;box-shadow:none!important;transform:none!important;transition:background .28s ease}
.trip-page#guests .scrap-guest:hover{background:#e3f1ef}
.trip-page#guests .scrap-polaroid{transform:rotate(-2deg);transition:transform .3s ease}
.trip-page#guests .scrap-guest:hover .scrap-polaroid{transform:rotate(0deg)}
.trip-page#guests .scrap-guest :is(h3,h4){font-family:Arial,"Noto Sans SC",sans-serif;font-weight:850;letter-spacing:-.04em}
.trip-page#activities{background:#f3f7f4}
.trip-page#activities .trip-page-head h2{font-family:Arial,"Noto Sans SC",sans-serif;font-weight:850;letter-spacing:-.065em}
.trip-page#activities .trip-activity-switch{padding:14px 0;border:0}
.trip-page#activities .activity-view-tabs button{border-radius:0;font-weight:800;letter-spacing:.06em}
@media(max-width:780px){.trip-page#guests .guest-grid{grid-template-columns:1fr}.trip-page#guests .scrap-guest{padding:22px 16px}.trip-page#guests .trip-page-head h2{font-size:clamp(52px,14vw,85px)}}
@media(max-width:430px){.trip-page#guests .scrap-guest{grid-template-columns:120px minmax(0,1fr);gap:14px}.trip-page#guests .scrap-polaroid{max-width:100%}}

/* Honor lifecycle and module visibility over theme-specific display rules. */
.trip-site [hidden],.scrap-entry [hidden]{display:none!important}

/* 8.40.1 / reference correction: 18TRIP-style information board */
.trip-news{display:grid!important;grid-template-columns:minmax(200px,24%) minmax(0,1fr)!important;background:#292f3d!important;color:#f8f9fc!important;border:0!important;min-height:450px}
.trip-news>header{grid-row:1/3;grid-column:1!important;background:#fff14b!important;border:0!important;padding:70px clamp(20px,3vw,66px)!important;color:#242b3a!important;align-self:stretch}
.trip-news>header>span{display:none!important}
.trip-news>header>b{font:900 clamp(52px,5vw,95px)/.9 Arial,"Noto Sans SC",sans-serif!important;letter-spacing:-.09em;margin:0!important}
.trip-news>header>small{display:block!important;margin-top:22px!important;color:#242b3a!important;letter-spacing:.14em}
.trip-news-columns{grid-column:2!important;grid-row:1;display:grid!important;grid-template-columns:clamp(140px,18%,260px) clamp(105px,13%,170px) minmax(0,1fr);padding:33px 4vw!important;background:#292f3d!important;color:#fff14b!important;font-size:11px!important;letter-spacing:.24em!important;border-bottom:1px solid #a9a440}
.trip-news .updates-list{grid-column:2!important;grid-row:2;padding:0!important;display:block!important;background:#292f3d!important;align-self:start;min-width:0}
.trip-news .scrap-update{position:relative;display:grid!important;grid-template-columns:clamp(140px,18%,260px) clamp(105px,13%,170px) minmax(0,1fr) 28px!important;gap:0!important;align-items:center!important;min-height:118px;padding:18px 3.3vw 18px 4vw!important;border:0!important;border-bottom:1px solid #a9a440!important;color:#f6f7fc!important;background:transparent!important;text-decoration:none;transform:none!important;border-radius:0!important;box-shadow:none!important}
.trip-news .scrap-update:hover{background:#363c4c!important}
.trip-news .scrap-update-date{font:500 clamp(24px,3.3vw,50px)/1 "Courier New",monospace!important;letter-spacing:-.08em;color:#fff!important}
.trip-news .scrap-update-type{display:inline-block!important;width:max-content;padding:7px 17px!important;background:#fff14b!important;color:#252c3c!important;font:850 10px/1.2 monospace!important;letter-spacing:.13em;border-radius:0!important}
.trip-news .scrap-update>b{font-size:clamp(12px,1.3vw,19px)!important;font-weight:700!important;line-height:1.65!important;color:#fff!important;min-width:0;overflow-wrap:anywhere}
.trip-news .scrap-update-arrow{display:block!important;text-align:right;font-size:21px!important;color:#fff14b!important}
.trip-news .scrap-update:focus-visible{outline:2px solid #fff14b;outline-offset:-3px}
/* Large typographic link wall; social link records remain editable in the CMS. */
.trip-community{position:relative!important;isolation:isolate;overflow:hidden;background:#fbfaf7!important;color:#292f3d!important;padding:95px 2.5vw 130px!important;min-height:630px}
.trip-social-wallpaper{position:absolute;z-index:-1;top:-22px;left:-5%;width:140%;font:900 clamp(130px,19vw,350px)/1.12 Arial,sans-serif;letter-spacing:-.09em;color:#c8ff5a;word-break:break-all;pointer-events:none;opacity:.96}
.trip-community>header{position:relative;max-width:none!important;margin:0 0 24px!important;display:flex;align-items:center;justify-content:space-between}
.trip-community>header span{color:#292f3d!important;font-size:10px!important}
.trip-community>header h2{margin:0!important;font:900 clamp(32px,4vw,58px)/1 Arial,sans-serif!important;letter-spacing:-.07em}
.trip-community>header h2 i{font-style:normal;color:#82ac32}
.trip-community .community{position:relative;z-index:2;max-width:none!important;display:flex!important;gap:0!important;overflow-x:auto;scroll-snap-type:x mandatory;padding:35px 3vw 45px!important;background:transparent!important;align-items:start}
.trip-community .scrap-social{position:relative;flex:0 0 clamp(220px,22vw,340px);scroll-snap-align:center;display:flex!important;flex-direction:column!important;gap:12px!important;min-width:0;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin-right:-8px;transform:rotate(-5deg);transition:transform .25s ease;min-height:0!important}
.trip-community .scrap-social:nth-child(3n+2){transform:rotate(5deg) translateY(20px)}.trip-community .scrap-social:nth-child(3n){transform:rotate(-2deg) translateY(-12px)}
.trip-community .scrap-social:hover{transform:translateY(-10px) rotate(0deg)!important;z-index:4}
.trip-community .scrap-social-face{position:relative;min-height:245px;aspect-ratio:1.25;background:#ee696b;border:2px solid #292f3d;border-radius:9px;overflow:hidden;display:grid;place-items:center}
.trip-community .scrap-social:nth-child(4n+2) .scrap-social-face{background:#8d61bc}
.trip-community .scrap-social:nth-child(4n+3) .scrap-social-face{background:#6d8fea}
.trip-community .scrap-social:nth-child(4n+4) .scrap-social-face{background:#f0bb62}
.trip-community .scrap-social-face .social-image{display:grid;place-items:center;width:100%!important;height:100%!important;max-height:100%!important;background:transparent!important;border:0!important;box-shadow:none!important;transform:none!important;padding:0!important}
.trip-community .scrap-social-face img{width:100%;height:100%;object-fit:contain;padding:18px}
.trip-community .scrap-social-stamp{position:absolute;right:13px;top:10px;color:white;font-size:27px}
.trip-community .scrap-social-caption{padding:7px 6px;display:grid;gap:6px}
.trip-community .scrap-social-caption>b{font-size:20px!important;letter-spacing:-.04em;color:#292f3d}
.trip-community .scrap-social-caption p{margin:0;font-size:12px;color:#4f5561}
.trip-community .scrap-social-caption .social-action{justify-self:start;margin-top:4px;color:#292f3d;font-weight:800;text-decoration:underline}
.trip-route-ticker{background:#c9fb62!important;color:#233c36!important}
.trip-route-ticker span{font:900 clamp(17px,2.2vw,35px)/1 Arial,sans-serif!important;letter-spacing:-.05em!important;padding:13px 27px!important;border:0!important}
@media(max-width:760px){.trip-news{grid-template-columns:1fr!important}.trip-news>header{grid-column:1!important;grid-row:1;padding:32px 22px!important}.trip-news>header>b{font-size:58px!important}.trip-news-columns{grid-column:1!important;grid-row:2;grid-template-columns:84px 88px minmax(0,1fr);padding:14px 16px!important}.trip-news .updates-list{grid-column:1!important;grid-row:3}.trip-news .scrap-update{grid-template-columns:84px 88px minmax(0,1fr) 20px!important;min-height:96px;padding:12px 12px 12px 16px!important}.trip-news .scrap-update-date{font-size:24px!important}.trip-news .scrap-update-type{padding:5px 6px!important;font-size:9px!important}.trip-news .scrap-update>b{font-size:12px!important}.trip-news .scrap-update-arrow{font-size:15px!important}.trip-community{padding:55px 12px 70px!important;min-height:480px}.trip-social-wallpaper{font-size:160px}.trip-community .scrap-social{flex-basis:230px}.trip-community .scrap-social-face{min-height:190px}}
@media(prefers-reduced-motion:reduce){.trip-community .scrap-social{transition:none!important}}

/* Reference-first hero composition: edge-to-edge KV, overlapping navigation,
   logo and event information. No polaroid, scrapbook or split-hero frame. */
@media(min-width:901px){
.trip-site{position:relative}
.trip-header{position:absolute!important;top:0;left:0;right:0;z-index:90;display:grid!important;grid-template-columns:minmax(190px,18vw) 1fr auto!important;height:auto;min-height:0!important;background:transparent!important;box-shadow:none!important;backdrop-filter:none!important;border:0!important;pointer-events:none}
.trip-header>*{pointer-events:auto}
.trip-logo{grid-column:1;grid-row:1;padding:32px 26px 12px;background:transparent!important;border:0!important;align-content:start;color:#fff;text-shadow:0 1px 12px #1029389e}
.trip-logo small{color:#fff!important;font-size:10px;letter-spacing:.09em}
.trip-logo b{font-size:clamp(30px,3.4vw,58px)!important;line-height:.87;font-weight:950!important;letter-spacing:-.075em}
.trip-flight-info{grid-column:2;grid-row:1;display:flex;justify-content:center;align-items:start;padding:30px 12px;color:#fff!important;text-shadow:0 1px 10px #102938a8;font-size:10px!important}
.trip-flight-info i{background:#d7fe6b!important}
.trip-nav{grid-column:1;grid-row:2;display:flex!important;flex-direction:column;align-items:stretch;margin:42px 0 0;padding:0 0 0 26px;max-width:250px}
.trip-nav a{display:block!important;min-width:0!important;padding:13px 10px 13px 0!important;background:transparent!important;border:0!important;text-align:left!important;color:#fff!important;text-shadow:0 2px 9px #102938c9;font:800 clamp(15px,1.45vw,23px)/1.05 "Courier New",monospace!important;letter-spacing:-.055em!important;transition:transform .22s ease!important}
.trip-nav a:hover{background:transparent!important;transform:translateX(10px);color:#dbff79!important}
.trip-nav small{display:none!important}
.trip-ticket{grid-column:3;grid-row:1;align-self:start;margin:30px 34px 0 0;padding:11px 14px!important;border:1px solid #fff!important;background:rgba(17,45,58,.32)!important;color:#fff;font-size:11px!important;backdrop-filter:blur(8px)}
.trip-hero{position:relative!important;display:block!important;min-height:100svh!important;overflow:hidden;border:0!important;background:#b5d9de!important}
.trip-hero-visual{position:absolute!important;inset:0!important;min-height:0!important;padding:0!important;overflow:hidden;background:linear-gradient(135deg,#b7dbe7,#d8f3e3)!important}
.trip-hero-visual:before,.trip-hero-visual:after{display:none!important}
.trip-hero-visual .kv{position:absolute!important;inset:0!important;width:100%;height:100%;border:0!important;border-radius:0!important;box-shadow:none!important;transform:none!important;background-position:var(--oe-hero-focal-desktop,center)!important;background-size:cover!important;transition:transform .8s ease!important}
.trip-hero-visual:hover .kv{transform:scale(1.012)!important}
.trip-photo-caption{position:absolute;left:auto!important;right:28px;bottom:29px;z-index:2;color:#fff;text-shadow:0 2px 12px #173a54b8}
.trip-hero-copy{position:absolute!important;z-index:3;left:clamp(290px,26vw,500px);bottom:70px;width:min(670px,55vw);max-width:calc(100% - 320px);padding:0!important;background:transparent!important;color:white!important;justify-content:end;pointer-events:none;text-shadow:0 2px 19px #173a54bb}
.trip-hero-copy .event-status-badge{pointer-events:auto;text-shadow:none}
.trip-route{color:#edffba!important;font-size:11px!important;margin-bottom:13px!important}
.trip-hero-copy h1{font-family:Arial,"Noto Sans SC",sans-serif!important;font-size:clamp(44px,6.6vw,110px)!important;line-height:.85!important;color:#fff!important;letter-spacing:-.075em!important}
.trip-hero-copy h1 em{color:#d2ff73!important}
.trip-hero-copy>p{max-width:440px!important;color:#fff!important;font-size:clamp(12px,1vw,16px)!important;line-height:1.6!important;margin:19px 0!important}
.trip-hero-meta{display:flex!important;flex-wrap:wrap;gap:10px 20px;border-top:1px solid #ffffff90!important;color:#fff!important;font-size:12px!important;line-height:1.4!important}
.trip-hero-meta a{pointer-events:auto;color:white!important}
.trip-weather-strip{position:absolute!important;left:0;right:0;bottom:0;z-index:5;grid-column:auto!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;background:rgba(19,49,62,.78)!important;backdrop-filter:blur(10px);border-top:1px solid #ffffff5e}
.trip-weather-strip span{padding:10px 25px!important}
.trip-weather-strip strong{font-size:clamp(11px,1vw,15px)!important;color:white!important}
}
@media(max-width:900px){
.trip-header{position:absolute!important;inset:0 0 auto;z-index:90;display:flex!important;align-items:start;justify-content:space-between;background:transparent!important;border:0!important;backdrop-filter:none!important;pointer-events:none}
.trip-header>*{pointer-events:auto}
.trip-logo{background:transparent!important;color:white!important;border:0!important;padding:18px!important;text-shadow:0 2px 8px #173a54a8}
.trip-logo small{color:#fff!important}
.trip-logo b{font-size:clamp(23px,5vw,40px)!important}
.trip-ticket{margin:18px 18px 0 0;border:1px solid white!important;background:#183a50bb!important;color:white!important;padding:12px!important}
.trip-header .trip-nav,.trip-flight-info{display:none!important}
.trip-hero{position:relative;display:block!important;min-height:100svh!important;background:#aecfd5!important;overflow:hidden}
.trip-hero-visual{position:absolute!important;inset:0!important;min-height:0!important}
.trip-hero-visual .kv{inset:0!important;width:100%;height:100%;border:0!important;border-radius:0!important;transform:none!important;box-shadow:none!important;background-position:var(--oe-hero-focal-mobile,center)!important;background-size:cover!important}
.trip-photo-caption{display:none}
.trip-hero-copy{position:absolute!important;z-index:4;left:0;right:0;bottom:110px;padding:18px 20px!important;background:linear-gradient(0deg,#122d3dbb,transparent)!important;color:white!important;min-height:220px;justify-content:flex-end!important;text-shadow:0 2px 12px #182a3b91}
.trip-hero-copy h1{color:white!important;font-size:clamp(44px,12vw,88px)!important;line-height:.9!important}
.trip-hero-copy h1 em{color:#d2ff73!important}
.trip-hero-copy>p{color:white!important;margin:12px 0!important}
.trip-route{color:#deffac!important;margin-bottom:9px!important}
.trip-hero-meta{display:flex!important;flex-wrap:wrap;gap:8px 14px;border-color:#ffffffa8!important}
.trip-hero-meta a{color:white!important}
.trip-weather-strip{position:absolute!important;z-index:5;bottom:0;left:0;right:0;background:#254956e8!important;grid-template-columns:repeat(2,minmax(0,1fr))!important}
.trip-weather-strip span{padding:8px 14px!important}
}

/* Default event-poster adaptation: retain the reference navigation and typography,
   but display a common 3:4 organizer artwork without cropping. Widescreen is opt-in. */
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero{background:#cfdfdd!important}
@media(min-width:901px){
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual{background:linear-gradient(120deg,#d6e6e0 0%,#bad9dd 48%,#dae8e2 100%)!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{inset:5.5% 40% 10% 25%!important;width:auto;height:auto;max-height:85%;border:0!important;box-shadow:15px 22px 50px #20373e38!important;background-size:contain!important;background-repeat:no-repeat!important;background-color:#eff4ee;transform:none!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual:hover .kv{transform:none!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy{left:62%!important;right:3%!important;bottom:18%!important;width:35%!important;max-width:35%!important;text-shadow:none!important;color:#264552!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy h1{font-size:clamp(44px,4.4vw,78px)!important;color:#254753!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy>p,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-meta,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-meta a{color:#294653!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy .trip-route{color:#247181!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-logo,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-nav a,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-flight-info{color:#294653!important;text-shadow:none!important}
}
@media(max-width:900px){
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero{min-height:900px!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual{background:#d7e7e4!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-visual .kv{inset:85px 12% 255px!important;width:auto;height:auto;max-height:620px;background-size:contain!important;background-repeat:no-repeat!important;background-color:#f4f4ef;box-shadow:0 10px 30px #17384428!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy{bottom:100px!important;min-height:0!important;padding:23px!important;background:#d7e7e4!important;color:#284a54!important;text-shadow:none!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy h1{font-size:clamp(35px,9vw,65px)!important;color:#284a54!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-copy>p,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-meta,body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-hero-meta a{color:#284a54!important}
body[data-oe-template="02-scrapbook"]:not([data-oe-hero-mode="wide"]) .trip-logo{color:#284a54!important;text-shadow:none!important}
}

`;
