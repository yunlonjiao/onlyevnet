-- V1 additive foundation for the unified media model. This migration only
-- creates metadata tables; legacy cleanup remains the sole deletion authority
-- until backfill/shadow/dual-write and authority switch are completed.
CREATE TABLE media_objects (
  object_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('original','variant','collect','other')),
  storage_state TEXT NOT NULL DEFAULT 'present' CHECK (storage_state IN ('present','missing','deleting')),
  content_hash TEXT,
  bytes INTEGER NOT NULL DEFAULT 0 CHECK (bytes >= 0),
  mime TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX idx_media_objects_state ON media_objects(storage_state);
CREATE INDEX idx_media_objects_hash ON media_objects(content_hash) WHERE content_hash IS NOT NULL;

-- A reference position stores one object occurrence. The same field/page can
-- therefore hold many objects without overwriting earlier ones. `scope_id` is
-- deliberately generic: site/stage/version/entry/draft IDs are resolved by the
-- code that owns that root; no legacy table is made the new authority here.
CREATE TABLE media_object_references (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  scope TEXT NOT NULL CHECK (scope IN ('draft','published','version','stage','collect')),
  scope_id TEXT NOT NULL,
  owner_kind TEXT NOT NULL CHECK (owner_kind IN ('field','html','content')),
  owner_path TEXT NOT NULL,
  occurrence INTEGER NOT NULL CHECK (occurrence >= 0),
  object_key TEXT NOT NULL REFERENCES media_objects(object_key) ON DELETE RESTRICT,
  created_at TEXT NOT NULL,
  PRIMARY KEY (project_id, scope, scope_id, owner_kind, owner_path, occurrence)
);
CREATE INDEX idx_media_object_references_key ON media_object_references(object_key);
CREATE INDEX idx_media_object_references_scope ON media_object_references(project_id, scope, scope_id);

UPDATE app_schema SET version = 19 WHERE id = 1;
