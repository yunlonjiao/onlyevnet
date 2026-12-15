/* 07 featuredShape styles. */
export const featuredShape=`
/* featured plans: dishes on a menu, a round plate picture beside a title and a dotted rule */
.tp-site #participation .featured-activity-grid{grid-template-columns:1fr!important;gap:0}
.tp-site #participation .featured-activity-grid>.featured-activity-card.featured-activity-card{display:grid!important;grid-template-columns:104px minmax(0,1fr)!important;align-items:center;gap:20px;border:0!important;border-bottom:3px dotted var(--tp-line)!important;border-radius:0;background:none!important;box-shadow:none;padding:16px 0!important;height:auto!important}
.tp-site #participation .featured-activity-card .featured-activity-media,.tp-site #participation .featured-activity-card .featured-activity-media.is-empty{width:104px!important;height:104px!important;min-height:0!important;aspect-ratio:1!important;border-radius:50%;overflow:hidden;border:3px solid var(--tp-brown)!important}
.tp-site #participation .featured-activity-card .featured-activity-media.is-empty span{display:none}
.tp-site #participation .featured-activity-copy{padding:0!important}


/* Once an activity image is uploaded, do not show the fallback gradient or a gradient card. */
.tp-site #participation .featured-activity-card:has(.featured-activity-media img){background:var(--tp-paper)!important;background-image:none!important}
.tp-site #participation .featured-activity-media:has(img){background:none!important}

.tp-site #participation .featured-activity-card .featured-activity-media::after{display:none!important;content:none!important;background:none!important}

/* Featured activity copy: plain black text, no white text, shadow or filters. */
.tp-site #participation .featured-activity-card .featured-activity-copy,
.tp-site #participation .featured-activity-card .featured-activity-copy *{color:#000!important;text-shadow:none!important;filter:none!important;-webkit-text-fill-color:#000!important}
`;
