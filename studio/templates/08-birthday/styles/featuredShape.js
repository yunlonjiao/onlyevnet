/* 08 featuredShape styles. */
export const featuredShape=`
/* featured plans: polaroids pinned to the board, tilted a little */
.bd-site #participation .featured-activity-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 18px}
.bd-site #participation .featured-activity-card{background:#fff;border:0;border-radius:6px;padding:12px 12px 16px;box-shadow:0 8px 18px #5a3d3a26;transform:rotate(-1.6deg)}
.bd-site #participation .featured-activity-card:nth-child(even){transform:rotate(1.4deg)}
.bd-site #participation .featured-activity-card .featured-activity-media,.bd-site #participation .featured-activity-card .featured-activity-media.is-empty{aspect-ratio:1;height:auto;min-height:0;border-radius:3px}
.bd-site #participation .featured-activity-copy{padding:12px 4px 0}
@media(max-width:560px){.bd-site #participation .featured-activity-grid{grid-template-columns:1fr}}
`;
