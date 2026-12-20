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
