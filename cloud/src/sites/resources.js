export async function releasePages(env, keys) {
  if (!keys.length) return;
  const {results} = await env.DB.prepare(`
    SELECT value AS object_key FROM json_each(?)
    EXCEPT SELECT object_key FROM sites
    EXCEPT SELECT object_key FROM site_versions
    EXCEPT SELECT object_key FROM site_stages
    EXCEPT SELECT object_key FROM site_version_stages
  `).bind(JSON.stringify(keys)).all();
  if (results.length) {
    const released = JSON.stringify(results.map(row => row.object_key));
    await env.DB.prepare("DELETE FROM missing_pages WHERE page_key IN (SELECT value FROM json_each(?))").bind(released).run();
    await env.DB.prepare("DELETE FROM page_media WHERE page_key IN (SELECT value FROM json_each(?))").bind(released).run();
    await env.DB.prepare("DELETE FROM indexed_pages WHERE page_key IN (SELECT value FROM json_each(?))").bind(released).run();
  }
  for (const {object_key} of results) await env.SITES.delete(object_key);
}

// Capture all page keys in the same D1 transaction that removes their references.
export function removeSiteStatements(env, siteId, userId) {
  return [
    env.DB.prepare(`WITH target AS (SELECT id,object_key FROM sites WHERE id=? AND user_id=?)
      SELECT object_key FROM target
      UNION SELECT object_key FROM site_versions WHERE site_id IN (SELECT id FROM target)
      UNION SELECT object_key FROM site_stages WHERE site_id IN (SELECT id FROM target)
      UNION SELECT vs.object_key FROM site_version_stages vs
        JOIN site_versions v ON v.id=vs.version_id WHERE v.site_id IN (SELECT id FROM target)`)
      .bind(siteId,userId),
    env.DB.prepare('DELETE FROM sites WHERE id=? AND user_id=?').bind(siteId,userId)
  ];
}
