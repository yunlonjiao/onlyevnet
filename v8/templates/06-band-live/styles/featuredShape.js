/* 06 featuredShape styles. */
export const featuredShape=`
.bl-site .featured-all-link{border-radius:0!important;background:#111!important;color:#fff!important;border:0!important;box-shadow:none!important}

/* featured plans: numbered text rows like a printed list; no pictures */
.bl-site #participation .featured-activity-grid{grid-template-columns:1fr!important;counter-reset:fa;gap:0}
.bl-site #participation .featured-activity-grid>.featured-activity-card.featured-activity-card{display:grid!important;grid-template-columns:72px minmax(0,1fr)!important;align-items:center;counter-increment:fa;border:0!important;border-bottom:2px solid #111!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding:12px 0!important;height:auto!important}
.bl-site #participation .featured-activity-grid>.featured-activity-card.featured-activity-card:before{content:counter(fa,decimal-leading-zero);font:400 40px Impact,"Arial Black",sans-serif;opacity:.28;position:static;transform:none;width:auto;height:auto;background:none}
.bl-site #participation .featured-activity-card:after{display:none}
.bl-site #participation .featured-activity-card .featured-activity-media{display:none!important}
.bl-site #participation .featured-activity-copy h3,.bl-site #participation .featured-activity-copy b{font-size:clamp(22px,2.6vw,34px)}
.bl-site #updates .updates-list{display:block}
.bl-site #updates .updates-list>a{display:grid!important;grid-template-columns:96px minmax(0,1fr) auto;align-items:center;gap:14px;width:100%;padding:10px 0;border:0;border-bottom:2px solid #111;text-align:left}
`;
