import { json } from './core/http.js';
import { bodyJson, cleanSlug } from './core/validation.js';
import { ownedProject } from './projects/access.js';

/* ---- visit statistics: a daily counter per site, nothing about the visitor is kept ---- */
export const BOT_UA=/bot|spider|crawl|slurp|preview|monitor|uptime|curl|wget|python|httpclient|headless|facebookexternalhit|lighthouse/i;
export const chinaDay=(t=Date.now())=>new Date(t+8*3600*1000).toISOString().slice(0,10);
export function deviceOf(ua){
  const s=String(ua||'');
  if(/iPad|Tablet|PlayBook|Silk|Android(?!.*Mobile)/i.test(s))return 'tablet';
  if(/Mobi|iPhone|iPod|Android|Windows Phone/i.test(s))return 'mobile';
  return 'desktop';
}
async function recordView(env,req,siteId,channel=''){
  const ua=req.headers.get('user-agent')||'';if(!ua||BOT_UA.test(ua))return;
  // Browser prefetch/prerender and link previews are not people opening the site.
  const purpose=(req.headers.get('purpose')||req.headers.get('sec-purpose')||req.headers.get('x-purpose')||req.headers.get('x-moz')||'').toLowerCase();
  if(/prefetch|prerender|preview/.test(purpose))return;
  const day = chinaDay();
  const from = String(channel || '').toLowerCase();
  const counters = [
    env.DB.prepare('INSERT INTO site_stats(site_id,day,views) VALUES(?,?,1) ' +
      'ON CONFLICT(site_id,day) DO UPDATE SET views=views+1').bind(siteId,day),
    env.DB.prepare('INSERT INTO site_device_stats(site_id,device,day,views) VALUES(?,?,?,1) ' +
      'ON CONFLICT(site_id,device,day) DO UPDATE SET views=views+1').bind(siteId,deviceOf(ua),day)
  ];
  if (/^[a-z0-9_-]{1,20}$/.test(from)) {
    counters.push(env.DB.prepare('INSERT INTO site_channel_stats(site_id,channel,day,views) VALUES(?,?,?,1) ' +
      'ON CONFLICT(site_id,channel,day) DO UPDATE SET views=views+1').bind(siteId,from,day));
  }
  await env.DB.batch(counters);
}
export async function countView(env,req,siteId){
  if(req.method!=='GET')return;
  let from='';try{from=String(new URL(req.url).searchParams.get('from')||'').toLowerCase()}catch{}
  await recordView(env,req,siteId,from);
}
const CLICK_TARGETS=new Set(['booth','product','ticket']);
export async function trackClick(req,env){
  const b=await bodyJson(req),slug=cleanSlug(b?.slug);
  if(!slug)return json({ok:false,error:'网站参数无效'},400);
  const site=await env.DB.prepare('SELECT id FROM sites WHERE slug=? COLLATE NOCASE').bind(slug).first();
  if(!site)return json({ok:false,error:'网站不存在'},404);
  const target=String(b?.target||'');
  if(target==='view'){await recordView(env,req,site.id,String(b?.channel||b?.label||''));return json({ok:true})}
  if(!CLICK_TARGETS.has(target))return json({ok:false,error:'点击类型无效'},400);
  const key=String(b?.key||'').slice(0,80);
  if(!key)return json({ok:false,error:'点击对象无效'},400);
  const label=String(b?.label||'').trim().slice(0,80);
  await env.DB.prepare('INSERT INTO site_click_stats(site_id,day,target,key,label,views) VALUES(?,?,?,?,?,1) ON CONFLICT(site_id,day,target,key) DO UPDATE SET views=views+1,label=excluded.label').bind(site.id,chinaDay(),target,key,label).run();
  return json({ok:true});
}
export function siteTracker(slug){
  const S=JSON.stringify(String(slug||''));
  return `<script>(function(){var S=${S};function send(t,k,l){try{navigator.sendBeacon('/api/track',new Blob([JSON.stringify({slug:S,target:t,key:String(k||''),label:String(l||'').slice(0,80)})],{type:'application/json'}))}catch(e){}}function view(){try{if(document.visibilityState==='prerender')return;var c='';try{c=new URLSearchParams(location.search).get('from')||''}catch(e){}send('view','view',c)}catch(e){}}if(document.readyState==='complete')view();else addEventListener('load',view,{once:true});document.addEventListener('click',function(e){var el=e.target;if(!el||!el.closest)return;var ticket=el.closest('.ticket-purchase-link');if(ticket){send('ticket','ticket',(ticket.textContent||'').trim());return}var prod=el.closest('[data-catalogue-product],.directory-product-card');if(prod&&!el.closest('[data-wishlist-product],[data-favorite-booth]')){var pk=prod.getAttribute('data-catalogue-product')||prod.getAttribute('data-product-id')||'';var pl=(prod.querySelector('.directory-product-copy b')||prod.querySelector('b')||prod).textContent||'';send('product',pk,pl.trim());return}var booth=el.closest('[data-catalogue-booth],[data-directory-card][data-kind="booth"]');if(booth&&!el.closest('button,a')){var bk=booth.getAttribute('data-catalogue-booth')||booth.getAttribute('data-booth-id')||'';var bl=(booth.querySelector('h3,b')||booth).textContent||'';send('booth',bk,bl.trim())}},true)})();</script>`;
}
export async function projectStats(req,env,pid){
  const p=await ownedProject(req,env,pid);
  const link=await env.DB.prepare('SELECT s.id,s.slug,s.status FROM project_sites ps JOIN sites s ON s.id=ps.site_id WHERE ps.project_id=?').bind(pid).first();
  const params=new URL(req.url).searchParams,from=params.get('from'),to=params.get('to');
  let end=chinaDay(),length=30;
  if(from||to){
    const valid=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')&&new Date(Date.parse(value+'T00:00:00Z')).toISOString().slice(0,10)===value;
    const start=from||to,endValue=to||chinaDay();
    if(!valid(start)||!valid(endValue)||start>endValue)return json({ok:false,error:'统计日期范围无效，请使用 YYYY-MM-DD 且开始日期不晚于结束日期。'},400);
    const count=Math.round((Date.parse(endValue+'T00:00:00Z')-Date.parse(start+'T00:00:00Z'))/86400000)+1;
    if(count>366)return json({ok:false,error:'统计日期范围最多支持366天。'},400);
    length=count;end=endValue;
  }
  const days=[],endMs=Date.parse(end+'T00:00:00Z');for(let i=length-1;i>=0;i--)days.push({day:new Date(endMs-i*86400000).toISOString().slice(0,10),views:0});
  if(!link)return json({ok:true,published:false,name:p.name,days,today:0,last7:0,last30:0,total:0,channels:[],devices:['mobile','tablet','desktop'].map(device=>({device,views:0})),clicks:{booth:[],product:[],ticket:[]}});
  const {results=[]}=await env.DB.prepare('SELECT day,views FROM site_stats WHERE site_id=? AND day>=?').bind(link.id,days[0].day).all();
  const byDay=new Map(results.map(r=>[r.day,Number(r.views)||0]));for(const d of days)d.views=byDay.get(d.day)||0;
  const total=await env.DB.prepare('SELECT COALESCE(SUM(views),0) AS n FROM site_stats WHERE site_id=?').bind(link.id).first();
  const sum=list=>list.reduce((n,d)=>n+d.views,0);
  const ch=await env.DB.prepare('SELECT channel,SUM(views) AS views FROM site_channel_stats WHERE site_id=? AND day>=? GROUP BY channel ORDER BY views DESC').bind(link.id,days[0].day).all();
  const channels=(ch.results||[]).map(r=>({channel:r.channel,views:Number(r.views)||0}));
  const dv=await env.DB.prepare('SELECT device,SUM(views) AS views FROM site_device_stats WHERE site_id=? AND day>=? GROUP BY device').bind(link.id,days[0].day).all();
  const byDevice=new Map((dv.results||[]).map(r=>[r.device,Number(r.views)||0]));
  const devices=['mobile','tablet','desktop'].map(device=>({device,views:byDevice.get(device)||0}));
  const ck=await env.DB.prepare(`
    WITH totals AS (
      SELECT site_id,target,key,MAX(day) AS latest,SUM(views) AS views
      FROM site_click_stats
      WHERE site_id=? AND day BETWEEN ? AND ?
      GROUP BY site_id,target,key
    ), ranked AS (
      SELECT *,ROW_NUMBER() OVER (PARTITION BY target ORDER BY views DESC,key) AS position
      FROM totals
    )
    SELECT r.target,r.key,c.label,r.views
    FROM ranked r JOIN site_click_stats c
      ON c.site_id=r.site_id AND c.day=r.latest AND c.target=r.target AND c.key=r.key
    WHERE r.position<=10
    ORDER BY r.target,r.position
  `).bind(link.id,days[0].day,days[days.length-1].day).all();
  const clicks={booth:[],product:[],ticket:[]};
  for(const {target,key,label,views} of ck.results||[]){
    clicks[target]?.push({key,label:label||key,views:Number(views)||0});
  }
  const today=days[days.length-1].views,yesterday=days.length>1?days[days.length-2].views:0,last7=sum(days.slice(-7)),previous7=sum(days.slice(-14,-7)),last30=sum(days),tagged=channels.reduce((total,channel)=>total+channel.views,0);
  return json({ok:true,published:link.status!=='paused',name:p.name,slug:link.slug,range:{from:days[0].day,to:days[days.length-1].day,days:days.length},days,today,yesterday,last7,last30,total:Number(total?.n)||0,channels,devices,clicks,comparison:{yesterday:{current:today,previous:yesterday,delta:today-yesterday},last7:{current:last7,previous:previous7,delta:last7-previous7},last30DirectViews:Math.max(0,last30-tagged)}});
}
