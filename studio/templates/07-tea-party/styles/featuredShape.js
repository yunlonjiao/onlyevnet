/* 07 featuredShape styles. */
export const featuredShape=`
/* featured plans: dishes on a menu, a round plate picture beside a title and a dotted rule */
.tp-site #participation .featured-activity-grid{grid-template-columns:1fr;gap:0}
.tp-site #participation .featured-activity-grid>.featured-activity-card.featured-activity-card{display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:20px;border:0;border-bottom:3px dotted var(--tp-line);border-radius:0;background:none;box-shadow:none;padding:16px 0;height:auto}
.tp-site #participation .featured-activity-card .featured-activity-media,.tp-site #participation .featured-activity-card .featured-activity-media.is-empty{width:104px;height:104px;min-height:0;aspect-ratio:1;border-radius:50%;overflow:hidden;border:3px solid var(--tp-brown)}
.tp-site #participation .featured-activity-card .featured-activity-media.is-empty span{display:none}
.tp-site #participation .featured-activity-copy{padding:0}


/* Once an activity image is uploaded, do not show the fallback gradient or a gradient card. */
.tp-site #participation .featured-activity-card:has(.featured-activity-media img){background:var(--tp-paper);background-image:none}
.tp-site #participation .featured-activity-media:has(img){background:none}

.tp-site #participation .featured-activity-card .featured-activity-media::after{display:none;content:none;background:none}

/* Featured activity copy: plain black text, no white text, shadow or filters. */
.tp-site #participation .featured-activity-card .featured-activity-copy,
.tp-site #participation .featured-activity-card .featured-activity-copy *{color:#000;text-shadow:none;filter:none;-webkit-text-fill-color:#000}
`;
