/* Maps a project-state path selected in the preview to the matching Studio
   workspace, page and inspector section. Kept free of DOM access for reuse. */
export function createCanvasSelection({getState,getTemplate,syncStudioPageUI,setPageContentActive,collectionStudioPage,guestsPage=()=> 'guests'}){
  return function syncCanvasSelection(path){
    const state=getState(),activeTemplate=getTemplate();
    if(/^(?:eventName|date|location|edition|navigationUrl)$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'basic'});return}
    if(/^(?:eventStatus|eventStartDateTime|eventEndDateTime)$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'lifecycle'});return}
    if(/^(?:heroImage|mobileHeroImage)$/.test(path)&&activeTemplate.editor?.bannerOnly){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'banner'});return}
    if(/^heroTitle|^(?:heroImage|mobileHeroImage)$|^tagline$|^sticker\d+$/.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'hero'});return}
    if(/^ribbonItems\./.test(path)){syncStudioPageUI('home',{openContent:false});setPageContentActive({collection:'ribbonItems'});return}
    if(/^guide\..+\.image$/.test(path))return {label:'指南配图',ratio:16/9,ratioLabel:'指南配图 · 比例 16:9',width:1600,height:900,fixed:true};
    if(path==='venueMap.image'){syncStudioPageUI('home',{openContent:false});setPageContentActive({tool:'map'});return}
    const map=[
      [/^tickets\.|^ticketUrl$|^ticketLinkLabel$/,'home','tickets'],
      [/^venueMap\.links\./,'home','explore'],
      [/^updates\./,'home','updates'],
      [/^guests\./,guestsPage(),'guests'],
      [/^socialLinks\./,'home','socialLinks'],
      [/^sponsors\./,'home','sponsors'],
      [/^booths\./,collectionStudioPage('booths'),'booths'],
      [/^participation\./,collectionStudioPage('activities'),'participation'],
      [/^schedule\./,collectionStudioPage('activities'),'schedule'],
      [/^guide\.items\./,collectionStudioPage('guide'),'guide']
    ];
    const hit=map.find(([re])=>re.test(path));
    if(hit){syncStudioPageUI(hit[1],{openContent:false});setPageContentActive({collection:hit[2]})}
  };
}
