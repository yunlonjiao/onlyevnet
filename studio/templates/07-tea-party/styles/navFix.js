/* 07 navigation fixes: mobile layout, legacy grid, center alignment. */
export const navFix = `@media(max-width:820px){.tp-site .nav .links a,.tp-site .nav .brand a{min-height:44px;display:inline-flex;align-items:center}
}
.tp-site.tp-nav-last .nav .wrap{display:grid;grid-template-columns:1fr auto 1fr;grid-template-areas:"side brand action" "links links links";align-items:center;justify-content:normal;gap:8px 18px}
.tp-site.tp-nav-last .nav .brand{grid-area:brand;justify-self:center;margin:0;flex:none;max-width:none;overflow:visible;text-overflow:clip;white-space:normal}
.tp-site.tp-nav-last .nav .links{grid-area:links;position:static;left:auto;transform:none;order:0;flex:none;width:100%;display:flex;justify-content:center;gap:0;margin:0;padding:0;border-top:1px solid var(--tp-line);border-radius:0;white-space:normal;overflow:visible}
html body .tp-site .nav .links{justify-content:center;margin-left:0;margin-right:0}
`;
