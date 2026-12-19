-- Media cleanup now claims a due object before touching R2. The claim is cleared
-- when a draft references the object again, so cleanup must re-check it after the
-- storage delete and restore the object when the claim was taken back.
ALTER TABLE media_release ADD COLUMN deleting_at TEXT;

-- A live site can still use the previous draft's images in its archived pages.
DROP TRIGGER IF EXISTS draft_media_release;
CREATE TRIGGER IF NOT EXISTS draft_media_release AFTER UPDATE OF config_json ON projects
WHEN OLD.config_json <> NEW.config_json
BEGIN
  UPDATE media_release SET unreferenced_at=NULL, deleting_at=NULL WHERE instr(NEW.config_json, object_key)>0;
  INSERT OR IGNORE INTO media_release(object_key)
    SELECT object_key FROM project_media WHERE project_id=NEW.id
    AND instr(OLD.config_json,object_key)>0 AND instr(NEW.config_json,object_key)=0
    AND NOT EXISTS(SELECT 1 FROM project_sites WHERE project_id=NEW.id);
  DELETE FROM project_media WHERE project_id=NEW.id
    AND instr(OLD.config_json,object_key)>0 AND instr(NEW.config_json,object_key)=0
    AND NOT EXISTS(SELECT 1 FROM project_sites WHERE project_id=NEW.id);
END;
