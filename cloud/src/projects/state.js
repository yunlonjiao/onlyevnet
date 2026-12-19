import { now } from '../core/ids.js';

export async function ensureProjectState(env, projectId, userId) {
  const time = now();
  await env.DB.prepare(
    'INSERT INTO project_state(project_id,user_id,created_at,updated_at) VALUES(?,?,?,?) ON CONFLICT(project_id) DO NOTHING'
  ).bind(projectId,userId,time,time).run();
}

export const trashRetentionMs = 30 * 86400000;

export function trashTiming(deletedAt, serverTime) {
  return {serverTime, expiresAt:new Date(Date.parse(deletedAt)+trashRetentionMs).toISOString()};
}
