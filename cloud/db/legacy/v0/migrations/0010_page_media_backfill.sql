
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
