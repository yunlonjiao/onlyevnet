export const homeStyle = `
.quick{

  padding:42px 0;
}
.quick-grid{

  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  gap:var(--gap);
}
.quick-card{

  min-height:150px;
  border:2px solid var(--ink);
  border-radius:var(--radius);
  background:var(--panel);
  padding:18px;
  display:flex;
  flex-direction:column;
  justify-content:space-between;
  box-shadow:6px 6px 0 color-mix(in srgb,var(--primary) 25%,transparent);
  transition:.2s;
}
.quick-card:hover{

  transform:translateY(-5px) rotate(-.4deg);
}
.quick-card b{

  font-size:21px;
}
.section{

  padding:var(--section) 0;
}
.orbit-host{

  position:relative;
}
.section.alt{

  background:var(--panel);
}
.head{

  display:flex;
  align-items:end;
  justify-content:space-between;
  gap:20px;
  margin-bottom:24px;
}
.head h2{

  font-size:clamp(42px,6vw,76px);
  line-height:.9;
  letter-spacing:-.05em;
  margin:0;
}
.section-no{

  border:2px solid var(--ink);
  border-radius:999px;
  background:var(--panel);
  padding:8px 12px;
  font-size:11px;
  font-weight:950;
}
.ticket-grid{

  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:var(--gap);
}
.ticket{

  position:relative;
  border:2px solid var(--ink);
  border-radius:var(--radius);
  background:var(--panel);
  padding:22px;
  box-shadow:7px 7px 0 color-mix(in srgb,var(--primary) 22%,transparent);
}
.ticket:before{

  content:"";
  position:absolute;
  left:16px;
  right:16px;
  top:74px;
  border-top:2px dashed var(--line-strong);
}
.ticket h3{

  margin:0 0 26px;
  font-size:22px;
}
.price{

  font-size:44px;
  font-weight:950;
  color:var(--primary);
  letter-spacing:-.05em;
}
.gift{

  margin-top:18px;
  line-height:1.7;
  white-space:pre-line;
}
.ticket small{

  display:block;
  color:var(--muted);
  margin-top:10px;
}
.ticket-actions{

  display:flex;
  justify-content:flex-end;
  margin-top:20px;
}
.specials{

  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:var(--gap);
}
.special{

  border:2px solid var(--ink);
  border-radius:var(--radius);
  padding:20px;
  background:var(--panel);
  min-height:250px;
  position:relative;
  overflow:hidden;
}
.special:after{

  content:"";
  position:absolute;
  width:150px;
  height:150px;
  border:2px solid var(--ink);
  border-radius:50%;
  right:-36px;
  bottom:-44px;
  background:var(--tone);
  opacity:.75;
}
.special h3{

  font-size:28px;
  margin:8px 0;
}
.stamp{

  display:inline-grid;
  place-items:center;
  width:64px;
  height:64px;
  border:3px solid var(--ink);
  border-radius:50%;
  font-size:12px;
  font-weight:950;
  transform:rotate(-12deg);
  background:var(--tone);
}
.special.seen .stamp{

  animation:stamp .42s cubic-bezier(.1,.8,.2,1) both;
}
@keyframes stamp{
0%{

    transform:scale(2) rotate(-12deg);
    opacity:0;
  }
100%{

    transform:scale(1) rotate(-12deg);
    opacity:1;
  }
}
.booth-layout{

  display:grid;
  grid-template-columns:.9fr 1.1fr;
  gap:28px;
}
.map{

  position:relative;
  min-height:440px;
  border:2px solid var(--ink);
  border-radius:var(--radius);
  background:linear-gradient(90deg,#e8edf2 1px,transparent 1px),linear-gradient(#e8edf2 1px,transparent 1px),var(--panel);
  background-size:38px 38px;
  overflow:hidden;
}
.pin{

  position:absolute;
  border:2px solid var(--ink);
  border-radius:10px;
  padding:9px 11px;
  font-weight:950;
  background:var(--primary);
  color:var(--panel);
  box-shadow:4px 4px 0 var(--ink);
  cursor:pointer;
}
.p1{

  left:18%;
  top:24%;
}
.p2{

  left:58%;
  top:38%;
  background:var(--secondary);
  color:var(--ink);
}
.p3{

  right:15%;
  bottom:23%;
  background:var(--accent);
  color:var(--ink);
}
.map-pop{

  position:absolute;
  left:18px;
  right:18px;
  bottom:18px;
  border:2px solid var(--ink);
  border-radius:14px;
  padding:14px;
  background:var(--panel);
  box-shadow:6px 6px 0 var(--ink);
}
.booth-list{

  display:grid;
  grid-template-columns:1fr 1fr;
  gap:12px;
}
.booth{

  border:2px solid var(--ink);
  border-radius:14px;
  padding:16px;
  background:var(--panel);
}
.booth b{

  display:block;
  font-size:18px;
  margin:5px 0;
}
.booth small{

  color:var(--muted);
}
.timeline{

  display:grid;
}
.event{

  display:grid;
  grid-template-columns:110px 1fr 160px auto;
  gap:16px;
  align-items:center;
  padding:18px 0;
  border-top:2px solid var(--ink);
}
.event:last-child{

  border-bottom:2px solid var(--ink);
}
.event b{

  font-size:20px;
}
.community{

  display:grid;
  grid-template-columns:repeat(4,1fr);
  grid-auto-rows:1fr;
  gap:12px;
}
.community article{

  border:2px solid var(--ink);
  border-radius:14px;
  background:var(--panel);
  padding:18px;
  min-height:190px;
  display:flex;
  flex-direction:column;
  align-items:flex-start;
}
.community article .social-image:has(img){

  --oe-social-image-size:94px;
  flex:0 0 94px;
  margin-top:12px;
  padding:0;
  border:1px solid #ddd4db;
  border-radius:10px;
  overflow:hidden;
  background:#faf7f9;
}
.community article .social-image.empty{

  --oe-social-image-size:94px;
  flex:0 0 94px;
  width:94px;
  height:94px;
  min-height:0;
  margin-top:12px;
  text-align:center;
  padding:8px;
  justify-content:center;
  align-items:center;
  border:1px dashed #ddd4db;
  border-radius:10px;
  font-size:9px;
  line-height:1.4;
  border:0;
  background:transparent;
  color:#8a8187;
  font-size:12px;
  font-weight:800;
}
.community article .social-action{

  display:inline-flex;
  width:auto;
  margin-top:10px;
  padding:0;
  justify-content:flex-start;
  align-items:center;
  color:#8a8187;
  font-size:12px;
  font-weight:800;
}
.qr{

  width:94px;
  height:94px;
  margin-top:14px;
  border:2px dashed #aaa;
  display:grid;
  place-items:center;
  font-size:10px;
  color:#777;
}
.sponsors{

  display:grid;
  grid-template-columns:repeat(6,1fr);
  justify-items:center;
  align-items:start;
  gap:10px;
}
#sponsors .sponsor-card{

  width:fit-content;
  max-width:100%;
  justify-self:center;
}
.sponsors>div:empty{

  height:82px;
  border:1px solid #d8d0d6;
  background:var(--panel);
  border-radius:12px;
}
.footer{

  background:var(--ink);
  color:var(--panel);
  padding:52px 0 28px;
}
.footer-grid{

  display:grid;
  grid-template-columns:1.4fr repeat(3,1fr);
  gap:26px;
}
.footer p{

  color:#bdb6bd;
  line-height:1.8;
  font-size:12px;
}
.reveal{

  opacity:0;
  transform:translateY(22px);
  transition:.65s cubic-bezier(.2,.8,.2,1);
}
.reveal.in{

  opacity:1;
  transform:none;
}
.ribbon{

  overflow:hidden;
  border-block:2px solid var(--ink);
  background:var(--accent);
}
.ribbon-track{

  display:flex;
  width:max-content;
  gap:0;
  font-size:12px;
  font-weight:950;
  letter-spacing:.08em;
  animation:ribbon var(--ribbon-duration,22s) linear infinite;
  will-change:transform;
}
.ribbon-sequence{

  display:flex;
  align-items:center;
  justify-content:space-around;
  gap:34px;
  min-width:100vw;
  width:max-content;
  padding:10px 17px;
  box-sizing:border-box;
  flex:none;
}
.ribbon-sequence span{

  white-space:nowrap;
}
.ribbon-sequence span:after{

  content:"✦";
  margin-left:34px;
}
@keyframes ribbon{
to{

    transform:translateX(-50%);
  }
}
.passport{

  display:grid;
  grid-template-columns:.75fr 1.25fr;
  gap:26px;
  align-items:start;
}
.passbook{

  position:sticky;
  top:112px;
  border:2px solid var(--ink);
  border-radius:24px;
  background:linear-gradient(145deg,var(--primary),color-mix(in srgb,var(--primary) 55%,var(--panel)));
  padding:24px;
  color:var(--panel);
  box-shadow:12px 12px 0 var(--ink);
  overflow:hidden;
}
.passbook:after{

  content:"ONLY PASSPORT";
  position:absolute;
  right:-38px;
  bottom:32px;
  rotate:-90deg;
  font-size:42px;
  font-weight:950;
  opacity:.14;
  letter-spacing:-.04em;
}
.passbook h3{

  font-size:36px;
  line-height:.9;
  margin:10px 0 22px;
}
.pass-stamps{

  display:grid;
  grid-template-columns:repeat(2,92px);
  gap:14px;
}
.pass-stamp{

  height:92px;
  border:2px dashed var(--panel);
  border-radius:50%;
  display:grid;
  place-items:center;
  text-align:center;
  font-size:11px;
  font-weight:950;
  opacity:.36;
  transform:rotate(-8deg);
  transition:.35s;
}
.pass-stamp.hit{

  opacity:1;
  background:var(--panel);
  color:var(--ink);
  border-style:solid;
  animation:stampHit .38s cubic-bezier(.1,.8,.2,1);
}
@keyframes stampHit{
0%{

    scale:1.8;
    opacity:0;
  }
100%{

    scale:1;
    opacity:1;
  }
}
.zone-list{

  display:grid;
  gap:12px;
}
.zone{

  display:grid;
  grid-template-columns:74px 1fr auto;
  align-items:center;
  gap:18px;
  border-top:2px solid var(--ink);
  padding:18px 0;
}
.zone:last-child{

  border-bottom:2px solid var(--ink);
}
.zone-no{

  font-size:38px;
  font-weight:950;
  color:var(--primary);
  letter-spacing:-.06em;
}
.zone b{

  font-size:21px;
}
.zone small{

  color:#716871;
}
.cut-ticket{

  --ticketTone:#fff;
  position:relative;
}
.cut-ticket:after,.cut-ticket:before{

  content:"";
  position:absolute;
  width:24px;
  height:24px;
  border:2px solid var(--ink);
  border-radius:50%;
  background:var(--paper);
  top:62px;
}
.cut-ticket:before{

  left:-14px;
}
.cut-ticket:after{

  right:-14px;
}
.nav .links a[data-custom-nav]{

  min-width:0;
  max-width:150px;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
}
.section-orbit{

  position:absolute;
  pointer-events:none;
  border:2px solid var(--ink);
  border-radius:50%;
  opacity:.08;
}
.o-a{

  width:250px;
  height:250px;
  right:0;
  top:50px;
  transform:translateX(80px);
}
.o-b{

  width:110px;
  height:110px;
  right:130px;
  top:20px;
}

`;
