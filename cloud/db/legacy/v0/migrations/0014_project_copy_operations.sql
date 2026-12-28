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
