/** Display-only fallback for an unscheduled date; never write this label back to item.day. */
export function scheduleDayLabel(item,index){
 const day=String(item?.day??'').trim();
 return day||'DAY '+(Number(index)+1);
}
