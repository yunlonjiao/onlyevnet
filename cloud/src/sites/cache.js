import { publicUrl } from '../core/http.js';

// A republish must not wait for the 15s edge cache to expire.
export async function purgeSiteCache(req, env, slug) {
  const stores = /** @type {any} */ (globalThis.caches);
  const cache = stores?.default;
  if (!cache) return;
  const url = publicUrl(env, slug, req);
  await cache.delete(new Request(url)).catch(() => {});
}
