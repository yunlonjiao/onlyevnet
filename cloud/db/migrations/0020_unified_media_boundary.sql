-- Complete the migration to the unified media model. media_release remains
-- the cleanup queue; media_objects/media_object_references are the only
-- ownership/reference tables. Legacy bookkeeping is no longer written or read.
ALTER TABLE media_objects ADD COLUMN project_id TEXT;
CREATE INDEX IF NOT EXISTS idx_media_objects_project ON media_objects(project_id);

DROP TRIGGER IF EXISTS page_media_claim;
DROP TRIGGER IF EXISTS clear_missing_page;
DROP TRIGGER IF EXISTS draft_index_insert;
DROP TRIGGER IF EXISTS draft_index_change;
DROP TRIGGER IF EXISTS draft_index_delete;
DROP TRIGGER IF EXISTS published_index_insert;
DROP TRIGGER IF EXISTS published_index_change;
DROP TRIGGER IF EXISTS published_index_delete;
DROP TRIGGER IF EXISTS collect_index_insert;
DROP TRIGGER IF EXISTS collect_index_change;
DROP TRIGGER IF EXISTS collect_index_delete;
DROP VIEW IF EXISTS pending_media;
DROP VIEW IF EXISTS retained_pages;
DROP TABLE IF EXISTS document_media;
DROP TABLE IF EXISTS media_documents;
DROP TABLE IF EXISTS missing_pages;
DROP TABLE IF EXISTS indexed_pages;
DROP TABLE IF EXISTS page_media;
DROP TABLE IF EXISTS asset_references;
DROP TABLE IF EXISTS asset_variants;
DROP TABLE IF EXISTS assets;
DROP TABLE IF EXISTS project_media;
UPDATE app_schema SET version = 20 WHERE id = 1;
