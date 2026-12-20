/* 04 listStyle styles. */
export const listStyle=`
/* circle list: each circle is one wide catalogue row with its space number on a block at the left */
.cc-site [data-directory-grid="booths"]{grid-template-columns:1fr;gap:22px;max-width:1000px;margin:26px auto 0}
.cc-site [data-directory-grid="products"]{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:26px 22px;margin-top:26px}
.cc-booth{display:grid;grid-template-columns:128px 112px minmax(0,1fr) auto;align-items:center;gap:24px;padding:0 26px 0 0;overflow:hidden}
.cc-booth-space{position:static;align-self:stretch;display:grid;place-items:center;background:var(--cc-ink);border-radius:0}
.cc-booth .booth-no{background:none;font-size:30px;padding:0;letter-spacing:.06em;border-radius:0}
.cc-booth-cut{margin:16px 0;width:112px}
.cc-booth-info{margin:0;padding:16px 0}
.cc-booth-info h3{font-size:22px}
.cc-booth-info p{font-size:14px;margin-top:6px}
.cc-booth footer{margin:0;flex-direction:column;align-items:stretch;gap:8px}
.cc-booth footer button{text-align:center;white-space:nowrap}
.cc-site .oe-page-view>.wrap{padding-bottom:80px}
@media(max-width:760px){.cc-booth{grid-template-columns:84px minmax(0,1fr);gap:14px;padding:0 14px 0 0}.cc-booth-space{grid-row:span 3;min-height:84px}.cc-booth .booth-no{font-size:20px}.cc-booth-cut{display:none}.cc-booth-info{padding:12px 0 0}.cc-booth footer{flex-direction:row;flex-wrap:wrap;padding-bottom:12px}}
`;
