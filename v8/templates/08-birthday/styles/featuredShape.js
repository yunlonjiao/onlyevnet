/* 08 featuredShape styles. */
export const featuredShape=`
/* featured plans: polaroids pinned to the board, tilted a little */
.bd-site #participation .featured-activity-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:22px 18px}
.bd-site #participation .featured-activity-card{background:#fff!important;border:0!important;border-radius:6px!important;padding:12px 12px 16px!important;box-shadow:0 8px 18px #5a3d3a26!important;transform:rotate(-1.6deg)}
.bd-site #participation .featured-activity-card:nth-child(even){transform:rotate(1.4deg)}
.bd-site #participation .featured-activity-card .featured-activity-media,.bd-site #participation .featured-activity-card .featured-activity-media.is-empty{aspect-ratio:1!important;height:auto!important;min-height:0!important;border-radius:3px!important}
.bd-site #participation .featured-activity-copy{padding:12px 4px 0!important}
@media(max-width:560px){.bd-site #participation .featured-activity-grid{grid-template-columns:1fr!important}}
`;
