/* Normalizes a loaded template state before the Studio mounts. */
export function normalizeTemplateState(state,{activeTemplate,projectId,hasSavedProject,initialProjectName}){
if(!hasSavedProject&&initialProjectName)state.eventName=initialProjectName;
if(state.projectName===undefined)state.projectName=String(state.eventName||'');
if(state.brandName===undefined)state.brandName=String(state.eventName||'');
if(activeTemplate.id!=='01-ip-only'&&state.heroTitle===undefined)state.heroTitle='';
state.templateId=activeTemplate.id;
state.projectId=projectId;
state.presentationProfile={...structuredClone(activeTemplate.defaults.presentationProfile||{}),...(state.presentationProfile||{})};
if(state.eventStatusMode===undefined)state.eventStatusMode=activeTemplate.defaults.eventStatusMode||'auto';
if(state.eventStatus===undefined)state.eventStatus=activeTemplate.defaults.eventStatus||'upcoming';
if(state.eventStartDateTime===undefined)state.eventStartDateTime=activeTemplate.defaults.eventStartDateTime||'';
if(state.eventEndDateTime===undefined)state.eventEndDateTime=activeTemplate.defaults.eventEndDateTime||'';
if(state.heroImage===undefined)state.heroImage=activeTemplate.defaults.heroImage||'';
if(state.heroDisplayMode===undefined)state.heroDisplayMode='poster';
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
