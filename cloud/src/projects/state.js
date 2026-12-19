import { now } from '../core/ids.js';

export async function ensureProjectState(env, projectId, userId) {
  const time = now();
  await env.DB.prepare(
    'INSERT INTO project_state(project_id,user_id,created_at,updated_at) VALUES(?,?,?,?) ON CONFLICT(project_id) DO NOTHING'
  ).bind(projectId,userId,time,time).run();
}

export const trashRetentionMs = 30 * 86400000;

// SQL predicate for writes that race with "move to recycle bin": the project must
// still be live at the moment the transaction runs. Bind the project id once at the
// position where the predicate is placed.
export const ACTIVE_PROJECT_SQL = 'EXISTS (SELECT 1 FROM project_state ps WHERE ps.project_id=? AND ps.deleted_at IS NULL)';

export function trashTiming(deletedAt, serverTime) {
  return {serverTime, expiresAt:new Date(Date.parse(deletedAt)+trashRetentionMs).toISOString()};
}
