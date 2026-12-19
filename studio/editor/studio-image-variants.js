const IMAGE_TWINS={
  heroImage:'mobileHeroImage',
  mobileHeroImage:'heroImage',
  'entryAnimation.kvDesktop':'entryAnimation.kvMobile',
  'entryAnimation.kvMobile':'entryAnimation.kvDesktop'
};

export function imageTwinPath(path){
  return IMAGE_TWINS[path]||'';
}

export function readStatePath(state,path){
  return path.split('.').reduce((value,key)=>value?.[/^\d+$/.test(key)?Number(key):key],state);
}

export function writeStatePath(state,path,value){
  const keys=path.split('.'),last=keys.pop();
  let target=state;
  for(const key of keys){
    const k=/^\d+$/.test(key)?Number(key):key;
    target=target[k]??={};
  }
  target[/^\d+$/.test(last)?Number(last):last]=value;
}

/**
 * Device-specific images share one upload when the other side is empty.
 * Returns the twin path that was filled, or ''.
 */
export function mirrorImageIfEmpty(state,path,value){
  const twin=imageTwinPath(path);
  if(!twin||readStatePath(state,twin))return '';
  writeStatePath(state,twin,value);
  return twin;
}

/**
 * Remove the twin only when it still holds the same image, so an intentional
 * separate desktop/mobile image is never cleared by accident.
 */
export function clearImageTwin(state,path,value){
  const twin=imageTwinPath(path);
  if(!twin||!value||readStatePath(state,twin)!==value)return '';
  writeStatePath(state,twin,'');
  return twin;
}

export function migrateDeviceImageTwins(state){
  let changed=false;
  for(const [path,twin] of Object.entries(IMAGE_TWINS)){
    if(path>twin)continue;
    const value=readStatePath(state,path);
    const other=readStatePath(state,twin);
    if(value&&!other){writeStatePath(state,twin,value);changed=true}
    else if(!value&&other){writeStatePath(state,path,other);changed=true}
  }
  return changed;
}
