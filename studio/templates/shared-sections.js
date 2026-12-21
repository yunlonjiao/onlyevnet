/* Generic section helpers. Each template passes its own local body markup. */
export function coreSection(body,id,{ey='',title='',back=true}={}){
  const match=body.match(new RegExp('<section[^>]*id="'+id+'"[\\s\\S]*?</section>'));
  if(!match)throw new Error('Template has no #'+id+' section');
  let html=match[0];
  if(ey||title)html=html.replace(/<span class="ey">[^<]*<\/span><h2>[^<]*<\/h2>/,'<span class="ey">'+(ey||'')+'</span><h2>'+(title||'')+'</h2>');
  if(back===false)html=html.replace(/<a class="section-back"[^>]*>[^<]*<\/a>/,'');
  return html.replace(/<span class="section-no">[^<]*<\/span>/g,'');
}

export function coreRibbon(body){
  const match=body.match(/<div class="ribbon"[\s\S]*?<\/div><\/div>(?=\s*<section)/);
  if(!match)throw new Error('Template has no ribbon');
  return match[0];
}

export const head=(ey,title,extra='')=>'<div class="head"><div><span class="ey">'+ey+'</span><h2>'+title+'</h2></div>'+extra+'</div>';

/* Venue map, community and sponsors written fresh for a template. They keep only the hooks the renderer
   needs (data-oe-mount / data-oe-image / data-oe-collection) and use the template's own class names, so
   none of Template 01's rail, tile or card rules reach them. */
export function ownMapSection(p,{ey,title,routeTitle='交通路线',routeEy=''}){
  return '<section class="section" id="map-home"><div class="wrap">'+head(ey,title)+'<div class="'+p+'-map"><figure class="'+p+'-map-frame"><div class="'+p+'-map-box" id="venueMap" data-oe-mount="map" data-oe-image="venueMap.image"></div></figure><nav class="'+p+'-routes" data-oe-mount="map-rail" data-oe-collection="explore" aria-label="'+routeTitle+'">'+(routeEy?'<small>'+routeEy+'</small>':'')+'<h3>'+routeTitle+'</h3><div class="'+p+'-route-list" data-oe-mount="map-links"></div></nav></div></div></section>';
}
export function ownCommunitySection(p,{ey,title}){
  return '<section class="section" id="community"><div class="wrap">'+head(ey,title)+'<div class="'+p+'-people" data-oe-mount="community"></div></div></section>';
}
export function ownSponsorsSection(p,{ey,title}){
  return '<section class="section" id="sponsors"><div class="wrap">'+head(ey,title)+'<div class="'+p+'-thanks" data-oe-mount="sponsors"></div></div></section>';
}

export function activitySection(body, {ey, title, timeline, programs, schedule = '', dayTitle = '当天日程', programTitle = '活动详情', participation = false}) {
  let html = coreSection(body, 'activities', {ey, title})
    .replace('data-activity-view="timeline">日程', 'data-activity-view="timeline">' + timeline)
    .replace('data-activity-view="programs">活动详情', 'data-activity-view="programs">' + programs);
  if (participation) {
    html = html.replace('class="activity-project-list participation-list"',
      'id="participation" class="activity-project-list participation-list"');
  }
  if (!schedule) return html.replace(/<div class="activity-page-subhead">[\s\S]*?<\/div>/g, '');
  return html.replace('<span>SCHEDULE</span>', '<span>' + schedule + '</span>')
    .replace('<b>当天日程</b>', '<b>' + dayTitle + '</b>')
    .replace('<b>活动详情</b>', '<b>' + programTitle + '</b>');
}
