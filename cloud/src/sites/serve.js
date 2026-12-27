import { insertWidgets } from './page.js';
import { HTML_HEADERS, html, redirect, publicUrl } from '../core/http.js';
import { now } from '../core/ids.js';
import { cleanSlug } from '../core/validation.js';
import { siteTracker } from '../stats.js';
import { askTarget, askWidget } from '../forms/questions.js';
import { SITE_CACHE_CONTROL, siteCache, siteCacheKey, siteCacheVersion } from './cache.js';
import { requireCompatibleSchema } from '../core/schema.js';

// Read the publication and its active stage from the same database snapshot.
function currentSite(env, slug) {
  return env.DB.prepare(
    'SELECT s.id,s.slug,s.object_key,s.status,' +
    's.updated_at,COALESCE(CASE WHEN ps.project_id IS NOT NULL AND st.project_id IS NOT NULL THEN a.enabled ELSE 0 END,0) AS ask_enabled,' +
    '(SELECT object_key FROM site_stages WHERE site_id=s.id AND at<=? ' +
    'ORDER BY at DESC,idx DESC LIMIT 1) AS stage_key FROM sites s ' +
    'LEFT JOIN project_sites ps ON ps.site_id=s.id ' +
    'LEFT JOIN project_state st ON st.project_id=ps.project_id AND st.deleted_at IS NULL ' +
    'LEFT JOIN ask_settings a ON a.project_id=ps.project_id WHERE s.slug=? COLLATE NOCASE'
  ).bind(now(),slug).first();
}

async function resolveAlias(req, env, slug) {
  const alias = await env.DB.prepare(
    'SELECT s.slug FROM site_aliases a JOIN sites s ON s.id=a.site_id WHERE a.old_slug=? COLLATE NOCASE'
  ).bind(slug).first();
  if (alias) return redirect(publicUrl(env,alias.slug,req),301,{'cache-control':'public,max-age=3600'});
  return html('<!doctype html><meta charset=utf-8><title>网站不存在</title><style>body{font-family:system-ui;padding:40px}</style><h1>网站不存在</h1><p>这个活动网站还没有发布。</p>',404);
}

async function activePage(env, site) {
  if (site.stage_key) {
    const page = await env.SITES.get(site.stage_key);
    if (page) return page;
  }
  return env.SITES.get(site.object_key);
}

async function renderPage(env, site, object) {
  const ask = await askTarget(env,site.slug).catch(error => console.error(error));
  const widgets = (ask?.enabled ? askWidget(site.slug) : '') + siteTracker(site.slug);
  return insertWidgets(object.body, widgets);
}

export async function serveSlug(req, env, slug, ctx) {
  slug = cleanSlug(slug);
  if (!slug) return html('网站不存在',404);
  const readOnly = req.method === 'GET' || req.method === 'HEAD';
  const unavailable = await requireCompatibleSchema(env);
  if (unavailable) return unavailable;
  const site = await currentSite(env,slug);
  if (!site) return resolveAlias(req,env,slug);
  if (site.status === 'paused') return html('活动网站已下线',404);
  if (site.status === 'inactive') {
    return html('<!doctype html><meta charset=utf-8><title>网站暂时下线</title><style>body{font-family:system-ui;padding:40px;max-width:720px;margin:auto}</style><h1>网站暂时下线</h1><p>该网站长时间没有访问，公开版本已自动休眠。主办方重新发布即可恢复，编辑数据不会删除。</p>',410,{'cache-control':'no-store'});
  }
  const cache = readOnly ? siteCache() : null;
  const cacheKey = cache && typeof cache.match === 'function' && typeof cache.put === 'function'
    ? siteCacheKey(env, slug, req, siteCacheVersion(site)) : null;
  if (cacheKey) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached) {
        const headers = new Headers(cached.headers);
        headers.set('x-onlyevent-cache', 'HIT');
        return new Response(req.method === 'HEAD' ? null : cached.body, {status: cached.status, statusText: cached.statusText, headers});
      }
    } catch (error) {
      console.warn('[cache] match failed', error?.message || error);
    }
  }
  const page = await activePage(env,site);
  if (!page) return html('网站文件不存在',404);
  const track = env.DB.prepare('UPDATE sites SET last_viewed_at=? WHERE id=?')
    .bind(now(),site.id).run().catch(error => console.error(error));
  if (ctx?.waitUntil) ctx.waitUntil(track);
  else await track;
  const headers = new Headers(HTML_HEADERS);
  headers.set('cache-control',SITE_CACHE_CONTROL);
  headers.set('x-onlyevent-site',slug);
  headers.set('x-content-type-options','nosniff');
  headers.set('referrer-policy','strict-origin-when-cross-origin');
  const response = new Response(await renderPage(env,site,page),{headers});
  if (!cacheKey) return response;
  const store = cache.put(cacheKey, response.clone()).catch(error => console.warn('[cache] put failed', error?.message || error));
  if (ctx?.waitUntil) ctx.waitUntil(store);
  else await store;
  const outputHeaders = new Headers(response.headers);
  outputHeaders.set('x-onlyevent-cache','MISS');
  return new Response(req.method === 'HEAD' ? null : response.body, {status: response.status, statusText: response.statusText, headers: outputHeaders});
}
