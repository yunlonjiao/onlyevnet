import {quickMarkupAdapterFor} from './component-adapters/quick-markup-registry.js';
import {mapLinkAdapterFor} from './component-adapters/map-link-registry.js';
import {communityMarkupAdapterFor} from './component-adapters/community-markup-registry.js';
import {sponsorMarkupAdapterFor} from './component-adapters/sponsor-markup-registry.js';
import {updateMarkupAdapterFor} from './component-adapters/update-markup-registry.js';
import {guideMarkupAdapterFor} from './component-adapters/guide-markup-registry.js';
import {boothMarkupAdapterFor} from './component-adapters/booth-markup-registry.js';
import {productMarkupAdapterFor} from './component-adapters/product-markup-registry.js';
import {ticketMarkupAdapterFor} from './component-adapters/ticket-markup-registry.js';
import {guestMarkupAdapterFor} from './component-adapters/guest-markup-registry.js';
import {scheduleMarkupAdapterFor} from './component-adapters/schedule-markup-registry.js';
import {activityMarkupAdapterFor} from './component-adapters/activity-markup-registry.js';

// Templates whose art is pure CSS over the Template 01 component markup.
const BASE_MARKUP_TEMPLATES=new Set(['01-ip-only']);
const CM='03-creator-market',CC='04-creator-catalogue',TP='07-tea-party',BL='06-band-live',BD='08-birthday';
// These templates write their own markup for five components and use Template 01's for the rest.
const OWN_MARKUP=new Set([TP,BL,BD]);
const OWN_COMPONENTS=new Set(['ticketMarkup','guestMarkup','scheduleMarkup','updateMarkup','activityMarkup']);
const usesBase=(id)=>id==='01-ip-only';
const tid=s=>{const id=String(s?.templateId||'01-ip-only');return BASE_MARKUP_TEMPLATES.has(id)?'01-ip-only':id};
const isVariant=s=>tid(s)!=='01-ip-only';
const OWN_NO_DIRECTORY=new Set([BL,TP,BD,'05-live-poster']);
const num=i=>String(i+1).padStart(2,'0');

export function ticketMarkup({state,x,i,field,esc,image}){
  const id=tid(state);
  if(usesBase(id))return '';
  const name=field('tickets.'+i+'.name',x.name,'h3');
  const price=field('tickets.'+i+'.price',x.price||'','div','oe-ticket-price');
  const gift=field('tickets.'+i+'.gift',x.gift||'','span','oe-ticket-gift');
  const note=field('tickets.'+i+'.note',x.note||'','small','oe-ticket-note');
  const common=' data-oe-item="tickets" data-oe-index="'+i+'"';
  const adapter=ticketMarkupAdapterFor(id);
  if(adapter)return adapter({common,name,price,gift,note,image,i,num});
  return '<article class="ticket kimetsu-admission"'+common+'><div class="kimetsu-ticket-mark">'+num(i)+'</div><div class="kimetsu-ticket-copy">'+name+gift+note+'</div><div class="kimetsu-ticket-price">'+price+'</div>'+image+'</article>';
}
export function guestMarkup({state,g,i,field,esc,img,related,worksBlock,introBlock,social,guestType}){
  const id=tid(state); if(usesBase(id))return '';
  const name=field('guests.'+i+'.name',g.name||'','b','guest-poster-name');
  const role=field('guests.'+i+'.role',g.role||'GUEST','small');
  const common=' id="guest-'+esc(g.id)+'" data-oe-item="guests" data-oe-index="'+i+'"';
  const adapter=guestMarkupAdapterFor(id);
  if(adapter)return adapter({common,img,guestType,role,name,worksBlock,introBlock,social,related,i,num});
  return '<article class="kimetsu-person guest-type-'+guestType+'"'+common+'><div class="kimetsu-person-number">'+num(i)+'</div><div class="kimetsu-person-image">'+img+'</div><div class="kimetsu-person-copy"><span>'+role+'</span>'+name+worksBlock+introBlock+social+related+'</div></article>';
}
export function scheduleMarkup({state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg}){
  const id=tid(state); if(usesBase(id))return '';
  const range=[x.time,endTime].filter(Boolean),time=range[0]||'时间待定',end=range[1]||'';
  const common=' id="schedule-'+esc(x.id||String(i))+'" data-activity-index="'+i+'" data-activity-day="'+esc(day)+'" data-activity-area="'+esc(area)+'" data-oe-item="schedule" data-oe-index="'+i+'"';
  const title=field('schedule.'+i+'.title',x.title,'b'),detail=field('schedule.'+i+'.detail',x.detail||'','p','oe-secondary-copy'),stage=field('schedule.'+i+'.stage',area,'span');
  const adapter=scheduleMarkupAdapterFor(id);
  if(adapter)return adapter({id,state,x,i,field,esc,day,area,endTime,guestHtml,planLink,reg,time,end,common,title,detail,stage,num});
  return '<article class="kimetsu-program"'+common+'><span class="kimetsu-program-mark">'+num(i)+'</span><time>'+field('schedule.'+i+'.time',time,'strong')+(end?'　'+field('schedule.'+i+'.endTime',end,'small'):'')+'</time><div><small>'+esc(day)+'　'+stage+'</small>'+title+detail+guestHtml+planLink+reg+'</div></article>';
}
export function updateMarkup({state,u,i,field,esc,target,mode}){
  const id=tid(state); if(usesBase(id))return '';
  const common=' href="#'+esc(target)+'" data-target-mode="'+mode+'" data-page-link="'+esc(target)+'" data-oe-item="updates" data-oe-index="'+i+'"';
  const date=esc(u.date||''),title=field('updates.'+i+'.title',u.title||'','b');
  const adapter=updateMarkupAdapterFor(id);
  if(adapter)return adapter({common,date,title,n:num(i)});
  return '<a class="kimetsu-update"'+common+'><span>'+num(i)+'</span><time>'+date+'</time>'+title+'<i>詳</i></a>';
}

