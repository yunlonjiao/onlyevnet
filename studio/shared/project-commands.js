// 17C: project mutation commands shared by the editor→renderer message channel.
// New callers should construct these commands instead of broadcasting raw state
// shape assumptions; the renderer applies them through one entry point.
export const PROJECT_COMMAND_TYPES=Object.freeze({PATCH_FIELD:'OE_PATCH_FIELD',REPLACE_STATE:'OE_REPLACE_STATE'});

function parsePath(path){
  return String(path||'').split('.').map(part=>/^\d+$/.test(part)?Number(part):part);
}

export function setProjectField(state,path,value){
  const parts=parsePath(path);
  if(!parts.length||parts.some(part=>part===''))throw new TypeError('invalid project field path');
  let target=state;
  for(let i=0;i<parts.length-1;i++){
    const key=parts[i];
    if(target[key]==null||typeof target[key]!=='object')target[key]=typeof parts[i+1]==='number'?[]:{};
    target=target[key];
  }
  target[parts.at(-1)]=value;
  return state;
}

export function patchFieldCommand(path,value){return {type:PROJECT_COMMAND_TYPES.PATCH_FIELD,path,value};}
export function replaceStateCommand(state){return {type:PROJECT_COMMAND_TYPES.REPLACE_STATE,state};}

export function applyProjectCommand(state,command){
  if(command?.type===PROJECT_COMMAND_TYPES.PATCH_FIELD)return setProjectField(state,command.path,command.value);
  if(command?.type===PROJECT_COMMAND_TYPES.REPLACE_STATE)return command.state||{};
  return state;
}
