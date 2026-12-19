/* 03 layout: splash, page layout and order fixes. */
export const layoutStyle = `
/* 主办方主视觉全屏，主标弹出后扫过三色带。用 .cm-site .loader 限定开屏样式。 */
.cm-site .loader.cm-entry{background:#0d1117;place-items:stretch}
.cm-site .loader .cm-entry-gate{cursor:pointer;width:100vw;height:100vh;max-width:none;margin:0;background:none;border:0;padding:0;transform:none;box-shadow:none;position:relative;overflow:hidden;display:block}
.cm-site .loader .cm-entry-card{display:block;position:absolute;inset:0;background:none;border:0;border-radius:0;box-shadow:none;overflow:hidden;grid-template-columns:none}
.cm-site .loader .entry-photo{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;background-size:cover;background-position:center;background-color:#1b2130;transform:scale(1.06);animation:cmKvSettle 2.6s ease-out both}
.cm-site .loader .entry-photo::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,12,20,.12),rgba(8,12,20,.74))}
.cm-site .loader .cm-entry-kicker{color:#3ec7ff;font-weight:900;letter-spacing:.2em;font-size:12px}
.cm-site .loader .entry-ticket-title{font-size:clamp(34px,6vw,72px);line-height:1.02;color:#fff;font-weight:900;letter-spacing:-.02em;animation:cmTitlePop .9s cubic-bezier(.2,.9,.3,1.25) both}
.cm-site .loader .entry-ticket-subtitle{font-size:clamp(13px,1.6vw,16px);color:#ffffffd6;animation:cmFadeUp .8s .18s ease both}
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
 .cm-site .loader .cm-entry-hint{left:20px;right:20px;text-align:center;bottom:18px}
}

/* --- 单一导航：手机端 header 变两行（品牌+购票 / 可横滑的导航），不再有第二条频道条 --- */
@media(max-width:800px){
 .cm-site .nav{height:auto}
 .cm-site .nav .wrap{flex-wrap:wrap;height:auto;padding:10px 0 0;gap:8px}
 .cm-site .nav .brand{flex:1 1 auto}
 .cm-site .nav .links{display:flex;order:3;flex:1 0 100%;margin:0;gap:4px;padding:6px 0 8px;overflow-x:auto;-webkit-overflow-scrolling:touch;mask-image:linear-gradient(90deg,#000 0 90%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,#000 0 90%,transparent 100%)}
 .cm-site .nav .links a{flex:0 0 auto;min-height:40px;display:inline-flex;align-items:center;padding:0 10px;font-size:13px;font-weight:700;white-space:nowrap}
 .cm-site .nav .links a[href="#top"]{display:none}
}
/* --- 频道条（已移除）：保留空注释占位 --- */

@media(max-width:720px){
 .cm-channels .wrap{;-webkit-overflow-scrolling:touch;mask-image:linear-gradient(90deg,#000 0 88%,transparent 100%);-webkit-mask-image:linear-gradient(90deg,#000 0 88%,transparent 100%)}
}

/* ===== 首页骨架：banner 只放主视觉，信息移到标题带，场地图进主栏 ===== */
.cm-site .hero{min-height:0;padding:0;background:#fff}
.cm-site .hero .wrap{max-width:none;padding:0}
.cm-site .hero .hero-art{width:100%;max-width:none;aspect-ratio:21/8;min-height:240px;border-radius:0;overflow:hidden;position:relative;background:linear-gradient(120deg,var(--secondary),#ded4f4 45%,#fbc6df)}
.cm-site .hero .kv{position:absolute;inset:0;background-size:cover;background-position:center;border:0}
.cm-site .hero .cm-kv-fallback{display:none;position:absolute;inset:0;display:grid;place-items:center;font-size:clamp(22px,3vw,40px);font-weight:900;letter-spacing:.02em;color:#ffffffcc;text-align:center;padding:0 18px}
.cm-site .cm-headline{background:#fff;border-bottom:1px solid var(--cm-line)}
.cm-site .cm-headline .wrap{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;padding-top:18px;padding-bottom:16px}
.cm-site .cm-headline .cm-title{display:flex;flex-direction:column;gap:6px;min-width:0}
.cm-site .cm-headline .hero-kicker{font-size:12px;letter-spacing:.14em;color:var(--cm-accent);font-weight:850}
.cm-site .cm-headline h1{margin:0;font-size:clamp(24px,3vw,34px);line-height:1.1;color:var(--cm-ink)}
.cm-site .cm-headline p{margin:0;color:var(--cm-muted);font-size:14px}
.cm-site .cm-headline .meta{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}

/* ===== 推荐：左街道卡 + 右 6 格，上下左右对齐 ===== */
.cm-site .cm-market-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr);gap:14px;align-items:stretch}
.cm-site .cm-market-right{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:1fr;gap:12px;min-width:0}
.cm-site .cm-market-left{min-width:0}
.cm-street-card{display:flex;flex-direction:column;gap:10px;height:100%;box-sizing:border-box;padding:22px;border-radius:14px;background:linear-gradient(150deg,var(--primary),#63c2f0 55%,#bfe7ff);color:#fff;text-decoration:none;box-shadow:0 10px 26px var(--primary)26}
.cm-street-ey{font-size:12px;letter-spacing:.12em;font-weight:800;opacity:.9}
.cm-street-name{font-size:clamp(20px,2.2vw,26px);line-height:1.15;font-weight:900}
.cm-street-meta{font-size:13px;opacity:.92}
.cm-street-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.cm-street-chip{font-size:12px;padding:4px 9px;border-radius:999px;background:#ffffff2e;border:1px solid #ffffff59}
.cm-street-go{margin-top:auto;font-size:13px;font-weight:800;letter-spacing:.02em}
.cm-tile{display:flex;flex-direction:column;min-height:0;background:#fff;border:1px solid var(--cm-line);border-radius:10px;overflow:hidden;text-decoration:none;color:var(--cm-ink);transition:box-shadow .18s,transform .18s}
.cm-tile:hover{box-shadow:0 8px 22px #00000012;transform:translateY(-2px)}
.cm-tile-art{flex:1 1 auto;min-height:64px;display:grid;place-items:center;background:#eef1f4;overflow:hidden}
.cm-tile-art img{width:100%;height:100%;object-fit:cover;display:block}
.cm-tile-ph{font-size:14px;font-weight:800;color:#ffffff;padding:8px;text-align:center;background:linear-gradient(140deg,#9fc9e6,#d6c3ef)}
.cm-tile b{font-size:13px;line-height:1.3;padding:8px 10px 0;font-weight:800}

/* ===== 场地图 + 街道图例 ===== */
.cm-site .cm-map-wrap{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:14px;align-items:start}
.cm-site .cm-map-wrap .map-static-shell{border:1px solid var(--cm-line);border-radius:12px;background:#fff;overflow:hidden}
.cm-site .cm-map-wrap .map-static{min-height:260px;background-size:cover;background-position:center}
.cm-streets{display:grid;gap:8px;align-content:start}
.cm-street-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto 14px;gap:10px;align-items:center;padding:11px 13px;border:1px solid var(--cm-line);border-radius:10px;background:#fff;text-decoration:none;color:var(--cm-ink);font-size:13px}
.cm-street-row:hover{border-color:var(--cm-accent)}
.cm-street-row b{font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cm-street-row span{color:var(--cm-muted);font-variant-numeric:tabular-nums}
.cm-street-row em{font-style:normal;color:var(--cm-soft);font-size:12px}
.cm-street-row i{color:var(--cm-accent);font-style:normal}

@media(max-width:900px){
 .cm-site .cm-market-grid{grid-template-columns:1fr}
 .cm-site .cm-market-right{grid-template-columns:repeat(3,minmax(0,1fr))}
 .cm-site .cm-map-wrap{grid-template-columns:1fr}
}
@media(max-width:720px){
 /* 开屏：横图在竖屏里用 contain 保完整构图，跳过移到右上角 */
 .cm-site .loader .entry-photo{background-size:cover;background-repeat:no-repeat;background-color:#0b0f16}
 .cm-site .loader .entry-photo::after{background:linear-gradient(180deg,rgba(8,12,20,.02),rgba(8,12,20,.85))}
/* 开屏：真正的全屏铺满（去掉核心的 24px 内边距与卡片宽度限制） */
.cm-site .loader .cm-entry-gate{width:100%;height:100%;max-width:none;position:fixed;inset:0}
.cm-site .loader .entry-photo{aspect-ratio:auto;border:0;border-radius:0;background-size:cover;background-position:center}
/* 购票按钮：只有拿到真实链接才显示 */
.cm-site .nav .wrap>.btn:not([href]){display:none}
/* 入场票：礼品图收小、多行文案保留换行 */
.cm-site #tickets .ticket-gift-image img{max-width:72px;max-height:72px;border-radius:10px}
.cm-site #tickets .gift,.cm-site #tickets .gift span,.cm-site #tickets small{white-space:pre-line}
/* 推荐制品：卡片结构统一，图片区固定比例，文字不抖 */
.cm-site .cm-tile{height:100%}
.cm-site .cm-tile-art{aspect-ratio:auto;min-height:0;flex:1 1 auto}
.cm-site .cm-tile-ph{width:100%;height:100%;display:grid;place-items:center;font-size:12px;letter-spacing:.08em;border-radius:0}
.cm-site .cm-tile b{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}

/* 街道卡：按常规街道宣传图比例固定 */
.cm-site .cm-street-card{height:auto;aspect-ratio:4/3;max-width:none}
.cm-site .cm-market-grid{align-items:start}
.cm-site .cm-market-right{aspect-ratio:2/1;height:auto;grid-template-rows:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}
/* 摊位卡上的街道名：小号、靠上 */
.cm-site .cm-booth-street{display:block;font-size:12px;font-weight:800;color:var(--cm-accent);letter-spacing:.02em;margin:0 0 2px}
 .cm-site .loader .skip{top:14px;right:14px;bottom:auto;left:auto;padding:8px 14px;font-size:12px;border:0;background:#00000059;color:#fff;backdrop-filter:blur(6px)}
 .cm-site .nav .links{justify-content:flex-start;margin-left:0}
 .cm-site .hero .hero-art{aspect-ratio:16/9;min-height:180px}
 .cm-site .cm-headline .wrap{flex-direction:column;align-items:flex-start;gap:10px}
 .cm-site .cm-headline .meta{justify-content:flex-start}

 .cm-street-card{padding:18px}
}

/* ===== 标题带对齐 / 状态胶囊 / 手机端顺序 ===== */
.cm-site .cm-headline .cm-title{align-items:flex-start;text-align:left}
.cm-site .cm-headline .hero-kicker{display:block}
.cm-site .cm-status{font-weight:800;border-color:var(--cm-line);background:#f2f5f7;color:var(--cm-muted)}
/* 社团作品：街道筛选条 */
.cm-street-filter{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.cm-street-pick{border:1px solid var(--cm-line);background:#fff;color:var(--cm-ink);border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;cursor:pointer}
.cm-street-pick b{margin-left:6px;font-weight:800;color:var(--cm-soft);font-size:12px}
.cm-street-pick.active{border-color:var(--cm-accent);color:var(--cm-accent);background:#eaf7fd}
.cm-street-pick.active b{color:var(--cm-accent)}
.cm-jump-hit{outline:2px solid var(--cm-accent);outline-offset:4px;border-radius:10px}
/* 观展指南：与 01/02 区分——左竖线 + 两列编号卡 */
.cm-site #guide .guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.cm-site #guide .guide-grid article{position:relative;background:#fff;border:1px solid var(--cm-line);border-radius:10px;padding:16px 16px 16px 20px}
.cm-site #guide .guide-grid article::before{content:"";position:absolute;left:0;top:14px;bottom:14px;width:4px;border-radius:0 4px 4px 0;background:var(--cm-accent)}
.cm-site #guide .guide-grid article h3{font-size:16px;margin:0 0 8px}
@media(max-width:720px){.cm-site #guide .guide-grid{grid-template-columns:1fr}}
/* 开屏：bilibili 式纯图，无任何文字；跳过固定在右上 */
.cm-site .loader .skip{top:14px;right:14px;bottom:auto;left:auto;padding:8px 14px;font-size:12px;border:0;background:#00000059;color:#fff;backdrop-filter:blur(6px)}
.event-status-live .cm-site .cm-status{background:#e7f7ee;border-color:#b7e6c9;color:#0f7a44}
.event-status-ended .cm-site .cm-status{background:#f2f3f5;border-color:var(--cm-line);color:#7a828a}

@media(max-width:900px){
 /* 手机端把「公告 / 票务 / 社群」插到推荐与场地图之间 */
 .cm-site .cm-cols{display:flex;flex-direction:column;gap:0}
 .cm-site .cm-feed,.cm-site .cm-rail{display:contents}

 .cm-site #community{order:4}
 .cm-site #map-home{order:5}
 .cm-site #sponsors{order:6}
 .cm-site #spotlight,.cm-site #updates,.cm-site #tickets,.cm-site #community,.cm-site #map-home,.cm-site #sponsors{width:100%}
}
`;
