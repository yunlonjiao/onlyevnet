import { mediaKeysFromValue } from '../media/keys.js';

const retained = 'EXISTS (SELECT 1 FROM retained_pages WHERE site_id=? AND page_key=?)';

export function pageMediaStatements(env,siteId,pageKey,html) {
  const keys = [...mediaKeysFromValue(html)];
  const statements = [];
  if (keys.length) statements.push(env.DB.prepare(`INSERT OR IGNORE INTO page_media(site_id,page_key,object_key)
    SELECT ?,?,value FROM json_each(?) WHERE ${retained}`)
    .bind(siteId,pageKey,JSON.stringify(keys),siteId,pageKey));
  statements.push(env.DB.prepare(`INSERT OR IGNORE INTO indexed_pages(site_id,page_key)
    SELECT ?,? WHERE ${retained}`).bind(siteId,pageKey,siteId,pageKey));
  return statements;
}

const pending = `SELECT DISTINCT p.site_id,p.page_key FROM retained_pages p
  LEFT JOIN missing_pages m ON m.page_key=p.page_key
  WHERE NOT EXISTS (SELECT 1 FROM indexed_pages i WHERE i.page_key=p.page_key)`;

// Read sequentially so only one large HTML document is decoded at a time.
export async function backfillPageMedia(env,limit=20) {
  const {results} = await env.DB.prepare(pending+' ORDER BY COALESCE(m.attempts,0),p.page_key LIMIT ?').bind(limit).all();
  for (const {site_id,page_key} of results) {
    const page = await env.SITES.get(page_key);
    if (!page) {
      await env.DB.prepare(`INSERT INTO missing_pages(page_key,site_id)
        SELECT ?,? WHERE ${retained} AND NOT EXISTS(
          SELECT 1 FROM indexed_pages WHERE page_key=?)
        ON CONFLICT(page_key) DO UPDATE SET attempts=attempts+1`)
        .bind(page_key,site_id,site_id,page_key,page_key).run();
      console.warn('[media] missing retained page',page_key);
      continue;
    }
    await env.DB.batch(pageMediaStatements(env,site_id,page_key,await page.text()));
  }
  return !await env.DB.prepare(pending+' LIMIT 1').first();
}
