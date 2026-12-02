/* 03 mobileAuditStyle styles. Keep source order when editing. */
export const mobileAuditStyle = `
.cm-site .cm-headline .meta .pill,.cm-site .cm-headline .meta .cm-status{box-sizing:border-box!important;height:40px!important;min-height:40px!important;max-height:40px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0 10px!important;line-height:1!important;border-radius:999px!important;white-space:nowrap!important}
.cm-site .cm-sponsor>div{display:grid!important;grid-template-columns:minmax(0,1fr)!important;justify-items:center!important;gap:3px!important;width:100%!important;min-width:0;text-align:center}
.cm-site .cm-sponsor b,.cm-site .cm-sponsor small{display:block!important;max-width:100%;overflow-wrap:anywhere;text-align:center}

@media(max-width:720px){
 .cm-site .cm-social-avatar:not(:has(img)){font-size:0!important}
 .cm-site .cm-social-avatar:not(:has(img))::after{content:"＋";font-size:20px;line-height:1}
 .cm-site .cm-street-row{min-height:44px!important}
}

@media(max-width:720px){
  .cm-site .cm-feed-link{height:auto!important;min-height:44px}
  .cm-site .cm-social-avatar{font-size:9px!important;line-height:1.1;white-space:normal!important;text-align:center;padding:2px}
}
`;