export function sponsorMarkup({state,x,i,field,esc,logo,action}){
  const id=tid(state); if(usesBase(id))return '';
  const name=field('sponsors.'+i+'.name',x.name||'','b'),level=field('sponsors.'+i+'.level',x.level||'','small');
  const common=' data-oe-item="sponsors" data-oe-index="'+i+'"';
  const adapter=sponsorMarkupAdapterFor(id);
  if(adapter)return adapter({common,logo,name,level,action,n:num(i)});
  return '<article class="sponsor-card variant-sponsor '+id+'"'+common+'>'+logo+'<div>'+name+level+'</div>'+action+'</article>';
}

export function boothMarkup({state,b,i,field,esc,logo,fav,search,productCount}){
  const id=tid(state);if(usesBase(id)||OWN_NO_DIRECTORY.has(id))return '';
  const common=' id="booth-'+esc(b.id)+'" data-directory-card data-kind="booth" data-booth-id="'+esc(b.id)+'" data-search="'+esc(search)+'" data-oe-item="booths" data-oe-index="'+i+'"';
  const name=field('booths.'+i+'.name',b.name||'','h3'),no=field('booths.'+i+'.no',b.no||'','span','booth-no'),type=field('booths.'+i+'.type',b.type||'','small'),intro=field('booths.'+i+'.intro',b.intro||'','p');
  const buttons='<button class="booth-products-link" type="button" data-view-booth-products="'+esc(b.id)+'" data-booth-label="'+esc((b.no?b.no+' · ':'')+(b.name||'摊位'))+'">'+(productCount?productCount+' 件制品 ↗':'暂无制品')+'</button><button class="favorite-booth'+(fav?' active':'')+'" type="button" data-favorite-booth="'+esc(b.id)+'" aria-pressed="'+fav+'">'+(fav?'♥ 已收藏':'♡ 收藏社团')+'</button>';
  const adapter=boothMarkupAdapterFor(id);
  if(adapter)return adapter({common,logo,name,no,type,intro,buttons});
  return '<article class="kimetsu-booth"'+common+'><span>'+no+'</span>'+logo+'<div>'+name+type+intro+'</div><footer>'+buttons+'</footer></article>';
}

export function productMarkup({state,b,p,i,j,field,esc,img,wished,search}){
  const id=tid(state);if(usesBase(id)||OWN_NO_DIRECTORY.has(id))return '';
  const common=' data-directory-card data-kind="product" data-product-id="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" data-product-edit-booth="'+i+'" data-product-edit-index="'+j+'" data-search="'+esc(search)+'"';
  const name=field('booths.'+i+'.products.'+j+'.name',p.name||'','b'),tag=field('booths.'+i+'.products.'+j+'.tag',p.tag||'','em','product-tag'),price=field('booths.'+i+'.products.'+j+'.price',p.price||'','span');
  const wish='<button class="wishlist-product'+(wished?' active':'')+'" type="button" data-wishlist-product="'+esc(p.id)+'" data-booth-id="'+esc(b.id)+'" aria-pressed="'+wished+'">'+(wished?'★ 已加入':'☆ 心愿')+'</button>';
  const bNo=esc(b.no||''),bName=esc(b.name||'');
  const adapter=productMarkupAdapterFor(id);
  if(adapter)return adapter({common,img,name,bNo,bName,tag,price,wish,n:num(j)});
  return '<article class="kimetsu-product"'+common+'>'+img+'<div>'+tag+name+'<small>'+bNo+' · '+bName+'</small></div><footer>'+price+wish+'</footer></article>';
}

