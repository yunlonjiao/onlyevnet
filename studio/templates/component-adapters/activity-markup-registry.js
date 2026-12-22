import {templateAdapterOverride} from './template-extension.js';
// Per-template activity adapters.
export const activityMarkupRegistry=Object.freeze({
  "06-band-live":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="bl-activity"'+common+'><header><span>'+num(i)+'</span>'+typeLabel+'</header><div class="bl-activity-body"><div class="bl-activity-visual">'+image+'</div><div class="bl-activity-copy">'+title+summary+meta+guestHtml+body+action+'</div></div></article>'
  },
  "08-birthday":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="bd-activity"'+common+'><div class="bd-activity-visual">'+image+'</div><div class="bd-activity-copy"><span class="bd-tag">'+typeLabel+'</span>'+title+summary+meta+guestHtml+body+action+'</div></article>'
  },
  "07-tea-party":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="tp-activity"'+common+'><div class="tp-activity-visual">'+image+'</div><div class="tp-activity-copy"><span class="tp-activity-tag">'+typeLabel+'</span>'+title+summary+meta+guestHtml+body+action+'</div></article>'
  },
  "02-scrapbook":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="scrap-activity"'+common+'><div class="scrap-activity-photo">'+image+'</div><div class="scrap-activity-note"><span>MEMORY PLAN '+num(i)+'</span>'+title+'<small>'+typeLabel+'</small>'+summary+meta+guestHtml+action+body+'</div></article>'
  },
  "03-school-festival":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="school-activity"'+common+'><header><span>'+num(i)+'</span><b>'+typeLabel+'</b></header><div class="school-activity-main">'+image+'<div>'+title+summary+meta+guestHtml+action+body+'</div></div></article>'
  },
  "04-museum-editorial":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="museum-activity"'+common+'><aside><span>PROGRAM '+num(i)+'</span><small>'+typeLabel+'</small></aside><div class="museum-activity-copy">'+title+summary+meta+guestHtml+body+action+'</div>'+image+'</article>'
  },
  "05-live-poster":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {

    // 05 现场活动 is a home-page programme list: time + title + a setlist line, no detail modules.
    const time=String(x.time||'').trim();
    const setlist=String(x.setlist||'').split(/\n+/).map(s=>s.trim()).filter(Boolean).join(' / ');
    const head=time?'<div class="live-activity-head">'+field('participation.'+i+'.time',time,'time','live-activity-time')+'<span class="live-activity-type">'+esc(typeLabel)+'</span></div>':'<div class="live-activity-head"><span class="live-activity-type">'+esc(typeLabel)+'</span></div>';
    const programme=setlist?field('participation.'+i+'.setlist',setlist,'p','live-activity-setlist'):'';
    return '<article class="live-activity"'+common+'><div class="live-activity-visual">'+(image||'<span>PROGRAMME</span>')+'</div><div class="live-activity-copy">'+head+title+programme+summary+action+'</div></article>';
  
  },
  "06-expo-catalogue":({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num}) => {
    return '<article class="expo-activity-row"'+common+'><span>A-'+num(i)+'</span><div>'+typeLabel+'</div><div>'+title+summary+'</div><div>'+meta+guestHtml+'</div><div>'+action+body+'</div>'+image+'</article>'
  }
});

export function activityMarkupAdapterFor(id){
  const override=templateAdapterOverride(id,'activityMarkup');
  if(override)return override;
  return Object.hasOwn(activityMarkupRegistry,id)?activityMarkupRegistry[id]:null;
}
