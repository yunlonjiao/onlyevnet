/* 08 boardStyle styles. */
export const boardStyle=`
/* skeleton: a pinboard. Home sections are stickers taped to a two-column board and tilted a little; full pages span the whole board */
.bd-board{columns:2 440px;column-gap:36px;width:min(1120px,calc(100% - 40px));margin:26px auto 0}
.bd-board>.section,.bd-board>.updates-strip{display:block;break-inside:avoid;width:auto!important;margin:0 0 40px!important;box-sizing:border-box}
.bd-board>.oe-page-view{column-span:all;margin:34px 0!important;transform:none!important}
.bd-board>.section:nth-of-type(3n+1){transform:rotate(-.7deg)}
.bd-board>.section:nth-of-type(3n+2){transform:rotate(.6deg)}
.bd-board>.section:nth-of-type(3n){transform:rotate(-.3deg)}
.bd-board>.section:not(.oe-page-view){background:linear-gradient(90deg,transparent calc(50% - 46px),color-mix(in srgb,var(--bd-accent) 34%,transparent) calc(50% - 46px),color-mix(in srgb,var(--bd-accent) 34%,transparent) calc(50% + 46px),transparent calc(50% + 46px)) top/100% 18px no-repeat,var(--bd-paper)}
.bd-board .featured-activity-grid,.bd-board .ticket-grid{grid-template-columns:1fr}
.bd-board .lineup-strip{justify-content:center}
@media(max-width:820px){.bd-board{columns:1;width:calc(100% - 22px)}.bd-board>.section{transform:none!important}}
`;
