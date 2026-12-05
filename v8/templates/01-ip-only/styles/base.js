/* 01 base overrides. Shared foundation is imported by styles.js. */
export const baseStyle = `
@media(max-width:720px){
  .hero .meta .pill{
    min-height:44px;
    min-width:44px;
    padding-top:10px;
    padding-bottom:10px;
  }
}
/* narrow dock fits five items */
@media(max-width:480px){
}
:root{
  --primary:#ff5f91;
  --secondary:#59d4ff;
  --accent:#ffe45c;
  --ink:#17151b;
  --paper:#fffaf7;
  --panel:#fff;
  --radius:18px;
  --gap:18px;
  --section:82px;
  --muted:#756d75;
  --line:#eadfe7;
  --line-strong:#bfb5bd;
  --soft:#f3f1f4;
  --soft-text:#8b8187;
  --panel-soft:#faf8fb;
  --panel-warm:#fff8fb;
  --ticket-paper:#f7f3eb;
}
.stub-code{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  font-size:10px;
  font-weight:850;
  letter-spacing:.12em;
  text-transform:uppercase;
}
@keyframes entryStubTear{
  0%,36%{
    transform:none;
    opacity:1;
  }
  52%{
    transform:translateX(10px) rotate(.5deg);
  }
  100%{
    transform:translateX(34vw) rotate(8deg);
    opacity:0;
  }
}
@keyframes entryMainSettle{
  0%,44%{
    transform:none;
  }
  58%{
    transform:translateX(-4px) rotate(-.35deg);
  }
  100%{
    transform:translateX(-1.5vw) rotate(-1deg);
  }
}
@keyframes entryGateOut{
  to{
    transform:scale(.965);
    opacity:0;
  }
}
@media(max-width:700px){
  .loader{
    padding:14px;
  }
  .gate{
    width:min(94vw,560px);
    height:auto;
    min-height:0;
    grid-template-columns:minmax(0,1fr) 104px;
    filter:drop-shadow(10px 10px 0 rgba(23,21,27,.9));
  }
  .ticket-half.left{
    min-height:250px;
    padding:20px 17px;
  }
  .ticket-half.right{
    padding:0 10px 16px;
  }
  .stub-barcode{
    height:34px;
  }
  .stub-code{
    font-size:7px;
    display:grid;
    gap:2px;
  }
  .stub-number{
    font-size:8px;
  }
  .skip{
    right:10px;
    bottom:10px;
    padding:7px 9px;
    font-size:9px;
  }
}
@keyframes float{
  50%{
    translate:0 -9px;
  }
}
`;
