const day=86400000;

// Only local drafts use the device clock. Cloud deadlines are scoped to a deletion.
export function createTrashClock(cloudIdOf, elapsed=()=>performance.now()){
  const deadlines=new Map();
  function record(id,{deletedAt,expiresAt,serverTime}){
    const remaining=Date.parse(expiresAt)-Date.parse(serverTime);
    deadlines.set(id,{deletedAt,end:elapsed()+remaining});
  }
  function daysLeft(project){
    const cloudId=cloudIdOf(project);
    if(!cloudId){
      const age=Date.now()-Date.parse(project.deletedAt);
      return Number.isFinite(age)?Math.max(0,Math.min(30,30-Math.floor(age/day))):30;
    }
    const timing=deadlines.get(cloudId);
    if(timing?.deletedAt!==project.deletedAt||!Number.isFinite(timing?.end))return null;
    return Math.max(0,Math.ceil((timing.end-elapsed())/day));
  }
  return {record,daysLeft};
}
