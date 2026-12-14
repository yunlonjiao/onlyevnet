/* 04 fullBookStyle styles. */
export const fullBookStyle=`
@media(max-width:760px){
 .cc-site .cb-transit-empty{min-height:104px!important;margin-bottom:6px!important}
 .cc-site .cb-traffic-copy{font-size:11px!important;line-height:1.55!important}
 .cc-site .cb-transit{max-height:46%!important}
}
/* 手机端单页固定书高：内容超出时页内滚动，绝不撑出书外 */
.cc-site .cb-book.is-single{height:calc(var(--cc-page-w) * 1.3889)!important;aspect-ratio:auto!important}
.cc-site .cb-book.is-single .cb-page{height:100%!important;max-height:100%!important;overflow-y:auto!important;overflow-x:hidden!important;padding-bottom:64px!important}
.cc-site .cb-book.is-single .cb-folio{display:none!important}

.cc-site .cb-book.is-single .cb-page.has-scroll{padding-bottom:72px!important}

/* 封底：像封面一样单页居中，不再左右各一半 */
.cc-site .cb-book.is-end{grid-template-columns:1fr!important;width:var(--cc-page-w)!important;max-width:var(--cc-page-w)!important;margin:0 auto!important;aspect-ratio:.72!important}
.cc-site .cb-book.is-end .cb-blank{display:none!important}
.cc-site .cb-book.is-end .cb-page{border-radius:12px}
.cc-site .cb-buy.cb-nav{margin-top:8px;align-self:flex-start}
/* 书籍下方的信息条：活动状态 / 日期 / 城市 / 场馆 / 标语 */
.cc-site .cb-infobar{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;margin:0 auto 10px;max-width:min(900px,92vw);font-size:12px;font-weight:700;color:#5b4a3a;text-align:center}
.cc-site .cb-infobar i{font-style:normal;opacity:.45}
/* 社团/制品卡片不再被拉长：图片区固定比例，按内容排列 */
.cc-site .cb-cuts{align-content:start!important;grid-template-rows:none!important;grid-auto-rows:auto!important}
.cc-site .cb-cut-art{aspect-ratio:1/1;flex:0 0 auto!important;max-height:none!important}
.cc-site .cb-works{align-content:start!important;grid-template-rows:none!important;grid-auto-rows:auto!important}
.cc-site .cb-work-art{aspect-ratio:1/1;flex:0 0 auto!important}
/* 留白页 */
.cc-site .cb-blank-note{flex:1;display:grid;place-items:center;font-size:12px;letter-spacing:.3em;opacity:.35}
/* 入场与须知：去掉白底，只用细线分隔 */
.cc-site .cb-rules article{background:transparent!important;border:1px solid #2b1f4733!important;border-radius:8px;padding:8px 12px!important}
/* 社团 9 个/页：卡片更紧凑 */
.cc-site .cb-cuts{gap:8px!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;grid-template-rows:none!important}
.cc-site .cb-cut{padding:5px!important;gap:2px!important}
.cc-site .cb-cut b{font-size:12px!important}.cc-site .cb-cut small{font-size:10px!important}
/* 制品 16 个/页：4 列更紧凑 */
.cc-site .cb-works{gap:8px!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-template-rows:none!important}
.cc-site .cb-work b{font-size:12px!important}.cc-site .cb-work small{font-size:10px!important}
/* 交通到达：图在上、文字在下 */
.cc-site .cb-transit{min-height:0!important;flex:0 0 auto!important;max-height:52%}
.cc-site .cb-traffic-copy{font-size:12px!important;line-height:1.7!important}
.cc-site .cb-transit-empty{flex:0 0 auto;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;border:2px dashed #2b1f4733;border-radius:10px;opacity:.7;margin-bottom:10px}
.cc-site .cb-transit-empty b{font-size:14px}.cc-site .cb-transit-empty span{font-size:12px}
/* 封面补充活动信息 */
/* 书本在页面里居中：把路由锚点从栅格里拿出去，否则它会占掉一半行高 */
.cc-site #catalogue{position:relative}
.cc-site #map-home{position:absolute!important;top:0;left:0;width:1px;height:1px;overflow:hidden;display:block!important}
/* 04 是整屏书画：去掉 01 核心样式留在手机端的底部 dock 内边距，避免页面多出上下条 */
body{padding-bottom:0!important;background:#e3d4b8!important}
html{background:#e3d4b8}
@media(max-width:560px){body{padding-bottom:0!important}}
.cc-site{--cc-page-w:min(520px,94vw);--cc-desk-grain:repeating-linear-gradient(92deg,#00000008 0 2px,transparent 2px 9px);background-image:var(--cc-desk-grain),radial-gradient(120% 90% at 50% 6%,#f5ead6 0%,#dfcaa9 44%,#b99f80 100%);background-attachment:fixed}
.cc-site .cc-catalogue{padding:0!important;min-height:100dvh;display:grid;place-items:center}
.cc-site .cc-catalogue>.wrap{max-width:none!important;width:100%!important;padding:0!important;margin:0!important}
.cc-site .cb-stage{max-width:none!important;width:min(calc(var(--cc-page-w) * 2),96vw)!important;height:auto!important;perspective:2400px}
.cc-site .cb-book{height:auto!important;min-height:0!important;aspect-ratio:1.44}
.cc-site .cb-book.is-single{width:var(--cc-page-w)!important;max-width:none!important;aspect-ratio:.72}
.cc-site .cb-page{padding:clamp(18px,2vw,32px) clamp(18px,2vw,32px) clamp(42px,4vw,52px)!important}
.cc-site .cb-controls{position:fixed!important;left:50%!important;bottom:14px!important;transform:translateX(-50%)!important;z-index:30;margin:0!important;padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.82);backdrop-filter:blur(6px)}
.cc-site .cb-page{box-shadow:0 12px 28px #2b1f4726}
.cc-site .cb-page.cb-blank{box-shadow:none;background:transparent!important}
.cc-site .cb-page.left{box-shadow:inset -22px 0 24px -20px #2b1f4733,0 12px 28px #2b1f4726}
.cc-site .cb-page.right{box-shadow:inset 22px 0 24px -20px #2b1f4733,0 12px 28px #2b1f4726}
.cc-site .cb-cover{box-shadow:none}
.cc-site .cb-leaf-face{box-shadow:none}
.cc-site .cb-book.is-closed{cursor:pointer}
.cc-site .oe-book-closed .cb-controls{display:none!important}
.cc-site .cb-kind-cover .cb-cover::after{content:'点击翻开 · CLICK TO OPEN';position:absolute;top:58px;left:32px;font-size:11px;font-weight:800;letter-spacing:.22em;opacity:.72;white-space:nowrap}
.cc-site .loader.cc-entry{display:none!important}

/* Closed book is a single cover page; do not keep the hidden left page in layout. */
.cc-site .cb-book.is-closed{grid-template-columns:1fr!important;width:var(--cc-page-w)!important;max-width:var(--cc-page-w)!important;margin:0 auto!important;transform:none!important;aspect-ratio:.72!important}
.cc-site .cb-book.is-closed .cb-page.left{display:none!important}

/* The closed catalogue stage should match the single-page book width. */
.cc-site .cb-stage:has(.cb-book.is-closed){width:var(--cc-page-w)!important;max-width:var(--cc-page-w)!important;margin-left:auto!important;margin-right:auto!important}

/* Cover page must not darken the uploaded artwork with a spine inset shadow. */
.cc-site .cb-page.cb-kind-cover.right{box-shadow:0 12px 28px #2b1f4726!important}


/* Keep every catalogue page inside the fixed book height, even with portrait map images. */
.cc-site .cb-book{grid-template-rows:minmax(0,1fr)}
.cc-site .cb-page{min-height:0;height:100%;overflow:hidden}
.cc-site .cb-map{min-height:0;overflow:hidden}
.cc-site .cb-map img{min-height:0;max-height:100%}
`;
