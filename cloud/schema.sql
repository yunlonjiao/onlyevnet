-- OnlyEvent canonical fresh database schema. Generated from official migrations 0018, 0019, 0020.
-- Do not use this file as a migration against an existing database.

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  email TEXT,
  email_verified_at TEXT,
  pending_email TEXT,
  created_at TEXT NOT NULL
);
CREATE UNIQUE INDEX idx_users_email ON users(email COLLATE NOCASE) WHERE email IS NOT NULL;
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_expiry ON sessions(expires_at);
CREATE TABLE account_recovery (
  user_id TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  code_salt TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE auth_email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  target_email TEXT,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_email_tokens_user ON auth_email_tokens(user_id, kind);
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  local_project_id TEXT,
  config_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_projects_updated ON projects(user_id,updated_at);
CREATE INDEX idx_projects_local ON projects(user_id,local_project_id);
CREATE TABLE project_members (
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  created_at TEXT NOT NULL,
  PRIMARY KEY(project_id,user_id),
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_members_user ON project_members(user_id);
CREATE TABLE sites (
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
CREATE INDEX idx_sites_user ON sites(user_id);
CREATE INDEX idx_sites_slug ON sites(slug);
CREATE INDEX idx_sites_status_viewed ON sites(status,last_viewed_at);
CREATE TABLE project_state (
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
CREATE INDEX idx_project_state_user_deleted ON project_state(user_id,deleted_at);
CREATE TABLE site_versions (
  id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL,
  object_key TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE INDEX idx_site_versions_site ON site_versions(site_id,created_at DESC);
CREATE TABLE project_publications (
  project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  draft_version TEXT NOT NULL
);
CREATE TABLE site_version_stages (
  version_id TEXT NOT NULL REFERENCES site_versions(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  at TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(version_id,idx)
);
CREATE INDEX idx_version_stage_object ON site_version_stages(object_key);
CREATE TABLE site_aliases (
  old_slug TEXT PRIMARY KEY COLLATE NOCASE,
  site_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE project_sites (
  project_id TEXT PRIMARY KEY,
  site_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_project_sites_user ON project_sites(user_id);
CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  window_start TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_rate_limits_window ON rate_limits(window_start);
CREATE TABLE collect_forms (
  project_id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  open INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE collect_entries (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX idx_collect_entries_project ON collect_entries(project_id,created_at);
CREATE INDEX idx_collect_entries_request_id ON collect_entries(project_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;
CREATE TABLE site_stats (
  site_id TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE feedback (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  username TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX idx_feedback_created ON feedback(created_at);
CREATE TABLE site_channel_stats (
  site_id TEXT NOT NULL,
  channel TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,channel,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE site_device_stats (
  site_id TEXT NOT NULL,
  device TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,device,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE site_click_stats (
  site_id TEXT NOT NULL,
  day TEXT NOT NULL,
  target TEXT NOT NULL,
  key TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,day,target,key),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE ask_settings (
  project_id TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  text TEXT NOT NULL,
  answer TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  answered_at TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE
);
CREATE INDEX idx_questions_project ON questions(project_id,created_at);
CREATE TABLE site_stages (
  site_id TEXT NOT NULL,
  idx INTEGER NOT NULL,
  at TEXT NOT NULL,
  object_key TEXT NOT NULL,
  PRIMARY KEY(site_id,idx),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
CREATE TABLE signup_forms (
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
CREATE INDEX idx_signup_forms_project ON signup_forms(project_id);
CREATE TABLE signup_entries (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL,
  FOREIGN KEY(form_id) REFERENCES signup_forms(id) ON DELETE CASCADE
);
CREATE INDEX idx_signup_entries_form ON signup_entries(form_id,created_at);
CREATE INDEX idx_signup_entries_request_id ON signup_entries(form_id, json_extract(data_json,'$.requestId')) WHERE json_extract(data_json,'$.requestId') IS NOT NULL;
CREATE TABLE media_release (
  object_key TEXT PRIMARY KEY,
  unreferenced_at TEXT,
  deleting_at TEXT
);
CREATE TABLE project_copy_operations (
  user_id TEXT NOT NULL,
  request_key TEXT NOT NULL,
  target_project_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'copying',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id, request_key)
);
CREATE INDEX idx_project_copy_operations_target ON project_copy_operations(target_project_id);
CREATE TABLE app_schema (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL CHECK (version >= 1)
);
CREATE TABLE media_objects (
  object_key TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('original','variant','collect','other')),
  storage_state TEXT NOT NULL DEFAULT 'present' CHECK (storage_state IN ('present','missing','deleting')),
  content_hash TEXT,
  bytes INTEGER NOT NULL DEFAULT 0 CHECK (bytes >= 0),
  mime TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
, project_id TEXT);
CREATE INDEX idx_media_objects_state ON media_objects(storage_state);
CREATE INDEX idx_media_objects_hash ON media_objects(content_hash) WHERE content_hash IS NOT NULL;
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
CREATE INDEX idx_media_objects_project ON media_objects(project_id);

INSERT INTO app_schema(id, version) VALUES (1, 20);
