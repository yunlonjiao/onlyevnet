/* 03 splashStyle styles. Keep source order when editing. */
export const splashStyle=`
/* --- B 站式开屏：主办方主视觉全屏 + 主标弹出 + 三色带扫过（选择器带 .cm-site .loader 以压过核心的 !important） --- */
.cm-site .loader.cm-entry{background:#0d1117!important;place-items:stretch}
.cm-site .loader .cm-entry-gate{cursor:pointer;width:100vw;height:100vh;max-width:none;margin:0;background:none;border:0;padding:0;transform:none;box-shadow:none;position:relative;overflow:hidden;display:block}
.cm-site .loader .cm-entry-card{display:block;position:absolute;inset:0;background:none;border:0;border-radius:0;box-shadow:none;overflow:hidden;grid-template-columns:none}
.cm-site .loader .entry-photo{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;aspect-ratio:auto!important;background-size:cover;background-position:center;background-color:#1b2130;transform:scale(1.06);animation:cmKvSettle 2.6s ease-out both}
.cm-site .loader .entry-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,12,20,.12),rgba(8,12,20,.74))}
.cm-site .loader .cm-entry-info{position:absolute;left:clamp(20px,6vw,96px);bottom:clamp(52px,11vh,132px);z-index:2;display:flex;flex-direction:column;gap:10px;justify-content:flex-end;text-align:left;padding:0;color:#fff}
.cm-site .loader .cm-entry-kicker{color:#3ec7ff;font-weight:900;letter-spacing:.2em;font-size:12px}
.cm-site .loader .entry-ticket-title{font-size:clamp(34px,6vw,72px);line-height:1.02;color:#fff;font-weight:900;letter-spacing:-.02em;animation:cmTitlePop .9s cubic-bezier(.2,.9,.3,1.25) both}
.cm-site .loader .entry-ticket-subtitle{font-size:clamp(13px,1.6vw,16px);color:#ffffffd6;animation:cmFadeUp .8s .18s ease both}
.cm-site .loader .cm-entry-meta{flex-direction:row!important;flex-wrap:wrap;gap:14px;font-size:13px;color:#ffffffcc;animation:cmFadeUp .8s .3s ease both}
.cm-site .loader .cm-entry-progress{display:none!important}
.cm-site .loader .cm-entry-hint{display:none;position:absolute;right:clamp(16px,4vw,48px);bottom:clamp(16px,4vh,32px);font-size:12px;letter-spacing:.16em;color:#ffffffb0;z-index:2;animation:cmFadeUp .6s .5s ease both}
.cm-site .loader .cm-splash-bars{position:absolute;inset:0;z-index:1;overflow:hidden;pointer-events:none}
.cm-site .loader .cm-splash-bars i{position:absolute;left:-45%;top:-15%;width:190%;height:32%;transform:rotate(-11deg);background:linear-gradient(90deg,transparent,var(--primary) 22%,#ff6699 55%,#ffd500 84%,transparent);opacity:.26;animation:cmBarsSweep 1.5s cubic-bezier(.3,.65,.25,1) both}
.cm-site .loader .cm-splash-bars i:nth-child(2){top:34%;opacity:.16;animation-delay:.12s;height:24%}
.cm-site .loader .cm-splash-bars i:nth-child(3){top:70%;opacity:.1;animation-delay:.24s;height:20%}
@keyframes cmTitlePop{0%{opacity:0;transform:translateY(18px) scale(.86)}62%{opacity:1;transform:translateY(-4px) scale(1.04)}100%{opacity:1;transform:none}}
@keyframes cmFadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes cmBarsSweep{from{transform:translateX(-60%) rotate(-11deg)}to{transform:translateX(60%) rotate(-11deg)}}
@keyframes cmKvSettle{from{transform:scale(1.14)}to{transform:scale(1.06)}}
@media(max-width:720px){
 .cm-site .loader .cm-entry-info{left:20px;right:20px;bottom:clamp(40px,9vh,88px)}
 .cm-site .loader .cm-entry-meta{font-size:12px;gap:10px}
 .cm-site .loader .cm-entry-hint{left:20px;right:20px;text-align:center;bottom:18px}
}
@media(prefers-reduced-motion:reduce){
 .cm-site .loader .entry-photo,.cm-site .loader .entry-ticket-title,.cm-site .loader .entry-ticket-subtitle,.cm-site .loader .cm-entry-meta,.cm-site .loader .cm-entry-hint,.cm-site .loader .cm-splash-bars i{animation:none!important}
}

/* --- 单一导航：手机端 header 变两行（品牌+购票 / 可横滑的导航），不再有第二条频道条 --- */
@media(max-width:800px){
 .cm-site .nav{height:auto}
 .cm-site .nav .wrap{flex-wrap:wrap;height:auto;padding:10px 0 0;gap:8px}
 .cm-site .nav .brand{flex:1 1 auto}
 .cm-site .nav .links{display:flex!important;order:3;flex:1 0 100%;margin:0;gap:4px;padding:6px 0 8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;mask-image:linear-gradient(90deg,#000 0 90%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,#000 0 90%,transparent 100%)}
 .cm-site .nav .links::-webkit-scrollbar{display:none}
 .cm-site .nav .links a{flex:0 0 auto;min-height:40px;display:inline-flex;align-items:center;padding:0 10px;font-size:13px;font-weight:700;white-space:nowrap}
 .cm-site .nav .links a[href="#top"]{display:none}
}
/* --- 频道条（已移除）：保留空注释占位 --- */
.cm-channels a{min-width:76px;justify-content:center}
@media(max-width:720px){
 .cm-channels .wrap{scrollbar-width:none;-webkit-overflow-scrolling:touch;mask-image:linear-gradient(90deg,#000 0 88%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,#000 0 88%,transparent 100%)}
 .cm-channels .wrap::-webkit-scrollbar{display:none}
}
`;
