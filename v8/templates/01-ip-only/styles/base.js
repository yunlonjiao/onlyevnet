/* 01 base styles. Keep source order when editing. */
export const baseStyle = `
/* hero pills share one box model */
.hero .meta .pill{
  display:inline-flex;
  align-items:center;
  justify-content:center;
}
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
body{
  margin:0;
  background:var(--paper);
  color:var(--ink);
  font-family:Inter,"Noto Sans SC","Microsoft YaHei",system-ui,sans-serif;
  overflow-x:hidden;
}
a{
  text-decoration:none;
  color:inherit;
}
.wrap{
  width:min(1180px,calc(100% - 32px));
  margin:auto;
}
.ey{
  font-size:11px;
  font-weight:950;
  letter-spacing:.17em;
  text-transform:uppercase;
}
.pill{
  display:inline-flex;
  border:2px solid var(--ink);
  background:var(--panel);
  border-radius:999px;
  padding:8px 12px;
  font-size:12px;
  font-weight:900;
}
.btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  border:2px solid var(--ink);
  border-radius:999px;
  padding:11px 16px;
  background:var(--accent);
  font-weight:950;
  box-shadow:4px 4px 0 var(--ink);
  transition:.2s;
}
.btn:hover{
  transform:translate(-2px,-2px);
}
.loader{
  --entry-accent:var(--primary);
  position:fixed;
  inset:0;
  z-index:999;
  background:linear-gradient(145deg,color-mix(in srgb,var(--entry-accent) 86%,var(--ink)),var(--entry-accent));
  display:grid;
  place-items:center;
  transition:opacity .5s,visibility .5s;
  padding:24px;
}
.loader.hide{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
}
.gate{
  position:relative;
  width:min(92vw,980px);
  height:min(48vw,390px);
  min-height:260px;
  display:grid;
  grid-template-columns:minmax(0,1fr) 245px;
  filter:drop-shadow(18px 18px 0 rgba(23,21,27,.92));
  isolation:isolate;
}
.ticket-half{
  position:relative;
  background:var(--paper);
  border:3px solid var(--ink);
  overflow:hidden;
}
.ticket-half.left{
  border-radius:28px 0 0 28px;
  border-right:2px dashed var(--ink);
  padding:30px 34px;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.48)),radial-gradient(circle at 82% 20%,color-mix(in srgb,var(--secondary) 22%,transparent) 0 18%,transparent 19%),repeating-linear-gradient(135deg,transparent 0 18px,color-mix(in srgb,var(--entry-accent) 8%,transparent) 18px 19px),var(--paper);
}
.ticket-half.right{
  border-radius:0 28px 28px 0;
  border-left:0;
  padding:0 22px 24px;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  transform-origin:left center;
  background:linear-gradient(180deg,var(--panel),var(--panel-warm));
}
.ticket-half.left:before,.ticket-half.left:after{
  content:"";
  position:absolute;
  right:-15px;
  width:28px;
  height:28px;
  border:3px solid var(--ink);
  border-radius:50%;
  background:var(--entry-accent);
  z-index:3;
}
.ticket-half.left:before{
  top:-16px;
}
.ticket-half.left:after{
  bottom:-16px;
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
.entry-legend:before{
  content:"";
  width:28px;
  height:2px;
  background:var(--entry-accent);
}
.stub-number{
  font-size:11px;
  font-weight:950;
  font-variant-numeric:tabular-nums;
}
.stub-barcode{
  height:52px;
  border-block:1px solid var(--ink);
  background:repeating-linear-gradient(90deg,var(--ink) 0 2px,transparent 2px 5px,var(--ink) 5px 6px,transparent 6px 9px);
  opacity:.8;
}
.stub-code{
  font-variant-numeric:tabular-nums;
}
.entry-playing .ticket-half.right{
  animation:entryStubTear 1.05s .55s cubic-bezier(.16,.8,.2,1) both;
}
.entry-playing .ticket-half.left{
  animation:entryMainSettle 1.05s .55s cubic-bezier(.16,.8,.2,1) both;
}
.entry-playing .gate{
  animation:entryGateOut .55s 1.55s ease both;
}
.skip{
  position:absolute;
  right:20px;
  bottom:18px;
  border:2px solid var(--ink);
  background:var(--panel);
  border-radius:999px;
  padding:9px 13px;
  font-size:11px;
  font-weight:850;
  z-index:5;
}
.skip[hidden]{
  display:none;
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
.topbar{
  height:34px;
  background:var(--ink);
  color:var(--panel);
  font-size:11px;
}
.topbar .wrap{
  height:100%;
  display:flex;
  align-items:center;
  justify-content:space-between;
}
.social{
  display:flex;
  gap:14px;
}
.nav{
  position:sticky;
  top:0;
  z-index:50;
  background:color-mix(in srgb,var(--paper) 88%,transparent);
  backdrop-filter:blur(16px);
  border-bottom:1px solid var(--line);
}
.nav .wrap{
  height:80px;
  display:flex;
  align-items:center;
  gap:22px;
}
.brand{
  font-weight:950;
}
.brand b{
  display:inline-grid;
  place-items:center;
  width:44px;
  height:44px;
  margin-right:9px;
  border:2px solid var(--ink);
  border-radius:14px;
  background:var(--primary);
  box-shadow:4px 4px 0 var(--ink);
  transform:rotate(-4deg);
}
.links{
  display:flex;
  gap:18px;
  flex:1;
  justify-content:center;
  font-size:16px;
  font-weight:950;
}
.hero{
  position:relative;
  min-height:760px;
  display:flex;
  align-items:center;
  overflow:hidden;
}
.hero:before{
  content:"";
  position:absolute;
  inset:0;
  background:radial-gradient(circle at 82% 27%,color-mix(in srgb,var(--secondary) 75%,transparent) 0 17%,transparent 18%),radial-gradient(circle at 86% 72%,color-mix(in srgb,var(--accent) 80%,transparent) 0 12%,transparent 13%),linear-gradient(135deg,var(--paper),var(--panel) 62%);
}
.hero-grid{
  position:relative;
  display:grid;
  grid-template-columns:1fr 1.05fr;
  gap:28px;
  align-items:center;
}
.hero-copy{
  padding:70px 0;
}
.hero h1{
  font-size:clamp(64px,8.8vw,126px);
  line-height:.82;
  letter-spacing:-.065em;
  margin:12px 0 22px;
}
.hero h1 em{
  font-style:normal;
  color:var(--primary);
  text-shadow:4px 4px 0 var(--ink);
}
.hero p{
  max-width:560px;
  font-size:17px;
  line-height:1.7;
}
.meta{
  display:flex;
  flex-wrap:wrap;
  gap:10px;
  margin-top:24px;
}
.hero-art{
  position:relative;
  min-height:610px;
}
.hero{
  --oe-hero-image-desktop:none;
  --oe-hero-image-mobile:var(--oe-hero-image-desktop);
  --oe-hero-focal-desktop:50% 50%;
  --oe-hero-focal-mobile:50% 50%;
}
.kv{
  position:absolute;
  inset:24px 0 18px 52px;
  border:3px solid var(--ink);
  border-radius:32px;
  background-image:linear-gradient(180deg,transparent,rgba(0,0,0,.26)),var(--oe-hero-image-desktop);
  background-position:center,var(--oe-hero-focal-desktop);
  background-size:cover;
  box-shadow:20px 20px 0 var(--ink);
  overflow:hidden;
}
.kv.empty{
  background-image:linear-gradient(135deg,#f0edf4,#fff6f8);
}
.kv:after{
  content:"主办方上传 KV";
  position:absolute;
  left:18px;
  bottom:18px;
  background:var(--panel);
  border:2px solid var(--ink);
  border-radius:999px;
  padding:7px 11px;
  font-size:11px;
  font-weight:950;
}
.sticker{
  position:absolute;
  z-index:3;
  border:3px solid var(--ink);
  border-radius:18px;
  padding:14px 17px;
  font-weight:950;
  box-shadow:7px 7px 0 var(--ink);
  animation:float 4.5s ease-in-out infinite;
}
.s1{
  right:-8px;
  top:48px;
  background:var(--accent);
  transform:rotate(7deg);
}
.s2{
  left:7px;
  bottom:78px;
  background:var(--secondary);
  transform:rotate(-6deg);
  animation-delay:-1.8s;
}
.s3{
  right:14px;
  bottom:46px;
  background:var(--primary);
  color:var(--panel);
  transform:rotate(4deg);
  animation-delay:-2.7s;
}
@keyframes float{
  50%{
    translate:0 -9px;
  }
}
`;