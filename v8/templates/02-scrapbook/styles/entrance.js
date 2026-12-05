/* 02 entrance styles. Keep source order when editing. */
export const entranceStyle = `/* v8.40.87 — youthful journey entrance{display:none}body[data-oe-template="02-scrapbook"] .trip-site .trip-header{grid-template-columns:minmax(0,1fr)}.scrap-entry.loader{
 --journey-ink:#293946;--journey-green:#d6ff79;--journey-blue:#b7dfed;
 display:none;place-items:stretch;
 padding:0;background:#e9f5ee;
 overflow:hidden;color:var(--journey-ink);
}.scrap-entry .scrap-entry-gate{
 position:relative;isolation:isolate;display:flex;
 flex-direction:column;justify-content:space-between;
 width:100%;max-width:none;min-height:100dvh;
 height:100dvh;margin:0;padding:clamp(22px,3.4vw,56px);
 border:0;border-radius:0;background:transparent;
 box-shadow:none;transform:none;overflow:hidden;
 color:var(--journey-ink);box-sizing:border-box;
}.scrap-entry .entry-ticket-label{color:#4a7181;font:850 clamp(10px,1vw,15px)/1.4 Arial,sans-serif;letter-spacing:.15em}.scrap-entry .entry-ticket-title{font:900 clamp(48px,7.1vw,112px)/1.03 "Microsoft YaHei",Arial,sans-serif;
 max-width:100%;letter-spacing:-.06em;color:#293946;overflow-wrap:anywhere;margin:0}.scrap-entry .entry-ticket-subtitle{font:650 clamp(16px,1.6vw,24px)/1.5 "Microsoft YaHei",sans-serif;
 color:#426b70;letter-spacing:.04em}.scrap-entry .entry-photo{min-height:0;width:100%;height:calc(100% - 25px);
 background-color:#d2e6e5;background-position:center;background-size:cover;background-repeat:no-repeat}.scrap-entry .skip{z-index:5;right:clamp(15px,3vw,46px);bottom:clamp(60px,6vw,110px);
 border:0;background:transparent;color:#293946;font:800 12px/1 Arial,sans-serif;
 padding:10px 14px}.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-journey-depart .55s ease-in forwards!important}.scrap-entry:not(.entry-playing) .scrap-entry-gate{transition:none!important}
@keyframes oe-journey-trail{to{stroke-dashoffset:0}}
@keyframes oe-journey-move{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes oe-journey-photo{to{opacity:1;transform:rotate(-4deg) scale(1)}}
@keyframes oe-journey-cloud{to{transform:translateX(38px)}}
@keyframes oe-journey-depart{to{transform:scale(1.035);filter:brightness(1.07)}}@media(max-width:760px){.scrap-entry .scrap-entry-gate{height:100dvh;min-height:0;padding:22px 20px 48px;overflow:auto}.scrap-entry .entry-ticket-title{font-size:clamp(37px,10vw,65px)}.scrap-entry .entry-ticket-subtitle{font-size:15px}.scrap-entry .skip{bottom:15px;right:14px}
}@media(prefers-reduced-motion:reduce){.scrap-entry.entry-playing .scrap-entry-gate{
 animation:none!important;transform:none;opacity:1}
}/* Trigger journey on direct click{animation-play-state:paused!important}.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .45s ease 2.45s both!important;
}.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .52s 2.2s ease both!important;
}@media(prefers-reduced-motion:reduce){.scrap-entry.entry-playing .scrap-entry-gate{animation:none!important}
}/* v8.40.89: Template 01-compatible entrance visibility gate.
   Editor/normal site never shows the entrance; only explicit preview
   (or animation editor) enables it. Playback still requires entry-playing. */
html.oe-entry-preview .scrap-entry.loader{display:grid}html:not(.oe-entry-preview) .scrap-entry.loader{display:none}/* v8.40.90: simpler travel intro with room for a slower journey.
   Timeline: 0.4-4.0s route,2.8-4.4s photo reveal{gap:clamp(15px,2vw,30px)}.scrap-entry.entry-playing .scrap-entry-gate{
 animation:oe-journey-depart .7s 5.2s ease both!important;
}/* v8.40.91: minimal dashed road and single moving car. */
.scrap-entry.loader{background:#e6f3ee}.scrap-entry .scrap-entry-gate{display:grid;place-items:center;padding:0}.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-simple-car-exit .5s 5.35s ease both!important}.scrap-entry .skip{position:fixed;bottom:24px;right:28px}
@keyframes oe-simple-car-drive{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes oe-simple-car-exit{to{opacity:0;transform:scale(1.015)}}@media(prefers-reduced-motion:reduce){.scrap-entry.entry-playing .scrap-entry-gate{animation:none!important}}/* v8.40.92: separate wide and portrait travel routes with light travel doodles. */
.scrap-entry .journey-scene-shell{width:100%;height:100%;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;padding:clamp(20px,4vh,50px) 0;box-sizing:border-box}.scrap-entry .journey-kicker{font:850 clamp(13px,1.5vw,20px)/1.5 "Microsoft YaHei",sans-serif;letter-spacing:.16em;color:#426b70;text-align:center}.scrap-entry .journey-kicker span{color:#e48c8f}@media(max-width:760px){.scrap-entry .journey-scene-shell{padding:clamp(20px,4vh,42px) 0}.scrap-entry .journey-kicker{font-size:14px}
}/* v8.40.93: summer picture-book ambience; NOW LOADING is the only copy. */
.scrap-entry.loader{background:linear-gradient(180deg,#cfedf3 0%,#e7f4ec 65%,#d9ebcd 100%)}.scrap-entry .scrap-entry-gate{background:transparent}.scrap-entry .journey-scene-shell{position:relative}.scrap-entry .journey-scene-shell:before{
 content:"";position:absolute;top:12%;right:12%;width:clamp(60px,9vw,135px);
 aspect-ratio:1;border-radius:50%;background:#fff4bb;
 box-shadow:0 0 0 18px #fff4bb28;pointer-events:none
}.scrap-entry .journey-kicker{
 order:2;font:850 clamp(13px,1.35vw,18px)/1.5 Arial,sans-serif;
 letter-spacing:.24em;color:#496d75;margin-top:4px;
}.scrap-entry .journey-loading-dots{display:inline-block;min-width:1.8em;letter-spacing:.12em;animation:none!important}.scrap-entry.entry-playing .journey-loading-dots{animation:oe-loading-dots 1.6s steps(3,end) infinite!important}
@keyframes oe-loading-dots{0%{opacity:.2}50%{opacity:1}100%{opacity:.2}}.scrap-entry .skip{font:800 11px/1 Arial,sans-serif;letter-spacing:.12em}@media(prefers-reduced-motion:reduce){.scrap-entry .journey-loading-dots{animation:none!important}}/* QA: remove legacy header spacing reserved for the eliminated LINK headline. */
.trip-site .trip-community>header{justify-content:flex-start}.trip-site .trip-community>header h2{display:none}/* Existing scroll observer owns enter animations. Never cover a card's
   specialized animation with a parent-level blanket keyframe. */
@media(prefers-reduced-motion:no-preference){
.trip-site .trip-community .scrap-social{animation-fill-mode:both!important}
}/* Four-leaf opening,plain unbranched stem. No stem leaves. */
.scrap-entry.loader{background:#d2ff79;color:#27312b;padding:0}.scrap-entry .scrap-entry-gate{width:100%;height:100dvh;min-height:100vh;max-height:none;overflow:hidden;display:flex;align-items:center;justify-content:center;box-shadow:none;border:0;transform:none;background:transparent;filter:none;animation:none!important}.scrap-entry .journey-scene-shell{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;gap:16px;padding:20px}.scrap-entry .journey-scene-shell::before,.scrap-entry .journey-scene-shell::after{display:none}.scrap-entry .journey-kicker{order:2;position:static;margin:0;color:#27312b;font:800 clamp(12px,1.4vw,16px)/1.4 Arial,sans-serif;letter-spacing:.28em}.scrap-entry .oe-clover-scene{order:1;width:min(78vw,390px);aspect-ratio:460/480;display:grid;place-items:center}.scrap-entry .oe-clover-svg{width:100%;height:100%;display:block;overflow:visible}.scrap-entry .oe-clover-leaf,.scrap-entry .oe-clover-stem{stroke-dasharray:600;stroke-dashoffset:600}.scrap-entry .oe-clover-center,.scrap-entry .oe-clover-twinkles{opacity:0}.scrap-entry .oe-clover-progress{order:3;width:min(50vw,290px);max-width:75vw;height:2px;background:#27312b38;overflow:hidden}.scrap-entry .oe-clover-progress span{display:block;width:100%;height:100%;background:#27312b;transform:scaleX(0);transform-origin:left}.scrap-entry .oe-clover-prompt{order:4;color:#27312b;font:600 10px/1.3 Arial,sans-serif;letter-spacing:.22em;opacity:.7}.scrap-entry.entry-playing .oe-leaf-1{animation:oe-clover-stroke .72s .1s ease-out forwards!important}.scrap-entry.entry-playing .oe-leaf-2{animation:oe-clover-stroke .72s .48s ease-out forwards!important}.scrap-entry.entry-playing .oe-leaf-3{animation:oe-clover-stroke .72s .86s ease-out forwards!important}.scrap-entry.entry-playing .oe-leaf-4{animation:oe-clover-stroke .72s 1.24s ease-out forwards!important}.scrap-entry.entry-playing .oe-clover-stem{animation:oe-clover-stroke 1s 1.85s ease-out forwards!important}.scrap-entry.entry-playing .oe-clover-center{animation:oe-clover-show .3s 1.8s forwards!important}.scrap-entry.entry-playing .oe-clover-twinkles{animation:oe-clover-show .55s 2.8s forwards!important}.scrap-entry.entry-playing .oe-clover-scene{animation:oe-clover-breathe .75s 3s ease-in-out both!important}.scrap-entry.entry-playing .oe-clover-progress span{animation:oe-clover-progress 3.9s linear forwards!important}.scrap-entry.entry-playing .oe-clover-prompt{opacity:0}.scrap-entry.entry-playing .scrap-entry-gate{animation:oe-clover-fade .4s 4.1s ease-in forwards!important}.scrap-entry .skip{color:#27312b;background:transparent;border:0}
@keyframes oe-clover-stroke{to{stroke-dashoffset:0}}
@keyframes oe-clover-show{to{opacity:1}}
@keyframes oe-clover-breathe{50%{transform:scale(1.035)}100%{transform:scale(1)}}
@keyframes oe-clover-progress{to{transform:scaleX(1)}}
@keyframes oe-clover-fade{to{opacity:0}}@media(max-width:760px){.scrap-entry .oe-clover-scene{width:min(84vw,350px)}.scrap-entry .oe-clover-progress{width:min(65vw,280px)}}

`;
