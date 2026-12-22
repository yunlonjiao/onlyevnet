import {TEMPLATE_INFO} from './template-catalogue.js';
import {editor} from './02-scrapbook/editor.js';
import {makeIpOnlyTemplate} from './ip-only-template-factory.js';
export const template02=makeIpOnlyTemplate({
 ...TEMPLATE_INFO['02-scrapbook'],
  structureProfile:'editorial',artDirection:'travel-editorial',motionProfile:'editorial',
 theme:'#a7dce5',heroTitleColor:'#263e4b',heroTitleAccentColor:'#d76970',
  presentationProfile:{entryAnimation:true,quickAccess:true,ribbon:false,mobileDock:false,scrollProgress:false,floatingStickers:false,passportProgress:false,decorativeSectionOrbits:false,guestHome:true,wideHero:true,quickAccessHideTickets:true,clearLegacyBoothStreets:true,boothStreetField:false,updatesUnlimited:true},
  editor,
 design:{hero:'journal-scene',motif:'scrapbook-paper'}
});
