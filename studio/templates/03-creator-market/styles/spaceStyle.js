/* 03 spaceStyle styles. Keep source order when editing. */
export const spaceStyle=`
/* spotlight: tiles no longer stretch to the height of the carousel */
.cm-site .spotlight-feature{min-height:330px}
.cm-site .cm-cols{padding-top:26px}
.cm-site .spotlight-six{align-content:start;gap:16px 14px}
/* creator space: every circle is a profile card with a cover strip and an avatar that overlaps it */
.cm-site [data-directory-grid="booths"]{grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:22px;margin-top:24px}
.cm-site [data-directory-grid="products"]{grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px 16px;margin-top:24px}
.cm-booth{display:block;position:relative;padding:0;overflow:hidden;border-radius:14px}
.cm-booth:before{content:"";display:block;height:78px;background:linear-gradient(120deg,var(--secondary),#fbc6df)}
.cm-booth-face{position:absolute;left:20px;top:40px;flex:none;width:76px;height:76px;border:4px solid #fff;box-shadow:0 2px 10px #0000002e}
.cm-booth-body{padding:50px 20px 20px;gap:6px}
.cm-booth-top{justify-content:space-between}
.cm-booth p{margin:4px 0 8px;min-height:42px}
.cm-booth footer{margin-top:8px;padding-top:12px;border-top:1px solid var(--cm-line);justify-content:space-between;align-items:center}
.cm-site .community{grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}
.cm-site .oe-page-view>.wrap{padding-top:10px;padding-bottom:70px}
@media(max-width:700px){.cm-site .spotlight-feature{min-height:260px}.cm-site [data-directory-grid="booths"]{grid-template-columns:1fr}}
`;
