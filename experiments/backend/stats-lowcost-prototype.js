// NOT WIRED TO THE WORKER. Low-risk prototype for Round65B comparison:
// tracker view stats without a separate SELECT sites by slug. Each UPSERT
// resolves the site id from the slug in the same batched statement and
// RETURNING lets us keep the existing 404 for unknown slugs.
import {json} from '../../cloud/src/core/http.js';
import {bodyJson,cleanSlug} from '../../cloud/src/core/validation.js';
import {BOT_UA,chinaDay,deviceOf} from '../../cloud/src/stats.js';

export async function trackViewPrototype(req,env){
  const body=await bodyJson(req),slug=cleanSlug(body?.slug);
  if(!slug)return json({ok:false,error:'网站参数无效'},400);
  const ua=req.headers.get('user-agent')||'';
  const purpose=(req.headers.get('purpose')||req.headers.get('sec-purpose')||req.headers.get('x-purpose')||req.headers.get('x-moz')||'').toLowerCase();
  // Bots/prefetch do not contribute stats; skipping D1 here is also part of
  // the cost saving and cannot alter any human-visible count.
  if(!ua||BOT_UA.test(ua)||/prefetch|prerender|preview/.test(purpose))return json({ok:true});
  const day=chinaDay(),from=String(body?.channel||body?.label||'').toLowerCase();
  const statements=[
    env.DB.prepare('INSERT INTO site_stats(site_id,day,views) SELECT id,?,1 FROM sites WHERE slug=? COLLATE NOCASE ON CONFLICT(site_id,day) DO UPDATE SET views=views+1 RETURNING site_id').bind(day,slug),
    env.DB.prepare('INSERT INTO site_device_stats(site_id,device,day,views) SELECT id,?,?,1 FROM sites WHERE slug=? COLLATE NOCASE ON CONFLICT(site_id,device,day) DO UPDATE SET views=views+1 RETURNING site_id').bind(deviceOf(ua),day,slug)
  ];
  if(/^[a-z0-9_-]{1,20}$/.test(from))statements.push(env.DB.prepare('INSERT INTO site_channel_stats(site_id,channel,day,views) SELECT id,?,?,1 FROM sites WHERE slug=? COLLATE NOCASE ON CONFLICT(site_id,channel,day) DO UPDATE SET views=views+1 RETURNING site_id').bind(from,day,slug));
  const results=await env.DB.batch(statements);
  if(!results?.[0]?.results?.length)return json({ok:false,error:'网站不存在'},404);
  return json({ok:true});
}