export function activityMarkup({state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel}){
  const id=tid(state);if(usesBase(id))return '';
  const common=' id="participation-'+esc(x.id||String(i))+'" data-oe-item="participation" data-oe-index="'+i+'"';
  const title=field('participation.'+i+'.title',x.title||'活动','h3');
  const summary=String(x.text||'').trim()?field('participation.'+i+'.text',x.text,'p','oe-secondary-copy'):'';
  const body=modules.length?'<div class="oe-activity-modules">'+modules.join('')+'</div>':'';
  const meta=type==='venue'?venueInfo:scheduleInfo;
  const adapter=activityMarkupAdapterFor(id);
  if(adapter)return adapter({id,state,x,i,field,esc,image,scheduleInfo,venueInfo,guestHtml,action,modules,type,typeLabel,common,title,summary,body,meta,num});
  return '<article class="kimetsu-activity"'+common+'><div class="kimetsu-activity-mark">'+num(i)+'</div>'+image+'<div class="kimetsu-activity-copy"><span>'+typeLabel+'</span>'+title+summary+meta+guestHtml+body+action+'</div></article>';
}
export function guideMarkup({state,x,i,field,esc,image,navigation,preset,kindLabel,scope}){
  const id=tid(state);if(usesBase(id))return '';
  const common=' id="guide-'+scope+'-'+esc(x.id||String(i))+'" data-oe-item="guide" data-oe-index="'+i+'"';
  const title=field('guide.items.'+i+'.title',x.title||'','span'),text=field('guide.items.'+i+'.text',x.text||'','p');
  const label=esc(x.label||kindLabel[preset]||'GUIDE');
  const adapter=guideMarkupAdapterFor(id);
  if(adapter)return adapter({common,n:num(i),label,title,text,navigation,image});
  return '<article class="kimetsu-guide"'+common+'><span>'+num(i)+'</span><div><small>'+label+'</small><h3>'+title+'</h3>'+text+navigation+'</div>'+image+'</article>';
}

export function communityMarkup({state,x,i,field,esc,img,action}){
  const id=tid(state);if(usesBase(id))return '';
  const common=' data-oe-item="socialLinks" data-oe-index="'+i+'"';
  const label=field('socialLinks.'+i+'.label',x.label,'b'),note=field('socialLinks.'+i+'.note',x.note||'','p');
  const adapter=communityMarkupAdapterFor(id);
  if(adapter)return adapter({common,img,label,note,action,n:num(i)});
  return '<article class="kimetsu-social"'+common+'>'+img+'<div>'+label+note+action+'</div></article>';
}

export function quickMarkup({state,x,i,esc}) {
  const id=tid(state);if(usesBase(id))return '';
  const href='#'+x[1],mode=x[4],label=x[2],hint=x[3],n=num(i);
  const common=' href="'+href+'" data-target-mode="'+mode+'" data-page-link="'+esc(x[1])+'"';
  const adapter=quickMarkupAdapterFor(id);
  if(adapter)return adapter({common,n,esc,label,hint});
  return '<a class="kimetsu-path-link"'+common+'><span>'+n+'</span><div><small>章</small><b>'+esc(label)+'</b><em>'+esc(hint)+'</em></div><i>›</i></a>';
}

export function mapLinkMarkup({state,item,index,field,esc,target,kind,itemId}) {
  const id=tid(state);if(usesBase(id))return '';
  const common=' href="#'+esc(target)+'" data-target-mode="page" data-page-link="'+esc(target)+'" data-explore-link data-explore-kind="'+esc(kind)+'" data-explore-id="'+esc(itemId)+'" data-oe-item="explore" data-oe-index="'+index+'"';
  const label=field('venueMap.links.'+index+'.label',item.label,'span');
  const adapter=mapLinkAdapterFor(id);
  if(adapter)return adapter({common,n:num(index),label});
  return '<a class="kimetsu-map-link"'+common+'><span>'+num(index)+'</span><b>'+label+'</b><i>巡</i></a>';
}
