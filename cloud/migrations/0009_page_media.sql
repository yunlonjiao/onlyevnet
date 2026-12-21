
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
