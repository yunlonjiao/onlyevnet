export const mobileFixesStyle = `
@media(max-width:720px){html[data-oe-template] :is(#booths .booth-grid,.booth-directory-grid,.product-directory-grid,.lineup-grid,.sponsor-grid){grid-template-columns:var(--oe-mobile-grid-columns,repeat(2,minmax(0,1fr)))}}
@media(max-width:820px), (pointer:coarse) {
  html[data-oe-template] .mobile-dock a { min-width:44px }
}
`;
