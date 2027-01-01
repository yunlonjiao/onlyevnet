export function splitHeroTitleLines(value,count=3){
  const raw=String(value??'').trim();
  if(!raw||count<1)return Array(Math.max(0,count)).fill('');
  const explicit=raw.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(explicit.length>1)return Array.from({length:count},(_,i)=>explicit[i]||'');
  const chars=Array.from(raw.replace(/\s+/g,''));
  if(!chars.length)return Array(count).fill('');
  const base=Math.floor(chars.length/count),extra=chars.length%count;
  let at=0;
  return Array.from({length:count},(_,i)=>{
    const n=base+(i<extra?1:0);
    const line=chars.slice(at,at+n).join('');
    at+=n;
    return line;
  });
}

export function hasCustomHeroTitle(state){
  if(!state)return false;
  if(state.templateId==='01-ip-only')return ['heroTitle1','heroTitle2','heroTitle3'].some(k=>String(state[k]??'').trim());
  return !!String(state.heroTitle??'').trim();
}
