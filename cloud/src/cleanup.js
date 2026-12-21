import { collectReleasedMedia } from './media/cleanup.js';
import { now } from './core/ids.js';

export function inactiveDays(env){const n=Number(env.INACTIVE_DAYS||60);return Number.isFinite(n)&&n>0?n:60}
async function expireSessions(env, timestamp) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(timestamp.toISOString()),
    env.DB.prepare('DELETE FROM rate_limits WHERE window_start < ?')
      .bind(new Date(timestamp.getTime() - 86400000).toISOString())
  ]);
}

async function retireSites(env, timestamp) {
  const cutoff = new Date(timestamp.getTime() - inactiveDays(env) * 86400000).toISOString();
  const {results=[]} = await env.DB.prepare(
    "SELECT id,object_key FROM sites WHERE status='active' AND COALESCE(last_viewed_at,updated_at,created_at) < ?"
  ).bind(cutoff).all();
  let count = 0;
  for (const site of results) {
    const removed = now();
    const retired = await env.DB.prepare(
      "UPDATE sites SET status='inactive',removed_at=?,updated_at=? WHERE id=? AND object_key=? " +
      "AND status='active' AND COALESCE(last_viewed_at,updated_at,created_at) < ? RETURNING object_key"
    ).bind(removed,removed,site.id,site.object_key,cutoff).first();
    if (!retired) continue;
    count++;
    const archived = await env.DB.prepare('SELECT 1 FROM site_versions WHERE object_key=? LIMIT 1')
      .bind(retired.object_key).first();
    if (!archived) await env.SITES.delete(retired.object_key);
  }
  return count;
}

export async function cleanupInactiveSites(env) {
  const timestamp = new Date();
  const [count] = await Promise.all([retireSites(env,timestamp), expireSessions(env,timestamp)]);
  await collectReleasedMedia(env,timestamp);
  return count;
}
