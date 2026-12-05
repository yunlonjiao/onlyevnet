/* 01 entry / memorial-ticket overrides. Loaded last to preserve cascade order. */
export const entryStyle = `
/* v8.34.71 KV memorial ticket */
html[data-oe-template="01-ip-only"] .loader{
  background:linear-gradient(145deg,#cc6f91,#e4a0b7);
}
html[data-oe-template="01-ip-only"] .gate{
  width:min(94vw,980px);
  height:min(52vw,430px);
  min-height:320px;
  display:grid;
  grid-template-columns:minmax(0,1.65fr) minmax(260px,.85fr);
  filter:drop-shadow(16px 16px 0 rgba(23,21,27,.18));
  cursor:pointer;
}
html[data-oe-template="01-ip-only"] .ticket-half{
  background:var(--ticket-paper);
  border:3px solid var(--ink);
  overflow:hidden;
}
html[data-oe-template="01-ip-only"] .ticket-half.left{
  padding:18px;
  border-radius:22px 0 0 22px;
  border-right:2px dashed var(--ink);
}
html[data-oe-template="01-ip-only"] .ticket-half.right{
  border-radius:0 22px 22px 0;
  border-left:0;
  padding:26px 28px 24px;
  display:flex;
  flex-direction:column;
  gap:18px;
  color:var(--ink);
}
html[data-oe-template="01-ip-only"] .ticket-half.left:before,html[data-oe-template="01-ip-only"] .ticket-half.left:after{
  display:none;
}
html[data-oe-template="01-ip-only"] .entry-photo{
  width:100%;
  height:100%;
  min-height:280px;
  border:1px solid rgba(23,21,27,.28);
  background:#ddd center/cover no-repeat;
  box-shadow:inset 0 0 0 10px rgba(255,255,255,.58);
}
html[data-oe-template="01-ip-only"] .entry-ticket-label{
  font-size:9px;
  font-weight:900;
  letter-spacing:.22em;
  color:#6e6965;
  text-transform:uppercase;
}
html[data-oe-template="01-ip-only"] .entry-ticket-title{
  font-size:clamp(28px,3.4vw,44px);
  font-weight:850;
  line-height:.98;
  letter-spacing:-.045em;
  overflow-wrap:anywhere;
}
html[data-oe-template="01-ip-only"] .entry-ticket-subtitle{
  font-size:14px;
  line-height:1.4;
  font-weight:650;
  color:#55504d;
  font-family:Georgia,Times New Roman,serif;
  font-style:italic;
}
html[data-oe-template="01-ip-only"] .entry-ticket-meta{
  display:grid;
  gap:12px;
  margin-top:2px;
}
html[data-oe-template="01-ip-only"] .entry-ticket-meta>div{
  display:grid;
  gap:3px;
}
html[data-oe-template="01-ip-only"] .entry-ticket-meta span{
  font-size:7px;
  font-weight:900;
  letter-spacing:.16em;
  color:#8a837e;
}
html[data-oe-template="01-ip-only"] .entry-ticket-meta b{
  font-size:12px;
  line-height:1.35;
  font-weight:750;
}
html[data-oe-template="01-ip-only"] .stub-barcode{
  margin-top:auto;
  height:54px;
  border:0;
  background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 5px,var(--ink) 5px 6px,transparent 6px 9px);
  opacity:.82;
}
html[data-oe-template="01-ip-only"] .stub-code{
  display:flex;
  justify-content:flex-end;
  align-items:flex-end;
  border-top:1px solid #d5cec8;
  padding-top:14px;
}
html[data-oe-template="01-ip-only"] .stub-number{
  font-size:13px;
  font-weight:900;
  letter-spacing:.12em;
}
html[data-oe-template="01-ip-only"] .gate:focus-visible{
  outline:3px solid var(--ink);
  outline-offset:8px;
}
@media(max-width:700px){
  html[data-oe-template="01-ip-only"] .gate{
    width:min(94vw,560px);
    height:auto;
    min-height:0;
    grid-template-columns:minmax(0,1.45fr) minmax(118px,.75fr);
  }
  html[data-oe-template="01-ip-only"] .ticket-half.left{
    padding:9px;
    min-height:250px;
  }
  html[data-oe-template="01-ip-only"] .entry-photo{
    min-height:230px;
    box-shadow:inset 0 0 0 6px rgba(255,255,255,.55);
  }
  html[data-oe-template="01-ip-only"] .ticket-half.right{
    padding:16px 12px 14px;
    gap:11px;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-label{
    font-size:6px;
    letter-spacing:.12em;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-title{
    font-size:18px;
    line-height:1;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-subtitle{
    font-size:9px;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-meta{
    gap:7px;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-meta span{
    font-size:5px;
  }
  html[data-oe-template="01-ip-only"] .entry-ticket-meta b{
    font-size:8px;
  }
  html[data-oe-template="01-ip-only"] .stub-barcode{
    height:34px;
  }
  html[data-oe-template="01-ip-only"] .stub-code{
    padding-top:8px;
  }
  html[data-oe-template="01-ip-only"] .stub-number{
    font-size:8px;
    letter-spacing:.04em;
  }
}
`;
