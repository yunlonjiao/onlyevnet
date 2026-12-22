// 24A: entry ticket/loader animation domain, with timing supplied by entry's
// lifecycle-tracked `after` helper so destroy cancels mandatory timers.
export function mountVisitorEntryAnimation({doc,$,S,addListener,after}){
  const entry=S.entryAnimation||{},loader=$('#loader');
  if(!loader)return;
  if(entry.enabled===false){loader.remove();return}
  if(!loader.classList.contains('cc-entry'))doc.documentElement.classList.add('oe-entry-preview');
  const key='oe-memorial-ticket:'+String(S.projectId||S.eventName||'default');
  let no='';
  try{no=localStorage.getItem(key)||''}catch(error){console.warn('[OnlyEvent]',error)}
  if(no.length!==6){
    no=String(Math.floor(Math.random()*1000000)).padStart(6,'0');
    try{localStorage.setItem(key,no)}catch(error){console.warn('[OnlyEvent]',error)}
  }
  const serial=$('.entry-serial');if(serial)serial.textContent=String(entry.ticketPrefix||'NO.')+' '+no;
  loader.classList.remove('hide','entry-playing');
  const play=()=>{
    if(loader.classList.contains('entry-playing'))return;
    void loader.offsetWidth;loader.classList.add('entry-playing');
    after(()=>{loader.classList.remove('entry-playing');loader.classList.add('hide')},Math.max(1100,Number(entry.duration)||1800)+500);
  };
  addListener($('.gate'),'click',play);
  addListener($('.gate'),'keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();play()}});
  const skip=$('#skip');if(skip){skip.hidden=entry.showSkip===false;addListener(skip,'click',event=>{event.stopPropagation();loader.classList.add('hide')})}
  return {play};
}
