/* History is shared by every OnlyEvent Studio template. It stores immutable snapshots
   with a byte budget so projects carrying local image data cannot grow memory without bound. */
/**
 * @param {{limit?:number, maxBytes?:number, onChange?:(state:{canUndo:boolean,canRedo:boolean,bytes:number})=>void}} [options]
 */
export function createStudioHistory({limit=80,maxBytes=4*1024*1024,onChange=()=>{}}={}){
 const backward=[],forward=[];
 let backwardBytes=0,forwardBytes=0;
 const capture=value=>{
  const text=JSON.stringify(value);
  return {value:JSON.parse(text),size:text.length};
 };
 const notify=()=>onChange({canUndo:backward.length>0,canRedo:forward.length>0,bytes:backwardBytes});
 const trimBackward=()=>{
  while(backward.length>limit||(backwardBytes>maxBytes&&backward.length>1)){
   backwardBytes-=backward.shift().size;
  }
 };
 const trimForward=()=>{
  while(forward.length>limit||(forwardBytes>maxBytes&&forward.length>1)){
   forwardBytes-=forward.shift().size;
  }
 };
 return {
  checkpoint(state){
   const entry=capture(state);
   backward.push(entry);backwardBytes+=entry.size;
   trimBackward();
   for(const item of forward)forwardBytes-=item.size;
   forward.length=0;notify();
  },
  undo(current){
   if(!backward.length)return null;
   const next=capture(current);forward.push(next);forwardBytes+=next.size;trimForward();
   const previous=backward.pop();backwardBytes-=previous.size;
   notify();return previous.value;
  },
  redo(current){
   if(!forward.length)return null;
   const next=capture(current);backward.push(next);backwardBytes+=next.size;trimBackward();
   const restored=forward.pop();forwardBytes-=restored.size;
   notify();return restored.value;
  },
  get canUndo(){return backward.length>0},
  get canRedo(){return forward.length>0},
  get bytes(){return backwardBytes+forwardBytes}
 };
}
