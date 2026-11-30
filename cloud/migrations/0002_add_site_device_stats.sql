-- Anonymous device class per visit (mobile/tablet/desktop, from User-Agent only).
CREATE TABLE IF NOT EXISTS site_device_stats (
  site_id TEXT NOT NULL,
  device TEXT NOT NULL,
  day TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(site_id,device,day),
  FOREIGN KEY(site_id) REFERENCES sites(id) ON DELETE CASCADE
);
