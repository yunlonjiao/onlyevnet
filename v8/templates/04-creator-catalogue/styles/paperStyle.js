/* 04 paperStyle styles. */
export const paperStyle=`
.cc-site{--primary:var(--primary);--secondary:var(--cc-cyan);--cc-night:#cfc2a9;--cc-night-2:#bfb095;--cc-pink:var(--primary);--cc-lilac:#d8c9a8;--cc-cyan:var(--cc-cyan);--cc-cream:#fbf6ea;--cc-ink:#2a2622;--cc-line:#2a262226;color:var(--cc-ink);font-family:"Noto Serif SC","Songti SC","Source Han Serif SC",serif;
 background:repeating-linear-gradient(90deg,#ffffff08 0 2px,transparent 2px 7px),radial-gradient(circle at 50% 0,#e4d9c3,transparent 70%),var(--cc-night)}
.cc-site .nav{background:#2a2622;border-bottom:3px solid var(--cc-pink);height:48px}
.cc-site .brand:before{content:"■ ";color:var(--cc-pink)}
.cc-site .nav .wrap>.btn{background:var(--cc-pink);color:#fff;box-shadow:none;border-radius:3px}
.cc-site .cc-catalogue{padding:30px 0 10px}
.cc-site .cb-page{background-color:var(--cc-cream);background-image:linear-gradient(#2a262210 1px,transparent 1px);background-size:100% 26px;box-shadow:0 14px 34px #3a2c1a55}
.cc-site .cb-page.left{box-shadow:inset -22px 0 26px -20px #2a262255,0 14px 34px #3a2c1a55}
.cc-site .cb-page.right{box-shadow:inset 22px 0 26px -20px #2a262255,0 14px 34px #3a2c1a55}
.cc-site .cb-page-head small,.cc-site .cb-contents span{color:var(--cc-pink)}
.cc-site .cb-contents i{color:var(--cc-cyan)}
.cc-site .cb-page-head{border-bottom:2px solid var(--cc-ink)}
.cc-site .cb-cover{background-color:#7d2a1e;background-image:linear-gradient(160deg,#9a3a28,#6e2418);color:#fbf6ea}
.cc-site .cb-cover.has-art:after{background:linear-gradient(transparent 55%,#2a2622d9)}
.cc-site .cb-cover h1{-webkit-text-stroke:0;text-shadow:none;font-family:inherit;letter-spacing:.02em}
.cc-site .cb-cover-badge{background:#fbf6ea;color:var(--cc-ink);border-radius:2px;box-shadow:none;border:1px solid var(--cc-ink)}
.cc-site .cb-cover-star{color:#fbf6ea;text-shadow:none}
.cc-site .cb-ribbon{background:var(--cc-pink)}
.cc-site .cb-bubble p,.cc-site .cb-cut,.cc-site .cb-news-item,.cc-site .cb-ticket,.cc-site .cc-site .cb-social,.cc-site .cb-sponsor{box-shadow:none;border-color:var(--cc-ink);border-radius:3px}
.cc-site .cb-avatar,.cc-site .cb-news-no,.cc-site .cb-ticket-stub{background:var(--cc-pink);color:#fff;border-color:var(--cc-ink)}
.cc-site .cb-buy{background:var(--cc-ink);box-shadow:none;border-radius:3px}
.cc-site .cb-space{background:var(--cc-ink);color:#fbf6ea}
.cc-site .cb-controls button{background:var(--cc-cream);color:var(--cc-ink);border:2px solid var(--cc-ink)}
.cc-site .cb-controls span{color:var(--cc-ink)}
.cc-site .head .ey,.cc-site .section-back{color:var(--cc-pink)!important}
.cc-site .section-back{border-color:var(--cc-ink);color:var(--cc-ink)!important}
.cc-site .oe-page-view{color:var(--cc-ink)}
.cc-site .footer{background:#2a2622;color:#d8ccb4}
.cc-site .footer-brand h2{-webkit-text-stroke:0;text-shadow:none;color:#fbf6ea}
.cc-site .footer-grid b{color:#e8a08f}
/* closed booklet: the cover stands alone and centred, then the book slides open */
.cc-site .cb-book{transition:transform .6s cubic-bezier(.3,.7,.2,1)}
.cc-site .cb-book.is-closed{transform:translateX(-25%)}
.cc-site .cb-book.is-closed .cb-page.left{visibility:hidden}
.cc-site .cb-book.is-end .cb-page.left{transform:translateX(50%)}
.cc-site .cb-stage:has(.is-closed) .cb-ribbon,.cc-site .cb-stage:has(.is-end) .cb-ribbon{display:none}
/* entry */
.cc-site .loader.cc-entry{background:radial-gradient(circle at 50% 40%,#e4d9c3,#bfb095 75%)!important}
.cc-entry-page{background-color:var(--cc-cream);background-image:linear-gradient(#2a262210 1px,transparent 1px);background-size:100% 24px;box-shadow:0 24px 50px #3a2c1a66}
.cc-entry-kicker,.cc-entry-hint{color:var(--cc-pink)}.cc-entry-page .entry-ticket-subtitle{color:var(--cc-cyan)}
.cc-entry-cover{border:0;background:#7d2a1e;box-shadow:0 24px 50px #3a2c1a66,inset 10px 0 18px -10px #0006}
.cc-site .cc-entry-photo{background-color:#7d2a1e;background-image:linear-gradient(160deg,#9a3a28,#6e2418)}
.cc-entry-cover-title{-webkit-text-stroke:0;text-shadow:none}
.cc-site .loader .skip{background:#fbf6ea;color:var(--cc-ink);border-color:var(--cc-ink);border-radius:3px}
@media(max-width:760px){.cc-site .cb-book.is-closed{transform:none}.cc-site .cb-book.is-end .cb-page.left{transform:none}.cc-site .cb-ribbon{display:none}.cc-site .brand{font-size:14px}}
`;
