CREATE TABLE IF NOT EXISTS project_publications (
  project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  draft_version TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS site_version_stages (
  version_id TEXT NOT NULL REFERENCES site_versions(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  at TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(version_id,idx)
);
CREATE INDEX IF NOT EXISTS idx_version_stage_object ON site_version_stages(object_key);
