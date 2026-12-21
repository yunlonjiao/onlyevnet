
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
