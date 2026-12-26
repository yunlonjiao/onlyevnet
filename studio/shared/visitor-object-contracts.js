// 31A follow-up: explicit object shapes for the visitor boundary. These are
// built from template defaults + editor writers (studio-item-mutations.js,
// studio-custom-pages.js, template-draft.js) + renderer readers + migrations.
// Only visitor snapshots are pruned; the source project object is untouched.
export const SPONSOR_FIELDS=Object.freeze(['id','name','level','url','logo']);
export const CUSTOM_PAGE_FIELDS=Object.freeze(['id','preset','layout','title','eyebrow','intro','ratio','items']);
export const CUSTOM_PAGE_ITEM_FIELDS=Object.freeze(['id','title','meta','text','image','url']);
export const GUEST_FIELDS=Object.freeze(['id','guestType','name','role','works','intro','image','socialLabel','socialUrl','appearance','socialLinks','publishAt']);
export const BOOTH_FIELDS=Object.freeze(['id','no','street','name','logo','type','intro','products']);
export const PRODUCT_FIELDS=Object.freeze(['id','name','image','imageThumb','price','tag','note']);
export const PARTICIPATION_FIELDS=Object.freeze(['id','preset','activityType','title','meta','text','detail','participationMode','requirements','rules','signingRules','activityLocation','availabilityNote','setlist','time','image','target','url','guestIds']);
export const SCHEDULE_ITEM_FIELDS=Object.freeze(['id','day','time','endTime','title','stage','category','detail','setlist','participationId','guestIds','registrationUrl']);
export const TEMPLATE_APPEARANCE_FIELDS=Object.freeze(['theme','paletteColor','heroTitleColor','heroTitleAccentColor','heroTitleSize']);

const pick=(value,fields)=>{
  if(!value||typeof value!=='object')return value;
  const result={};
  for(const key of fields)if(Object.prototype.hasOwnProperty.call(value,key))result[key]=value[key];
  return result;
};
const mapArray=(value,map)=>Array.isArray(value)?value.map(map):value;

export function pruneVisitorObjectState(state){
  if(!state||typeof state!=='object')return state;
  const next={...state};
  // The historical map is editor state; current visual values live on the
  // top-level presentation fields. No visitor runtime consumer reads this map.
  delete next.templateAppearance;
  next.guests=mapArray(next.guests,item=>pick(item,GUEST_FIELDS));
  next.sponsors=mapArray(next.sponsors,item=>pick(item,SPONSOR_FIELDS));
  next.participation=mapArray(next.participation,item=>pick(item,PARTICIPATION_FIELDS));
  next.schedule=mapArray(next.schedule,item=>pick(item,SCHEDULE_ITEM_FIELDS));
  next.booths=mapArray(next.booths,booth=>{
    const copy=pick(booth,BOOTH_FIELDS);
    if(copy&&typeof copy==='object')copy.products=mapArray(copy.products,item=>pick(item,PRODUCT_FIELDS));
    return copy;
  });
  next.customPages=mapArray(next.customPages,page=>{
    const copy=pick(page,CUSTOM_PAGE_FIELDS);
    if(copy&&typeof copy==='object')copy.items=mapArray(copy.items,item=>pick(item,CUSTOM_PAGE_ITEM_FIELDS));
    return copy;
  });
  return next;
}
