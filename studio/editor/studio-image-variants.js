const IMAGE_TWINS={
  'entryAnimation.kvDesktop':'entryAnimation.kvMobile',
  'entryAnimation.kvMobile':'entryAnimation.kvDesktop'
};

export function imageTwinPath(path){
  return IMAGE_TWINS[path]||'';
}

function readStatePath(state,path){
  return path.split('.').reduce((value,key)=>value?.[/^\d+$/.test(key)?Number(key):key],state);
}

function writeStatePath(state,path,value){
  const keys=path.split('.'),last=keys.pop();
  let target=state;
  for(const key of keys){
    const k=/^\d+$/.test(key)?Number(key):key;
    target=target[k]??={};
  }
  target[/^\d+$/.test(last)?Number(last):last]=value;
}

/**
 * Entry-animation key visuals keep their paired fill behavior. Hero images are
 * intentionally not in this map: their mobile view reads the desktop image as
 * a display fallback, but the persisted fields never copy each other.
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
