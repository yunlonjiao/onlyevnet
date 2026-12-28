-- Round69 official resource metadata foundation. Additive only: existing
-- uploads/Media release/cleanup tables keep working until callers are wired.
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  content_hash TEXT NOT NULL,
  original_key TEXT NOT NULL,
  bytes INTEGER NOT NULL DEFAULT 0,
  mime_type TEXT NOT NULL,
  width INTEGER,
  height INTEGER,
  status TEXT NOT NULL DEFAULT 'ready',
  variant_version TEXT NOT NULL DEFAULT 'v1',
  created_at TEXT NOT NULL,
  UNIQUE(project_id, content_hash)
);
CREATE INDEX IF NOT EXISTS idx_assets_project ON assets(project_id);
CREATE INDEX IF NOT EXISTS idx_assets_original_key ON assets(original_key);

CREATE TABLE IF NOT EXISTS asset_variants (
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  width INTEGER NOT NULL,
  format TEXT NOT NULL DEFAULT 'webp',
  variant_version TEXT NOT NULL DEFAULT 'v1',
  object_key TEXT NOT NULL,
  bytes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(asset_id, width, format, variant_version)
);
CREATE INDEX IF NOT EXISTS idx_asset_variants_object_key ON asset_variants(object_key);

CREATE TABLE IF NOT EXISTS asset_references (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  scope TEXT NOT NULL,
  scope_id TEXT NOT NULL,
  owner_type TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  field TEXT NOT NULL,
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL,
  PRIMARY KEY(project_id, scope, scope_id, owner_type, owner_id, field)
);
CREATE INDEX IF NOT EXISTS idx_asset_references_asset ON asset_references(asset_id);
CREATE INDEX IF NOT EXISTS idx_asset_references_scope ON asset_references(project_id, scope, scope_id);
