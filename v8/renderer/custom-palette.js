// One user-picked color becomes a complete palette. No custom color = the
// template's original palette stays untouched.
function clamp(n,min,max){return Math.min(max,Math.max(min,n))}
function hexToRgb(hex){
  const m=String(hex||'').trim().replace('#','');
  if(!/^[0-9a-f]{3}([0-9a-f]{3})?$/i.test(m))return null;
  const full=m.length===3?m.split('').map(c=>c+c).join(''):m;
  return [parseInt(full.slice(0,2),16),parseInt(full.slice(2,4),16),parseInt(full.slice(4,6),16)];
}
function rgbToHex(rgb){return '#'+rgb.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('')}
function mix(hex,target,amount){
  const a=hexToRgb(hex)||[0,0,0],b=hexToRgb(target)||[255,255,255];
  return rgbToHex(a.map((v,i)=>v+(b[i]-v)*amount));
}
function rgbToHsl(hex){
  const [r0,g0,b0]=hexToRgb(hex)||[0,0,0],r=r0/255,g=g0/255,b=b0/255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2;
  let h=0,s=0;
  if(max!==min){const d=max-min;s=l>.5?d/(2-max-min):d/(max+min);h=max===r?(g-b)/d+(g<b?6:0):max===g?(b-r)/d+2:(r-g)/d+4;h/=6}
  return [h*360,s,l];
}
function hslToHex(h,s,l){
  h=((h%360)+360)%360;
  const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  let r=0,g=0,b=0;
  if(h<60)[r,g,b]=[c,x,0];else if(h<120)[r,g,b]=[x,c,0];else if(h<180)[r,g,b]=[0,c,x];else if(h<240)[r,g,b]=[0,x,c];else if(h<300)[r,g,b]=[x,0,c];else[r,g,b]=[c,0,x];
  return rgbToHex([(r+m)*255,(g+m)*255,(b+m)*255]);
}
function rotate(hex,deg,lightness=0){const [h,s,l]=rgbToHsl(hex);return hslToHex(h+deg,s,clamp(l+lightness,0,1))}
function luminance(hex){const [r,g,b]=hexToRgb(hex)||[0,0,0];return (0.2126*r+0.7152*g+0.0722*b)/255}
export function normalizePaletteColor(value){
  const rgb=hexToRgb(value);
  return rgb?rgbToHex(rgb):'';
}
export function customPaletteCss(color,templateId=''){
  const base=normalizePaletteColor(color);
  if(!base)return '';
  const id=String(templateId||'');
  // Pale picks get a darker primary so white button text stays readable.
  const primary=luminance(base)>0.64?mix(base,'#000',0.26):base;
  const secondary=mix(primary,'#fff',0.38);
  const soft=mix(primary,'#fff',0.58);
  const line=mix(primary,'#fff',0.66);
  const tint=mix(primary,'#fff',0.88);
  const paper=mix(primary,'#fff',0.95);
  const ink=mix(primary,'#000',0.78);
  const accent=rotate(primary,38,0.05);
  const root=`html[data-oe-template="${id}"]`;
  if(id.startsWith('01'))return `${root}{--primary:${primary};--secondary:${secondary};--accent:${accent};--ink:${ink};--paper:${paper};--panel:#fff;--section:${tint}}${root} .hero{--oe-hero-title-accent:${primary}!important}`;
  if(id.startsWith('02'))return `${root} .trip-site{--trip-bg:${tint};--trip-paper:${paper};--trip-ink:${ink};--trip-pink:${primary};--trip-blue:${secondary};--trip-lime:${mix(accent,'#fff',0.35)};--trip-line:${line}}`;
  if(id.startsWith('03'))return `${root} .cm-site{--primary:${primary};--secondary:${secondary};--cm-accent:${primary};--cm-accent-ink:${ink};--cm-ink:${ink};--cm-muted:${mix(ink,'#fff',0.32)};--cm-soft:${soft};--cm-line:${line};--cm-bg:${paper};--cm-card:#fff}`;
  if(id.startsWith('04'))return `${root} .cc-site{--primary:${primary};--secondary:${secondary};--cc-pink:${primary};--cc-cyan:${secondary};--cc-night:${ink};--cc-night-2:${mix(ink,'#000',0.2)};--cc-lilac:${soft};--cc-cream:${paper};--cc-ink:${ink};--cc-line:${mix(ink,'#fff',0.72)};background-image:radial-gradient(120% 90% at 50% 6%,${paper} 0%,${tint} 44%,${mix(primary,'#000',0.35)} 100%)}`;
  if(id.startsWith('05'))return `${root} .ls-site{--primary:${primary};--secondary:${secondary};--ls-bg:${paper};--ls-bg2:${tint};--ls-pink:${primary};--ls-cyan:${secondary};--ls-yellow:${accent};--ls-violet:${mix(primary,'#000',0.2)};--ls-line:${line};--ls-soft:${ink};background:${paper}!important;color:${ink}!important}${root} .ls-site .ls-titlebar{background:linear-gradient(90deg,${ink},${primary} 55%,${secondary})!important}${root} .ls-site .hero{background:radial-gradient(ellipse 70% 40% at 50% 0,${secondary}33,transparent 72%),${paper}!important}${root} .ls-site .hero-art .kv{background-image:var(--oe-hero-image-desktop,none),linear-gradient(150deg,${tint},${secondary} 55%,${primary})!important}${root} .ls-site .nav{background:${paper}!important;border-color:${line}!important}${root} .ls-site .nav .brand,${root} .ls-site .section h2,${root} .ls-site .section .eyebrow{color:${ink}!important}${root} .ls-site .section{background:${mix(primary,'#fff',0.97)}!important;border-color:${line}!important}${root} .ls-site .ls-btn.pink,${root} .ls-site .ls-btn.yellow{background:${primary}!important;color:#fff!important}${root} .ls-site .hero h1{color:${ink}!important}`;
  if(id.startsWith('06'))return `${root} .bl-site{--primary:${primary};--secondary:${secondary};--bl-ink:${ink};--bl-paper:${tint};--bl-yellow:${primary};--bl-red:${secondary};--bl-gray:${mix(ink,'#fff',0.35)};--bl-line:${ink}}`;
  if(id.startsWith('07'))return `${root} .tp-site{--primary:${primary};--secondary:${secondary};--tp-cream:${tint};--tp-paper:${paper};--tp-pink:${primary};--tp-rose:${tint};--tp-mint:${mix(secondary,'#fff',0.4)};--tp-lav:${mix(accent,'#fff',0.55)};--tp-brown:${ink};--tp-soft:${soft};--tp-gold:${accent};--tp-line:${line}}`;
  if(id.startsWith('08'))return `${root} .bd-site{--primary:${primary};--secondary:${secondary};--bd-cream:${tint};--bd-paper:${paper};--bd-accent:${primary};--bd-sky:${secondary};--bd-yellow:${accent};--bd-mint:${mix(secondary,'#fff',0.4)};--bd-ink:${ink};--bd-soft:${soft};--bd-line:${line}}`;
  return '';
}
