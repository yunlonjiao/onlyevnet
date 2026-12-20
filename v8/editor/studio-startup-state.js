/* Normalizes a loaded template state before the Studio mounts. */
export function normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName,migrateDemoEventName,streetsEnabled,heroWide}){
if(!hasSavedProject&&initialProjectName)state.eventName=initialProjectName;
migrateDemoEventName(state,projectId);
state.templateId=activeTemplate.id;
state.projectId=projectId;
if(!streetsEnabled){
 state.streets=[];
 (state.booths||[]).forEach(booth=>{delete booth.street});
}
if(state.eventStatusMode===undefined)state.eventStatusMode=activeTemplate.defaults.eventStatusMode||'auto';
if(state.eventStatus===undefined)state.eventStatus=activeTemplate.defaults.eventStatus||'upcoming';
if(state.eventStartDateTime===undefined)state.eventStartDateTime=activeTemplate.defaults.eventStartDateTime||'';
if(state.eventEndDateTime===undefined)state.eventEndDateTime=activeTemplate.defaults.eventEndDateTime||'';
if(state.heroImage===undefined)state.heroImage=activeTemplate.defaults.heroImage||'';
if(heroWide)state.heroDisplayMode='wide';
else if(state.heroDisplayMode===undefined)state.heroDisplayMode='poster';
if(state.mobileHeroImage===undefined)state.mobileHeroImage=activeTemplate.defaults.mobileHeroImage||'';
state.seo={...structuredClone(activeTemplate.defaults.seo||{}),...(state.seo||{})};
if(!state.entryAnimation)state.entryAnimation=structuredClone(activeTemplate.defaults.entryAnimation||{enabled:true,showSkip:true,style:'ticket-tear',title:'',subtitle:'SPECIAL EVENT PASS',ticketLabel:'SPECIAL PASS',accent:'#ff5f91',duration:1800});
state.entryAnimation={...structuredClone(activeTemplate.defaults.entryAnimation||{}),...state.entryAnimation};
state.entryAnimation={
  imageMode:'linked',image:'',
  showLabel:true,labelText:'MEMORIAL TICKET',
  showTitle:true,titleText:'',
  showSubtitle:false,subtitleText:'',
  showDate:true,dateText:'',
  showTime:false,timeText:'',
  showLocation:true,locationText:'',
  showBarcode:true,showTicketNumber:true,ticketPrefix:'NO.',
  ...state.entryAnimation
};
delete state.entryAnimation.organizer;
delete state.entryAnimation.serial;
 return state;
}
