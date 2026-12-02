/* 03 layoutStyle styles. Keep source order when editing. */
export const layoutStyle=`
/* ===== 首页骨架：banner 只放主视觉，信息移到标题带，场地图进主栏 ===== */
.cm-site .hero{min-height:0!important;padding:0!important;background:#fff}
.cm-site .hero .wrap{max-width:none!important;padding:0!important}
.cm-site .hero .hero-art{width:100%!important;max-width:none!important;aspect-ratio:21/8;min-height:240px;border-radius:0!important;overflow:hidden;position:relative;background:linear-gradient(120deg,var(--secondary),#ded4f4 45%,#fbc6df)}
.cm-site .hero .kv{position:absolute;inset:0;background-size:cover;background-position:center;border:0!important}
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
.cm-tile small{font-size:11px;color:var(--cm-soft);padding:2px 10px 10px}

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
 .cm-site .loader .entry-photo{background-size:cover!important;background-repeat:no-repeat!important;background-color:#0b0f16!important}
 .cm-site .loader .entry-photo::after{background:linear-gradient(180deg,rgba(8,12,20,.02),rgba(8,12,20,.85))}
 .cm-site .loader .cm-entry-info{display:none!important}
/* 开屏：真正的全屏铺满（去掉核心的 24px 内边距与卡片宽度限制） */
.cm-site .loader.cm-entry{padding:0!important}
.cm-site .loader .cm-entry-gate{width:100%!important;height:100%!important;max-width:none!important;position:fixed!important;inset:0!important}
.cm-site .loader .entry-photo{aspect-ratio:auto!important;border:0!important;border-radius:0!important;background-size:cover!important;background-position:center!important}
/* banner 上不要出现活动名 */
.cm-site .hero .cm-kv-fallback{display:none!important}
/* 购票按钮：只有拿到真实链接才显示 */
.cm-site .nav .wrap>.btn{display:inline-flex}
.cm-site .nav .wrap>.btn[href="#"],.cm-site .nav .wrap>.btn:not([href]){display:none}
/* 入场票：礼品图收小、多行文案保留换行 */
.cm-site #tickets .ticket-gift-image img{max-width:72px;max-height:72px;border-radius:10px}
.cm-site #tickets .gift,.cm-site #tickets .gift span,.cm-site #tickets small{white-space:pre-line}
/* 推荐制品：卡片结构统一，图片区固定比例，文字不抖 */
.cm-site .cm-tile{height:100%}
.cm-site .cm-tile-art{aspect-ratio:auto;min-height:0;flex:1 1 auto}
.cm-site .cm-tile-ph{width:100%;height:100%;display:grid;place-items:center;font-size:12px;letter-spacing:.08em;border-radius:0}
.cm-site .cm-tile b{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.cm-site .cm-tile small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* 街道卡：按常规街道宣传图比例固定 */
.cm-site .cm-street-card{height:auto;aspect-ratio:4/3;max-width:none}
.cm-site .cm-market-grid{align-items:start}
.cm-site .cm-market-right{aspect-ratio:2/1!important;height:auto!important;grid-template-rows:repeat(2,minmax(0,1fr))!important;grid-auto-rows:minmax(0,1fr)!important}
/* 摊位卡上的街道名：小号、靠上 */
.cm-site .cm-booth-street{display:block;font-size:12px;font-weight:800;color:var(--cm-accent);letter-spacing:.02em;margin:0 0 2px}
 .cm-site .loader .skip{top:14px;right:14px;bottom:auto;left:auto;padding:8px 14px;font-size:12px;border:0;background:#00000059;color:#fff;backdrop-filter:blur(6px)}
 .cm-site .nav .links{justify-content:flex-start;margin-left:0}
 .cm-site .hero .hero-art{aspect-ratio:16/9;min-height:180px}
 .cm-site .cm-headline .wrap{flex-direction:column;align-items:flex-start;gap:10px}
 .cm-site .cm-headline .meta{justify-content:flex-start}
 .cm-site .cm-market-right{grid-template-columns:repeat(2,minmax(0,1fr))}
 .cm-street-card{padding:18px}
}
`;
