-- Remove the save-path instr() scan of the global media_release table.
-- Draft saves now reconcile only their changed media keys inside the same
-- optimistically guarded D1 batch (cloud/src/media/project-media.js).
-- Apply this migration BEFORE deploying the new Worker (DB-03). Between the
-- migration and the rollout an old Worker may keep project_media registrations
-- that it would otherwise have moved to media_release: that is conservative
-- (protected media, delayed release), never an early delete. Re-adding a key is
-- still protected by draft_index_change + cleanup pending/indexed references.
-- Existing rows and the two-table resource model stay unchanged.
DROP TRIGGER IF EXISTS draft_media_release;
