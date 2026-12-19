export function resolveLifecycleStatus(state){
  if(state.eventStatusMode==='manual')return ['upcoming','live','ended'].includes(state.eventStatus)?state.eventStatus:'upcoming';
  const now=Date.now(),start=Date.parse(state.eventStartDateTime||''),end=Date.parse(state.eventEndDateTime||'');
  if(Number.isFinite(end)&&now>end)return 'ended';
  if(Number.isFinite(start)&&now>=start&&(!Number.isFinite(end)||now<=end))return 'live';
  return 'upcoming';
}
