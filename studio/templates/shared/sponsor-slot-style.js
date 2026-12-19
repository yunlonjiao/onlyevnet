export const sponsorSlotStyle=`
/* Sponsor logo slot: filled and empty states share the exact same footprint on 05-08. */
html[data-oe-template="05-live-poster"] .sponsor-logo,html[data-oe-template="06-band-live"] .sponsor-logo,html[data-oe-template="07-tea-party"] .sponsor-logo,html[data-oe-template="08-birthday"] .sponsor-logo{width:120px;height:120px;flex:0 0 120px;display:flex;align-items:center;justify-content:center;padding:0}
html[data-oe-template="05-live-poster"] .sponsor-logo img,html[data-oe-template="06-band-live"] .sponsor-logo img,html[data-oe-template="07-tea-party"] .sponsor-logo img,html[data-oe-template="08-birthday"] .sponsor-logo img{display:block;width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain}

/* Sponsor card order: logo/image on top, name below. */
html[data-oe-template="05-live-poster"] .ls-sponsor,html[data-oe-template="06-band-live"] .bl-sponsor,html[data-oe-template="07-tea-party"] .tp-sponsor{flex-direction:column;align-items:center;text-align:center}
`;