import {applyActivityFilters,setActivityView} from '../renderer/activity-filters.js';

// 24A: visitor activity view/filter/reveal helpers, separated from entry wiring.
export function createVisitorActivities({doc,qa}){
  const setView=value=>setActivityView(value);
  const applyFilters=target=>applyActivityFilters(target);
  const revealScheduleRow=row=>{
    if(!row)return;
    setActivityView('timeline');
    applyActivityFilters(row);
    row.scrollIntoView({behavior:'smooth',block:'start'});
  };
  const resetFilters=()=>{
    qa('#activities .activity-day-tabs [data-activity-day]').forEach((tab,index)=>tab.classList.toggle('active',index===0));
    applyActivityFilters();
  };
  return {setView,applyFilters,revealScheduleRow,resetFilters};
}
