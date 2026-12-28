PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  email TEXT,
  email_verified_at TEXT,
  pending_email TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email COLLATE NOCASE) WHERE email IS NOT NULL;

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS account_recovery (
  user_id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  code_salt TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS auth_email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  target_email TEXT,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_email_tokens_user ON auth_email_tokens(user_id, kind);


CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  local_project_id TEXT,
  config_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_updated ON projects(user_id,updated_at);
CREATE INDEX IF NOT EXISTS idx_projects_local ON projects(user_id,local_project_id);

CREATE TABLE IF NOT EXISTS project_members (
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  created_at TEXT NOT NULL,
  PRIMARY KEY(project_id,user_id),
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_members_user ON project_members(user_id);

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE COLLATE NOCASE,
  title TEXT NOT NULL DEFAULT '',
  object_key TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active',
  last_viewed_at TEXT,
  removed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_sites_user ON sites(user_id);
CREATE INDEX IF NOT EXISTS idx_sites_slug ON sites(slug);
CREATE INDEX IF NOT EXISTS idx_sites_status_viewed ON sites(status,last_viewed_at);


CREATE TABLE IF NOT EXISTS project_state (
  project_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  published_at TEXT,
  published_config_json TEXT,
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_project_state_user_deleted ON project_state(user_id,deleted_at);

CREATE TABLE IF NOT EXISTS site_versions (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  object_key TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_site_versions_site ON site_versions(site_id,created_at DESC);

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

CREATE TABLE IF NOT EXISTS site_aliases (
  old_slug TEXT PRIMARY KEY COLLATE NOCASE,
  site_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS project_sites (
  project_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_project_sites_user ON project_sites(user_id);

CREATE TABLE IF NOT EXISTS project_media (
  project_id TEXT NOT NULL,
  object_key TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY(project_id, object_key),
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_project_media_key ON project_media(object_key);

CREATE TABLE IF NOT EXISTS rate_limits (
  key TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window ON rate_limits(window_start);

-- Circle (社团) collection: organizers share a link, circle leaders submit their info, organizers approve.
CREATE TABLE IF NOT EXISTS collect_forms (
  project_id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  open INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS collect_entries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_collect_entries_project ON collect_entries(project_id,created_at);
CREATE INDEX IF NOT EXISTS idx_collect_entries_request_id ON collect_entries(project_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;

-- Page views of visitor sites, one counter per site and day (China time). No visitor data is stored.
CREATE TABLE IF NOT EXISTS site_stats (
  site_id TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

-- Feedback from organizers, read by the operator with a D1 query. Removed together with the account.
CREATE TABLE IF NOT EXISTS feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_feedback_created ON feedback(created_at);

-- Visits that arrived through a tagged link (?from=weibo), counted per site, channel and day.
CREATE TABLE IF NOT EXISTS site_channel_stats (
  site_id TEXT NOT NULL,
  channel TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,channel,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

-- Anonymous device class per visit (mobile/tablet/desktop, from User-Agent only).
CREATE TABLE IF NOT EXISTS site_device_stats (
  site_id TEXT NOT NULL,
  device TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,device,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

-- Anonymous click heat: which booth/product/ticket link was opened, counted per day.
CREATE TABLE IF NOT EXISTS site_click_stats (
  site_id TEXT NOT NULL,
  day TEXT NOT NULL,
  target TEXT NOT NULL,
  key TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,day,target,key),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

-- Visitor question centre: an opt-in box on the visitor site, answered by the organizer.
CREATE TABLE IF NOT EXISTS ask_settings (
  project_id TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  text TEXT NOT NULL,
  answer TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  answered_at TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_questions_project ON questions(project_id,created_at);

-- Staged reveal: later versions of a visitor site that go live at a set time. They are only
-- served once their time has passed, so content that is not public yet is never sent early.
CREATE TABLE IF NOT EXISTS site_stages (
  site_id TEXT NOT NULL,
  idx INTEGER NOT NULL,
  at TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(site_id,idx),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);

-- Sign-up forms (COS, photographer, volunteer, custom): one public link per form, entries reviewed by the organizer.
CREATE TABLE IF NOT EXISTS signup_forms (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  config_json TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  open INTEGER NOT NULL DEFAULT 1,
  revision INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_signup_forms_project ON signup_forms(project_id);
CREATE TABLE IF NOT EXISTS signup_entries (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  FOREIGN KEY(form_id) REFERENCES signup_forms(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_signup_entries_form ON signup_entries(form_id,created_at);
CREATE INDEX IF NOT EXISTS idx_signup_entries_request_id ON signup_entries(form_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;

CREATE TABLE IF NOT EXISTS media_release (
  object_key TEXT PRIMARY KEY,
  unreferenced_at TEXT,
  deleting_at TEXT
);

-- Immutable HTML keys are shared by live pages and archived versions.
CREATE TABLE IF NOT EXISTS page_media (
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  page_key TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(page_key,object_key)
);
CREATE INDEX IF NOT EXISTS page_media_object ON page_media(object_key);
CREATE INDEX IF NOT EXISTS page_media_site ON page_media(site_id);
CREATE TRIGGER IF NOT EXISTS page_media_claim AFTER INSERT ON page_media
BEGIN
  UPDATE media_release SET unreferenced_at=NULL,deleting_at=NULL WHERE object_key=NEW.object_key;
END;

-- A page with no images is also a completed scan.
CREATE TABLE IF NOT EXISTS indexed_pages (
  page_key TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS indexed_pages_site ON indexed_pages(site_id);
CREATE VIEW IF NOT EXISTS retained_pages(site_id,page_key) AS
  SELECT id,object_key FROM sites WHERE status<>'inactive'
  UNION ALL SELECT site_id,object_key FROM site_stages
  UNION ALL SELECT site_id,object_key FROM site_versions
  UNION ALL SELECT v.site_id,s.object_key FROM site_version_stages s
    JOIN site_versions v ON v.id=s.version_id;

-- Keep only identifiers in the queue. A changed revision invalidates a scan in flight.
CREATE TABLE IF NOT EXISTS media_documents (
  kind TEXT NOT NULL,
  source_id TEXT NOT NULL,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  revision TEXT NOT NULL DEFAULT (hex(randomblob(16))),
  pending INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY(kind,source_id)
);
CREATE INDEX IF NOT EXISTS media_documents_pending ON media_documents(pending);
CREATE INDEX IF NOT EXISTS media_documents_project ON media_documents(project_id);
CREATE TABLE IF NOT EXISTS document_media (
  kind TEXT NOT NULL,
  source_id TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(kind,source_id,object_key),
  FOREIGN KEY(kind,source_id) REFERENCES media_documents(kind,source_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS document_media_key ON document_media(object_key);

INSERT OR IGNORE INTO media_documents(kind,source_id,project_id)
  SELECT 'draft',id,id FROM projects WHERE config_json IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS draft_index_insert AFTER INSERT ON projects
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('draft',NEW.id,NEW.id);
END;
CREATE TRIGGER IF NOT EXISTS draft_index_change AFTER UPDATE OF config_json ON projects
WHEN OLD.config_json IS NOT NEW.config_json
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('draft',NEW.id,NEW.id)
    ON CONFLICT(kind,source_id) DO UPDATE SET pending=1,revision=excluded.revision;
END;
CREATE TRIGGER IF NOT EXISTS draft_index_delete AFTER DELETE ON projects
BEGIN
  DELETE FROM media_documents WHERE kind='draft' AND source_id=OLD.id;
END;

INSERT OR IGNORE INTO media_documents(kind,source_id,project_id)
  SELECT 'published',project_id,project_id FROM project_state WHERE published_config_json IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS published_index_insert AFTER INSERT ON project_state
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('published',NEW.project_id,NEW.project_id);
END;
CREATE TRIGGER IF NOT EXISTS published_index_change AFTER UPDATE OF published_config_json ON project_state
WHEN OLD.published_config_json IS NOT NEW.published_config_json
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('published',NEW.project_id,NEW.project_id)
    ON CONFLICT(kind,source_id) DO UPDATE SET pending=1,revision=excluded.revision;
END;
CREATE TRIGGER IF NOT EXISTS published_index_delete AFTER DELETE ON project_state
BEGIN
  DELETE FROM media_documents WHERE kind='published' AND source_id=OLD.project_id;
END;

INSERT OR IGNORE INTO media_documents(kind,source_id,project_id)
  SELECT 'collect',id,project_id FROM collect_entries WHERE data_json IS NOT NULL;
CREATE TRIGGER IF NOT EXISTS collect_index_insert AFTER INSERT ON collect_entries
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('collect',NEW.id,NEW.project_id);
END;
CREATE TRIGGER IF NOT EXISTS collect_index_change AFTER UPDATE OF data_json ON collect_entries
WHEN OLD.data_json IS NOT NEW.data_json
BEGIN
  INSERT INTO media_documents(kind,source_id,project_id) VALUES('collect',NEW.id,NEW.project_id)
    ON CONFLICT(kind,source_id) DO UPDATE SET pending=1,revision=excluded.revision;
END;
CREATE TRIGGER IF NOT EXISTS collect_index_delete AFTER DELETE ON collect_entries
BEGIN
  DELETE FROM media_documents WHERE kind='collect' AND source_id=OLD.id;
END;
CREATE VIEW IF NOT EXISTS pending_media AS
  SELECT d.kind,d.source_id,d.project_id,d.revision,s.config_json AS payload
  FROM media_documents d CROSS JOIN projects s
  WHERE d.pending=1 AND d.kind='draft' AND s.id=d.source_id
  UNION ALL
  SELECT d.kind,d.source_id,d.project_id,d.revision,s.published_config_json AS payload
  FROM media_documents d CROSS JOIN project_state s
  WHERE d.pending=1 AND d.kind='published' AND s.project_id=d.source_id
  UNION ALL
  SELECT d.kind,d.source_id,d.project_id,d.revision,s.data_json AS payload
  FROM media_documents d CROSS JOIN collect_entries s
  WHERE d.pending=1 AND d.kind='collect' AND s.id=d.source_id;

CREATE TABLE IF NOT EXISTS missing_pages (
  page_key TEXT PRIMARY KEY,
  site_id TEXT NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  attempts INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS missing_pages_site ON missing_pages(site_id);
CREATE TRIGGER IF NOT EXISTS clear_missing_page AFTER INSERT ON indexed_pages
BEGIN
  DELETE FROM missing_pages WHERE page_key=NEW.page_key;
END;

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
CREATE TABLE IF NOT EXISTS project_copy_operations (
  user_id TEXT NOT NULL,
  request_key TEXT NOT NULL,
  target_project_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'copying',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, request_key)
);
CREATE INDEX IF NOT EXISTS idx_project_copy_operations_target ON project_copy_operations(target_project_id);

-- V1 unified media model foundation. Metadata only for now: old cleanup still
-- decides retention until the staged migration switches authority.
CREATE TABLE IF NOT EXISTS media_objects (
  object_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('original','variant','collect','other')),
  storage_state TEXT NOT NULL DEFAULT 'present' CHECK (storage_state IN ('present','missing','deleting')),
  content_hash TEXT,
  bytes INTEGER NOT NULL DEFAULT 0 CHECK (bytes >= 0),
  mime TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_media_objects_state ON media_objects(storage_state);
CREATE INDEX IF NOT EXISTS idx_media_objects_hash ON media_objects(content_hash) WHERE content_hash IS NOT NULL;
CREATE TABLE IF NOT EXISTS media_object_references (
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
CREATE INDEX IF NOT EXISTS idx_media_object_references_key ON media_object_references(object_key);
CREATE INDEX IF NOT EXISTS idx_media_object_references_scope ON media_object_references(project_id, scope, scope_id);

-- Application schema contract used by the Worker compatibility gate (DB-03).
CREATE TABLE IF NOT EXISTS app_schema (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL CHECK (version >= 1)
);
INSERT INTO app_schema(id, version) VALUES (1, 19)
ON CONFLICT(id) DO UPDATE SET version = excluded.version;
