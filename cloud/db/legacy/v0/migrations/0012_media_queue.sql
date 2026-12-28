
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
