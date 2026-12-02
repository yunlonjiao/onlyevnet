/* 02 entrance styles. Keep source order when editing. */
export const entranceStyle = `/* v8.40.87 — youthful journey entrance, not a ticket or cassette. */
body[data-oe-template="02-scrapbook"] .trip-site .trip-nav{display:none!important}
body[data-oe-template="02-scrapbook"] .trip-site .trip-header{grid-template-columns:minmax(0,1fr)!important}
.scrap-entry.loader{
 --journey-ink:#293946;--journey-green:#d6ff79;--journey-blue:#b7dfed;
 display:none!important;place-items:stretch!important;
 padding:0!important;background:#e9f5ee!important;
 overflow:hidden!important;color:var(--journey-ink)!important;
}
.scrap-entry .scrap-entry-gate{
 position:relative!important;isolation:isolate!important;display:flex!important;
 flex-direction:column!important;justify-content:space-between!important;
 width:100%!important;max-width:none!important;min-height:100dvh!important;
 height:100dvh!important;margin:0!important;padding:clamp(22px,3.4vw,56px)!important;
 border:0!important;border-radius:0!important;background:transparent!important;
 box-shadow:none!important;transform:none!important;overflow:hidden!important;
 color:var(--journey-ink)!important;box-sizing:border-box!important;
}
.scrap-entry .journey-sky{position:absolute;inset:0;z-index:-1;pointer-events:none;
 background:linear-gradient(145deg,#e7f4f0 0%,#d9eaf6 49%,#e5f5db 100%)}
.scrap-entry .journey-sky:before{content:"";position:absolute;inset:0;opacity:.35;
 background-image:radial-gradient(#fff 1px,transparent 1px);background-size:22px 22px}
.scrap-entry .journey-sun{position:absolute;right:9%;top:6%;width:clamp(140px,23vw,340px);
 aspect-ratio:1;border-radius:50%;background:#eeffab;filter:blur(2px)}
.scrap-entry .journey-cloud{position:absolute;width:clamp(210px,30vw,450px);height:80px;
 border-radius:50%;background:#ffffff80;filter:blur(18px);animation:oe-journey-cloud 9s ease-in-out infinite alternate}
.scrap-entry .journey-cloud.c1{left:4%;top:21%}
.scrap-entry .journey-cloud.c2{right:8%;bottom:17%;animation-delay:-4s}
.scrap-entry .journey-topline,.scrap-entry .journey-bottomline{
 display:flex;justify-content:space-between;align-items:center;gap:16px;
 position:relative;z-index:2;width:100%;font:800 clamp(10px,.85vw,13px)/1.5 Arial,sans-serif;
 letter-spacing:.11em}
.scrap-entry .journey-topline{border-bottom:1px solid #46626c55;padding-bottom:14px}
.scrap-entry .journey-bottomline{border-top:1px solid #46626c55;padding-top:14px}
.scrap-entry .journey-layout{display:grid!important;grid-template-columns:minmax(0,.98fr) minmax(0,1.02fr);
 gap:clamp(15px,4vw,70px);width:min(100%,1380px);flex:1;align-self:center;align-items:center;
 min-height:0;position:relative;z-index:1}
.scrap-entry .journey-copy{display:flex;flex-direction:column;align-items:flex-start;min-width:0;
 gap:clamp(10px,1.5vw,22px)}
.scrap-entry .entry-ticket-label{color:#4a7181!important;font:850 clamp(10px,1vw,15px)/1.4 Arial,sans-serif!important;letter-spacing:.15em!important}
.scrap-entry .entry-ticket-title{font:900 clamp(48px,7.1vw,112px)/1.03 "Microsoft YaHei",Arial,sans-serif!important;
 max-width:100%;letter-spacing:-.06em!important;color:#293946!important;overflow-wrap:anywhere;margin:0!important}
.scrap-entry .entry-ticket-subtitle{font:650 clamp(16px,1.6vw,24px)/1.5 "Microsoft YaHei",sans-serif!important;
 color:#426b70!important;letter-spacing:.04em!important}
.scrap-entry .journey-destination,.scrap-entry .journey-day{display:flex;flex-wrap:wrap;align-items:baseline;
 gap:8px 20px;font:700 clamp(12px,1vw,16px)/1.5 "Microsoft YaHei",sans-serif}
.scrap-entry .journey-destination span,.scrap-entry .journey-day span{opacity:.7;font-size:12px}
.scrap-entry .journey-destination strong,.scrap-entry .journey-day strong{font:800 clamp(16px,1.6vw,23px)/1.4 "Microsoft YaHei",sans-serif}
.scrap-entry .journey-invite{display:inline-flex;align-items:center;gap:24px;
 padding:13px 18px;margin-top:12px;border:1px solid #293946;border-radius:50px;
 font:850 13px/1.3 "Microsoft YaHei",sans-serif;background:var(--journey-green);
 transition:transform .3s ease,background .3s ease}
.scrap-entry .scrap-entry-gate:hover .journey-invite{transform:translateY(-3px);background:#c4f750}
.scrap-entry .journey-scene{position:relative;min-width:0;aspect-ratio:1.34;display:grid;align-items:center}
.scrap-entry .journey-map{position:absolute;inset:0;opacity:.95}
.scrap-entry .journey-map svg{width:100%;height:100%;overflow:visible}
.scrap-entry .journey-map-contour{fill:none;stroke:#8ebbbd;stroke-width:1.5;stroke-dasharray:5 11;opacity:.65}
.scrap-entry .journey-track{fill:none;stroke:#e87a7a;stroke-width:5;stroke-linecap:round;
 stroke-dasharray:650;stroke-dashoffset:650;animation:oe-journey-trail 2s cubic-bezier(.2,.6,.1,1) forwards}
.scrap-entry .journey-station{fill:#fff;stroke:#e87a7a;stroke-width:4}
.scrap-entry .journey-endpoint{fill:var(--journey-green);stroke:#293946}
.scrap-entry .journey-traveler{offset-path:path("M55 265 C100 260 82 145 174 161 S276 272 342 200 S394 74 462 91");
 offset-rotate:auto;animation:oe-journey-move 2s ease-in-out forwards}
.scrap-entry .journey-map-label{position:absolute;font:850 10px/1 Arial,sans-serif;letter-spacing:.13em}
.scrap-entry .journey-map-label.start{bottom:15%;left:1%}
.scrap-entry .journey-map-label.end{right:1%;top:16%}
.scrap-entry .scrap-entry-photo{position:absolute;inset:13% 13% 12% 23%;z-index:2;padding:clamp(8px,1vw,15px)!important;
 border:0!important;background:white;box-shadow:8px 12px 0 #29394622;
 transform:rotate(4deg) scale(.93);opacity:0;animation:oe-journey-photo .85s cubic-bezier(.18,.8,.2,1) 1.25s forwards}
.scrap-entry .entry-photo{min-height:0!important;width:100%;height:calc(100% - 25px);
 background-color:#d2e6e5!important;background-position:center!important;background-size:cover!important;background-repeat:no-repeat!important}
.scrap-entry .journey-photo-caption{display:block;padding-top:9px;font:850 10px/1 Arial,sans-serif;letter-spacing:.12em}
.scrap-entry .journey-legacy{display:none!important}
.scrap-entry .skip{z-index:5;right:clamp(15px,3vw,46px);bottom:clamp(60px,6vw,110px);
 border:0;background:transparent;color:#293946;font:800 12px/1 Arial,sans-serif;
 padding:10px 14px}
.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-journey-depart .55s ease-in forwards}
.scrap-entry:not(.entry-playing) .scrap-entry-gate{transition:none}
@keyframes oe-journey-trail{to{stroke-dashoffset:0}}
@keyframes oe-journey-move{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes oe-journey-photo{to{opacity:1;transform:rotate(-4deg) scale(1)}}
@keyframes oe-journey-cloud{to{transform:translateX(38px)}}
@keyframes oe-journey-depart{to{transform:scale(1.035);filter:brightness(1.07)}}
@media(max-width:760px){
.scrap-entry .scrap-entry-gate{height:100dvh;min-height:0;padding:22px 20px 48px!important;overflow:auto!important}
.scrap-entry .journey-topline,.scrap-entry .journey-bottomline{font-size:9px}
.scrap-entry .journey-topline span:last-child,.scrap-entry .journey-bottomline span:last-child{display:none}
.scrap-entry .journey-layout{grid-template-columns:1fr!important;gap:16px!important;align-content:center}
.scrap-entry .journey-copy{gap:9px!important}
.scrap-entry .entry-ticket-title{font-size:clamp(37px,10vw,65px)!important}
.scrap-entry .entry-ticket-subtitle{font-size:15px!important}
.scrap-entry .journey-scene{aspect-ratio:1.65!important;min-height:160px}
.scrap-entry .scrap-entry-photo{inset:9% 16% 9% 20%}
.scrap-entry .skip{bottom:15px;right:14px}
}
@media(prefers-reduced-motion:reduce){
.scrap-entry .journey-cloud,.scrap-entry .journey-track,.scrap-entry .journey-traveler,
.scrap-entry .scrap-entry-photo,.scrap-entry.entry-playing .scrap-entry-gate{
 animation:none!important;transform:none!important;opacity:1!important}
.scrap-entry .journey-track{stroke-dashoffset:0!important}
}

/* Trigger journey on direct click, not during static preview/editor loading. */
.scrap-entry:not(.entry-playing) .journey-track,
.scrap-entry:not(.entry-playing) .journey-traveler,
.scrap-entry:not(.entry-playing) .scrap-entry-photo{animation-play-state:paused!important}
.scrap-entry.entry-playing .journey-track,
.scrap-entry.entry-playing .journey-traveler,
.scrap-entry.entry-playing .scrap-entry-photo{animation-play-state:running!important}
.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .45s ease 2.45s both!important;
}

/* Entrance fields use the new freeform composition; legacy ticket controls don't gate them. */
.scrap-entry .journey-copy .entry-ticket-label,
.scrap-entry .journey-copy .entry-ticket-title,
.scrap-entry .journey-copy .entry-ticket-subtitle,
.scrap-entry .journey-copy .entry-ticket-date,
.scrap-entry .journey-copy .entry-ticket-location{max-width:100%}
/* v8.40.88: same preview/play/exit choreography contract as Template 01.
   Static preview is composed and fully visible; all motion starts only on click. */
.scrap-entry .journey-track{
 animation:none!important;stroke-dashoffset:0!important;
}
.scrap-entry .journey-traveler{animation:none!important;offset-distance:0%!important}
.scrap-entry .scrap-entry-photo{
 animation:none!important;opacity:1!important;transform:rotate(-4deg) scale(1)!important;
}
.scrap-entry .journey-cloud{animation:none!important}
.scrap-entry.entry-playing .journey-track{
 stroke-dashoffset:650!important;
 animation:oe-journey-trail 1.7s .15s cubic-bezier(.2,.6,.1,1) both!important;
}
.scrap-entry.entry-playing .journey-traveler{
 animation:oe-journey-move 1.7s .15s ease-in-out both!important;
}
.scrap-entry.entry-playing .scrap-entry-photo{
 animation:oe-journey-photo .8s 1.25s cubic-bezier(.18,.8,.2,1) both!important;
}
.scrap-entry.entry-playing .journey-cloud{
 animation:oe-journey-cloud 3s ease-in-out both!important;
}
.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .52s 2.2s ease both!important;
}
@media(prefers-reduced-motion:reduce){
.scrap-entry.entry-playing .journey-track,
.scrap-entry.entry-playing .journey-traveler,
.scrap-entry.entry-playing .scrap-entry-photo,
.scrap-entry.entry-playing .journey-cloud,
.scrap-entry.entry-playing .scrap-entry-gate{animation:none!important}
.scrap-entry .journey-track{stroke-dashoffset:0!important}
}

/* v8.40.89: Template 01-compatible entrance visibility gate.
   Editor/normal site never shows the entrance; only explicit preview
   (or animation editor) enables it. Playback still requires entry-playing. */
html.oe-entry-preview .scrap-entry.loader{display:grid!important}
html:not(.oe-entry-preview) .scrap-entry.loader{display:none!important}
/* v8.40.90: simpler travel intro with room for a slower journey.
   Timeline: 0.4-4.0s route, 2.8-4.4s photo reveal, 5.2-5.9s exit. */
.scrap-entry .journey-copy{gap:clamp(15px,2vw,30px)!important}
.scrap-entry .journey-layout{gap:clamp(25px,5vw,85px)!important}
.scrap-entry .journey-topline,.scrap-entry .journey-bottomline{opacity:.75!important}
.scrap-entry.entry-playing .journey-track{
 stroke-dashoffset:650!important;
 animation:oe-journey-trail 3.6s .4s cubic-bezier(.4,.05,.18,1) both!important;
}
.scrap-entry.entry-playing .journey-traveler{
 animation:oe-journey-move 3.6s .4s ease-in-out both!important;
}
.scrap-entry.entry-playing .scrap-entry-photo{
 animation:oe-journey-photo 1.6s 2.8s cubic-bezier(.18,.8,.2,1) both!important;
}
.scrap-entry.entry-playing .journey-cloud{
 animation:oe-journey-cloud 5.2s ease-in-out both!important;
}
.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .7s 5.2s ease both!important;
}

/* v8.40.91: minimal dashed road and single moving car. */
.scrap-entry.loader{background:#e6f3ee!important}
.scrap-entry .scrap-entry-gate{display:grid!important;place-items:center!important;padding:0!important}
.scrap-entry .journey-simple{display:block;width:min(92vw,1080px);height:auto;max-height:75dvh;overflow:visible}
.scrap-entry .journey-dash{fill:none;stroke:#638f91;stroke-width:4;stroke-linecap:round;stroke-dasharray:4 17}
.scrap-entry .journey-car{transform-box:view-box;transform-origin:0 0;offset-path:path("M70 310 C210 310 205 110 372 174 S580 374 715 242 S817 135 896 149");offset-rotate:auto;offset-distance:0%;animation:none!important}
.scrap-entry.entry-playing .journey-car{animation:oe-simple-car-drive 5.2s cubic-bezier(.37,.03,.57,.98) forwards!important}
.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-simple-car-exit .5s 5.35s ease both!important}
.scrap-entry .skip{position:fixed!important;bottom:24px!important;right:28px!important}
@keyframes oe-simple-car-drive{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes oe-simple-car-exit{to{opacity:0;transform:scale(1.015)}}
@media(max-width:760px){.scrap-entry .journey-simple{width:112vw;max-width:none;transform:rotate(-8deg)}}
@media(prefers-reduced-motion:reduce){.scrap-entry.entry-playing .journey-car,.scrap-entry.entry-playing .scrap-entry-gate{animation:none!important}}

/* v8.40.92: separate wide and portrait travel routes with light travel doodles. */
.scrap-entry .journey-scene-shell{width:100%;height:100%;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:clamp(20px,4vh,50px) 0!important;box-sizing:border-box}
.scrap-entry .journey-kicker{font:850 clamp(13px,1.5vw,20px)/1.5 "Microsoft YaHei",sans-serif;letter-spacing:.16em;color:#426b70;text-align:center}
.scrap-entry .journey-kicker span{color:#e48c8f}
.scrap-entry .journey-caption{font:600 clamp(12px,1.1vw,17px)/1.5 "Microsoft YaHei",sans-serif;color:#63858a;text-align:center}
.scrap-entry .journey-simple.journey-desktop{display:block!important;width:min(96vw,1450px)!important;height:min(73dvh,680px)!important;max-height:none!important;transform:none!important}
.scrap-entry .journey-simple.journey-mobile{display:none!important}
.scrap-entry .journey-annotation{fill:#63858a;font:750 20px "Microsoft YaHei",sans-serif;letter-spacing:.06em}
.scrap-entry .journey-doodles{opacity:.72}
.scrap-entry .journey-desktop .journey-car{offset-path:path("M65 382 C235 382 215 125 430 195 S698 492 862 289 S1020 165 1140 196")!important}
.scrap-entry.entry-playing .journey-desktop .journey-car{animation:oe-simple-car-drive 5.2s cubic-bezier(.37,.03,.57,.98) forwards!important}
@media(max-width:760px){
.scrap-entry .journey-scene-shell{padding:clamp(20px,4vh,42px) 0!important}
.scrap-entry .journey-kicker{font-size:14px!important}
.scrap-entry .journey-caption{font-size:12px!important}
.scrap-entry .journey-simple.journey-desktop{display:none!important}
.scrap-entry .journey-simple.journey-mobile{display:block!important;width:min(96vw,460px)!important;height:min(76dvh,790px)!important;max-height:none!important;transform:none!important}
.scrap-entry .journey-mobile .journey-car{offset-path:path("M98 78 C348 56 355 244 198 291 S48 475 230 523 S344 653 270 711")!important}
.scrap-entry.entry-playing .journey-mobile .journey-car{animation:oe-simple-car-drive 5.2s cubic-bezier(.37,.03,.57,.98) forwards!important}
.scrap-entry .journey-annotation{font-size:17px}
}

/* v8.40.93: summer picture-book ambience; NOW LOADING is the only copy. */
.scrap-entry.loader{background:linear-gradient(180deg,#cfedf3 0%,#e7f4ec 65%,#d9ebcd 100%)!important}
.scrap-entry .scrap-entry-gate{background:transparent!important}
.scrap-entry .journey-scene-shell{position:relative}
.scrap-entry .journey-scene-shell:before{
 content:"";position:absolute;top:12%;right:12%;width:clamp(60px,9vw,135px);
 aspect-ratio:1;border-radius:50%;background:#fff4bb;
 box-shadow:0 0 0 18px #fff4bb28;pointer-events:none
}
.scrap-entry .journey-kicker{
 order:2!important;font:850 clamp(13px,1.35vw,18px)/1.5 Arial,sans-serif!important;
 letter-spacing:.24em!important;color:#496d75!important;margin-top:4px!important;
}
.scrap-entry .journey-loading-dots{display:inline-block;min-width:1.8em;letter-spacing:.12em;animation:none}
.scrap-entry.entry-playing .journey-loading-dots{animation:oe-loading-dots 1.6s steps(3,end) infinite}
@keyframes oe-loading-dots{0%{opacity:.2}50%{opacity:1}100%{opacity:.2}}
.scrap-entry .journey-caption{display:none!important}
.scrap-entry .journey-annotation{display:none!important}
.scrap-entry .journey-doodles{opacity:.56!important}
.scrap-entry .journey-simple.journey-desktop{height:min(78dvh,730px)!important}
.scrap-entry .journey-simple.journey-mobile{height:min(80dvh,850px)!important}
.scrap-entry .skip{font:800 11px/1 Arial,sans-serif!important;letter-spacing:.12em}
@media(prefers-reduced-motion:reduce){.scrap-entry .journey-loading-dots{animation:none!important}}

/* QA: remove legacy header spacing reserved for the eliminated LINK headline. */
.trip-site .trip-community>header{justify-content:flex-start!important}
.trip-site .trip-community>header h2{display:none!important}
/* Existing scroll observer owns enter animations. Never cover a card's
   specialized animation with a parent-level blanket keyframe. */
@media(prefers-reduced-motion:no-preference){
.trip-site .trip-community .scrap-social{animation-fill-mode:both!important}
}

/* Four-leaf opening, plain unbranched stem. No stem leaves. */
.scrap-entry.loader{background:#d2ff79!important;color:#27312b!important;padding:0!important}
.scrap-entry .scrap-entry-gate{width:100%!important;height:100dvh!important;min-height:100vh!important;max-height:none!important;overflow:hidden!important;display:flex!important;align-items:center!important;justify-content:center!important;box-shadow:none!important;border:0!important;transform:none!important;background:transparent!important;filter:none!important;animation:none!important}
.scrap-entry .journey-scene-shell{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;width:100%!important;gap:16px!important;padding:20px!important}
.scrap-entry .journey-scene-shell::before,.scrap-entry .journey-scene-shell::after{display:none!important}
.scrap-entry .journey-kicker{order:2!important;position:static!important;margin:0!important;color:#27312b!important;font:800 clamp(12px,1.4vw,16px)/1.4 Arial,sans-serif!important;letter-spacing:.28em!important}
.scrap-entry .oe-clover-scene{order:1;width:min(78vw,390px);aspect-ratio:460/480;display:grid;place-items:center}
.scrap-entry .oe-clover-svg{width:100%;height:100%;display:block;overflow:visible}
.scrap-entry .oe-clover-leaf,.scrap-entry .oe-clover-stem{stroke-dasharray:600;stroke-dashoffset:600}
.scrap-entry .oe-clover-center,.scrap-entry .oe-clover-twinkles{opacity:0}
.scrap-entry .oe-clover-progress{order:3;width:min(50vw,290px);max-width:75vw;height:2px;background:#27312b38;overflow:hidden}
.scrap-entry .oe-clover-progress span{display:block;width:100%;height:100%;background:#27312b;transform:scaleX(0);transform-origin:left}
.scrap-entry .oe-clover-prompt{order:4;color:#27312b;font:600 10px/1.3 Arial,sans-serif;letter-spacing:.22em;opacity:.7}
.scrap-entry.entry-playing .oe-leaf-1{animation:oe-clover-stroke .72s .1s ease-out forwards}
.scrap-entry.entry-playing .oe-leaf-2{animation:oe-clover-stroke .72s .48s ease-out forwards}
.scrap-entry.entry-playing .oe-leaf-3{animation:oe-clover-stroke .72s .86s ease-out forwards}
.scrap-entry.entry-playing .oe-leaf-4{animation:oe-clover-stroke .72s 1.24s ease-out forwards}
.scrap-entry.entry-playing .oe-clover-stem{animation:oe-clover-stroke 1s 1.85s ease-out forwards}
.scrap-entry.entry-playing .oe-clover-center{animation:oe-clover-show .3s 1.8s forwards}
.scrap-entry.entry-playing .oe-clover-twinkles{animation:oe-clover-show .55s 2.8s forwards}
.scrap-entry.entry-playing .oe-clover-scene{animation:oe-clover-breathe .75s 3s ease-in-out both}
.scrap-entry.entry-playing .oe-clover-progress span{animation:oe-clover-progress 3.9s linear forwards}
.scrap-entry.entry-playing .oe-clover-prompt{opacity:0}
.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-clover-fade .4s 4.1s ease-in forwards!important}
.scrap-entry .skip{color:#27312b!important;background:transparent!important;border:0!important}
@keyframes oe-clover-stroke{to{stroke-dashoffset:0}}
@keyframes oe-clover-show{to{opacity:1}}
@keyframes oe-clover-breathe{50%{transform:scale(1.035)}100%{transform:scale(1)}}
@keyframes oe-clover-progress{to{transform:scaleX(1)}}
@keyframes oe-clover-fade{to{opacity:0}}
@media(max-width:760px){.scrap-entry .oe-clover-scene{width:min(84vw,350px)}.scrap-entry .oe-clover-progress{width:min(65vw,280px)}}

`;
