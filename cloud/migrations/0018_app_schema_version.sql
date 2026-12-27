-- DB-03: application-owned schema contract (separate from Wrangler's internal
-- d1_migrations table). This is the highest migration in this checkout; every
-- later migration must upsert the new highest number in that same SQL file.
CREATE TABLE IF NOT EXISTS app_schema (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  version INTEGER NOT NULL CHECK (version >= 1)
);
INSERT INTO app_schema(id, version) VALUES (1, 18)
ON CONFLICT(id) DO UPDATE SET version = excluded.version;
