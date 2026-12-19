export function boothStreetName(booth){
  const raw=String(booth?.street||'').trim();
  if(raw)return raw;
  const letter=(String(booth?.no||'').trim().match(/^[A-Za-z]/)||[])[0];
  return letter?letter.toUpperCase()+' 区':'未分街道';
}
