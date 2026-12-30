import {templateAdapterOverride} from './template-extension.js';
// Per-template schedule adapters.
function scheduleSetlist(x,i,esc){
  const songs=String(x.setlist||'').split(/(?=《)|[\/、,，\n]+/).map(t=>t.trim()).filter(Boolean).map(t=>/^《.*》$/.test(t)?t:'《'+t+'》');
  return songs.length?'<div class="bl-setlist" data-oe-field="schedule.'+i+'.setlist">'+songs.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'';
}
export const scheduleMarkupRegistry=Object.freeze({
  "06-band-live":({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num}) => {
    const _sets=state.participation||[];const _hit=_sets.find(p=>(p.guestIds||[]).some(g=>(x.guestIds||[]).includes(g))||(p.time&&p.time===time));const _src=(id==='06-band-live'&&(x.setlist||'').trim())?x:_hit;const _sl=(id==='06-band-live'&&_src&&_src.setlist)?'<div class="bl-setlist" data-oe-field="'+(_src===x?'schedule.'+i+'.setlist':'participation.'+((state.participation||[]).indexOf(_src))+'.setlist')+'">'+String(_src.setlist).split(/(?=《)|[\/、,，\n]+/).map(t=>t.trim()).filter(Boolean).map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'';return '<article class="bl-set"'+common+'><div class="bl-set-time">'+field('schedule.'+i+'.time',time,'strong')+(end?'<small>'+field('schedule.'+i+'.endTime',end,'span')+'</small>':'')+'</div><div class="bl-set-body"><span>'+esc(day)+(area?' / ':'')+stage+'</span>'+title+detail+guestHtml+_sl+planLink+reg+'</div></article>'
  },
  "08-birthday":({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num}) => {
    return '<article class="bd-step"'+common+'><span class="bd-step-no">'+num(i)+'</span><div class="bd-step-time">'+field('schedule.'+i+'.time',time,'strong')+(end?'<small>'+field('schedule.'+i+'.endTime',end,'span')+'</small>':'')+'</div><div class="bd-step-body"><small>'+esc(day)+(area?' · ':'')+stage+'</small>'+title+detail+guestHtml+scheduleSetlist(x,i,esc)+planLink+reg+'</div></article>'
  },
  "07-tea-party":({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num}) => {
    return '<article class="tp-agenda"'+common+'><time>'+field('schedule.'+i+'.time',time,'strong')+(end?'<small>'+field('schedule.'+i+'.endTime',end,'span')+'</small>':'')+'</time><div class="tp-agenda-body"><span>'+esc(day)+(area?' · ':'')+stage+'</span>'+title+detail+guestHtml+scheduleSetlist(x,i,esc)+planLink+reg+'</div></article>'
  },
  "02-scrapbook":({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num}) => {
    return '<article class="scrap-itinerary"'+common+'><span class="scrap-itinerary-no">'+num(i)+'</span><time>'+field('schedule.'+i+'.time',time,'strong')+(end?' – '+field('schedule.'+i+'.endTime',end,'small'):'')+'</time><div><small>'+esc(day)+' / '+stage+'</small>'+title+detail+guestHtml+scheduleSetlist(x,i,esc)+(planLink||reg?'<footer>'+planLink+reg+'</footer>':'')+'</div></article>'
  },
  "05-live-poster":({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num}) => {
    return '<article class="live-running-order"'+common+'><div class="live-running-no">'+num(i)+'</div><time>'+field('schedule.'+i+'.time',time,'strong')+(end?'<small>→ '+field('schedule.'+i+'.endTime',end,'span')+'</small>':'')+'</time><div><span>'+stage+'</span>'+title+detail+guestHtml+scheduleSetlist(x,i,esc)+'</div><aside>'+planLink+reg+'</aside></article>'
  },
});

export function scheduleMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'scheduleMarkup');
  if(override)return override;
  return Object.hasOwn(scheduleMarkupRegistry,id)?scheduleMarkupRegistry[id]:null;
}
