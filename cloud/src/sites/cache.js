import { publicUrl } from '../core/http.js';

export const SITE_CACHE_SECONDS = 15;
export const SITE_CACHE_CONTROL = `public, max-age=0, s-maxage=${SITE_CACHE_SECONDS}`;

export function siteCache() {
  const stores = /** @type {any} */ (globalThis.caches);
  return stores?.default || null;
}

// Cache entries are immutable for one public site version. Path, query string
// and the old unversioned entry cannot collide: every match/put includes the
// current version token retrieved from D1. A slow cache.put() for V1 can only
// finish under V1's key after V2 is published, so it can never overwrite V2.
export function siteCacheVersion(site) {
  return [site?.updated_at || '', site?.object_key || '', site?.stage_key || '', site?.ask_enabled ? '1' : '0'].join('|');
}

export function siteCacheKey(env, slug, req, version = '') {
  const url = new URL(publicUrl(env, slug, req));
  url.search = '';
  if (version) url.searchParams.set('__oe_site_version', version);
  return new Request(url.toString(), {method: 'GET'});
}

// Deleting the legacy unversioned entry is hygiene only. Versioned entries are
// never read again after a publish/rename/delete; old physical entries expire
// by s-maxage. Cache API deletes are per-colo and must not gate business writes.
export async function purgeSiteCache(req, env, slug) {
  const cache = siteCache();
  if (!cache || typeof cache.delete !== 'function') return false;
  return await cache.delete(siteCacheKey(env, slug, req));
}
