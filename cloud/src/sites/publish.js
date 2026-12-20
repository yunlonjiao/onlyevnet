import { json } from '../core/http.js';
import { now, id } from '../core/ids.js';
import { bodyJson, cleanSlug, cleanText } from '../core/validation.js';
import { publicUrl } from '../core/http.js';
import { requireUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { projectFor } from '../projects/access.js';
import { currentProjectSite } from './access.js';
import { publicationStatements, siteUrlStatement, archiveCurrentSiteVersion } from './history.js';
import { RESERVED_SUBDOMAINS } from './host.js';

export const MAX_SITE_HTML_BYTES = 25 * 1024 * 1024;

// A republish must not wait for the 15s edge cache to expire.
async function purgeSiteCache(req, env, slug) {
  const cache = globalThis.caches?.default;
  if (!cache) return;
  const urls = [publicUrl(env, slug, req), new URL('/__site-meta/' + encodeURIComponent(slug), req.url).href];
  await Promise.all(urls.map(url => cache.delete(new Request(url)).catch(() => {})));
}

export async function createSite(req,env){const u=await requireUser(req,env);await rateLimit(env,'site:'+u.id,20,3600);const p=await projectFor(req,env,u);if(!p)return json({ok:false,error:'请先创建活动项目'},400);if(p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以发布网站'},403);const existing=await currentProjectSite(req,env,u,p);if(existing)return json({ok:false,error:'当前活动已经有发布网站，请直接更新'},409);const b=await bodyJson(req),slug=cleanSlug(b.slug),title=cleanText(b.title,200),siteHtml=String(b.html||'');if(!slug||slug.length<3)return json({ok:false,error:'网址名称至少 3 个字符'},400);
  if (RESERVED_SUBDOMAINS.has(slug)) return json({ok:false,code:'RESERVED_SLUG',error:'这个网址是系统保留名称，请换一个网址名称'},400);
  if(!siteHtml.trim())return json({ok:false,error:'网站 HTML 不能为空'},400);if(new TextEncoder().encode(siteHtml).byteLength>MAX_SITE_HTML_BYTES)return json({ok:false,error:'网站文件超过 25MB，请压缩图片后再发布'},413);if(await env.DB.prepare('SELECT id FROM sites WHERE slug=? COLLATE NOCASE').bind(slug).first())return json({ok:false,error:'这个网址已经被使用'},409);if(await env.DB.prepare('SELECT old_slug FROM site_aliases WHERE old_slug=? COLLATE NOCASE').bind(slug).first())return json({ok:false,error:'这个网址曾被使用，请换一个网址名称'},409);const siteId=id('site'),key=`sites/${siteId}/site.html`,created=now();await env.SITES.put(key,siteHtml,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{owner:u.id,slug,project:p.id}});const url = publicUrl(env, slug, req);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO sites(id,user_id,slug,title,object_key,size_bytes,status,last_viewed_at,created_at,updated_at)
      VALUES(?,?,?,?,?,?,?,?,?,?)`).bind(siteId,u.id,slug,title,key,new TextEncoder().encode(siteHtml).byteLength,'active',created,created,created),
    env.DB.prepare('INSERT INTO project_sites(project_id,site_id,user_id,created_at,updated_at) VALUES(?,?,?,?,?)')
      .bind(p.id,siteId,u.id,created,created),
    ...publicationStatements(env, p, url, created)
  ]);
  return json({ok:true,site:{id:siteId,project_id:p.id,slug,title,status:'active',last_viewed_at:created,url,created_at:created,updated_at:created}},201)}
export async function updateSite(req,env,siteId){const u=await requireUser(req,env);await rateLimit(env,'site-update:'+u.id,120,3600);const p=await projectFor(req,env,u);if(!p)return json({ok:false,error:'请先创建活动项目'},400);if(p.user_id!==u.id)return json({ok:false,error:'只有活动创建者可以发布网站'},403);const site=await currentProjectSite(req,env,u,p);if(!site||site.id!==siteId)return json({ok:false,code:'SITE_NOT_FOUND',error:'这个网站已经被删除或不属于当前活动'},404);const b=await bodyJson(req),slug=b.slug===undefined?site.slug:cleanSlug(b.slug);if(!slug||slug.length<3)return json({ok:false,error:'网址名称至少 3 个字符'},400);
  if (RESERVED_SUBDOMAINS.has(slug)) return json({ok:false,code:'RESERVED_SLUG',error:'这个网址是系统保留名称，请换一个网址名称'},400);
  if(slug!==site.slug){if(await env.DB.prepare('SELECT id FROM sites WHERE slug=? COLLATE NOCASE AND id<>?').bind(slug,siteId).first())return json({ok:false,error:'这个网址已经被使用'},409);if(await env.DB.prepare('SELECT site_id FROM site_aliases WHERE old_slug=? COLLATE NOCASE AND site_id<>?').bind(slug,siteId).first())return json({ok:false,error:'这个网址曾被其他网站使用'},409)}const title=b.title===undefined?site.title:cleanText(b.title,200);let size=site.size_bytes;if(b.html!==undefined){const siteHtml=String(b.html||'');if(!siteHtml.trim())return json({ok:false,error:'网站 HTML 不能为空'},400);if(new TextEncoder().encode(siteHtml).byteLength>MAX_SITE_HTML_BYTES)return json({ok:false,error:'网站文件超过 25MB，请压缩图片后再发布'},413);await archiveCurrentSiteVersion(env,site);await env.SITES.put(site.object_key,siteHtml,{httpMetadata:{contentType:'text/html; charset=utf-8'},customMetadata:{owner:u.id,slug,project:p.id}});size=new TextEncoder().encode(siteHtml).byteLength}const updated = now(), url = publicUrl(env, slug, req);
  const changes = [];
  if (slug !== site.slug) {
    changes.push(env.DB.prepare(`INSERT INTO site_aliases(old_slug,site_id,created_at) VALUES(?,?,?)
      ON CONFLICT(old_slug) DO UPDATE SET site_id=excluded.site_id,created_at=excluded.created_at`)
      .bind(site.slug, siteId, updated));
  }
  await env.DB.batch([
    ...changes,
    env.DB.prepare(`UPDATE sites SET slug=?,title=?,size_bytes=?,status='active',removed_at=NULL,last_viewed_at=?,updated_at=?
      WHERE id=? AND user_id=?`).bind(slug,title,size,updated,updated,siteId,u.id),
    env.DB.prepare('UPDATE project_sites SET updated_at=? WHERE project_id=? AND site_id=?').bind(updated,p.id,siteId),
    ...(b.html === undefined ? [siteUrlStatement(env, p, url)] : publicationStatements(env, p, url, updated))
  ]);
  await purgeSiteCache(req,env,slug);return json({ok:true,site:{id:siteId,project_id:p.id,slug,title,size_bytes:size,status:'active',last_viewed_at:updated,url,updated_at:updated}})}
