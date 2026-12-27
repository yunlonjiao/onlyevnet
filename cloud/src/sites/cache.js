import { publicUrl } from '../core/http.js';

export const SITE_CACHE_SECONDS = 15;
export const SITE_CACHE_CONTROL = `public, max-age=0, s-maxage=${SITE_CACHE_SECONDS}`;

export function siteCache() {
  const stores = /** @type {any} */ (globalThis.caches);
  return stores?.default || null;
}

// One canonical root URL is used for match, put and delete. The visitor handler
// returns the same HTML for every path/query, so using the raw request URL would
// create duplicate entries that purge could never remove.
export function siteCacheKey(env, slug, req) {
  return new Request(publicUrl(env, slug, req), {method: 'GET'});
}

// A republish must not wait for the edge TTL to expire. Cache API is per-colo;
// other locations may still serve the previous version until s-maxage elapses.
export async function purgeSiteCache(req, env, slug) {
  const cache = siteCache();
  if (!cache || typeof cache.delete !== 'function') return false;
  // Let rejection reach publish's post-commit catch so the already-committed
  // publication stays successful but the maintenance failure is observable.
  return await cache.delete(siteCacheKey(env, slug, req));
}
