/* Large monitors get a slightly larger editor without changing browser zoom. */
export function applyStudioScale(win=window,doc=document){
  const scale=Math.min(1.18,Math.max(1,win.innerWidth/1440));
  doc.body.style.zoom=scale===1?'':String(scale);
  const shell=/** @type {HTMLElement|null} */ (doc.querySelector('.studio-shell'));
  // body zoom scales the shell too, so undo the topbar offset in CSS pixels.
  if(shell)shell.style.height=Math.max(0,(win.innerHeight/scale)-64)+'px';
}

export function bindStudioScale(win=window,doc=document){
  const run=()=>applyStudioScale(win,doc);
  run();
  win.requestAnimationFrame(run);
  win.addEventListener('resize',run,{passive:true});
  return run;
}
