// Also embedded in standalone visitor HTML. Keep this function self-contained.
export function refreshPublication(editing=false){
  const now=Date.now();
  document.querySelector('[data-catalogue-book]')?.dispatchEvent(new Event('oe-publication'));
  const updates=document.querySelector('#updates');
  const list=updates?.querySelector('[data-update-limit]');
  document.querySelectorAll('[data-publish-at]').forEach(item=>{
    if(item.parentElement===list)return;
    item.toggleAttribute('hidden',!editing&&Date.parse(item.getAttribute('data-publish-at'))>now);
  });
  if(!list)return;
  const limit=Number(list.getAttribute('data-update-limit'));
  let shown=0;
  for(const row of Array.from(list.children)){
    const pending=!editing&&Date.parse(row.getAttribute('data-publish-at'))>now;
    const visible=!pending&&shown<limit;
    row.toggleAttribute('hidden',!visible);
    if(visible)shown++;
  }
  updates.toggleAttribute('hidden',!editing&&shown===0);
}
