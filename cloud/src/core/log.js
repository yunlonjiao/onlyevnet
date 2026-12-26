// Structured log boundary. Only whitelisted, small scalar fields are emitted;
// request bodies, headers, credentials, form answers and project JSON never are.
const FIELDS = ['requestId', 'code', 'status', 'durationMs', 'path', 'method', 'stage', 'errorName'];
export function normalizeLogPath(path) {
  return String(path || '').split('?')[0]
    .replace(/^\/api\/projects\/[^/]+/, '/api/projects/:id')
    .replace(/^(\/api\/projects\/:id\/signups)\/[^/]+/, '$1/:formId')
    .replace(/^(\/api\/projects\/:id\/signups\/:formId\/entries)\/[^/]+/, '$1/:entryId')
    .replace(/^(\/api\/projects\/:id\/(?:questions|members|collect\/entries))\/[^/]+/, '$1/:itemId')
    .replace(/^\/api\/sites\/[^/]+/, '/api/sites/:id')
    .replace(/^(\/api\/sites\/:id\/rollback)\/[^/]+/, '$1/:versionId')
    .replace(/^\/api\/(signup|collect)\/[a-f0-9]+/, '/api/$1/:id')
    .replace(/^\/api\/ask\/[A-Za-z0-9_-]+/, '/api/ask/:slug');
}
export function structuredLog(level, module, operation, fields = {}, sink = console) {
  const record = { level, module, operation };
  for (const key of FIELDS) {
    const value = fields[key];
    if (value === undefined || value === null) continue;
    if (typeof value === 'string') record[key] = value.replace(/[\r\n\t]/g, ' ').slice(0, key === 'requestId' ? 80 : 200);
    else if (typeof value === 'number' || typeof value === 'boolean') record[key] = value;
  }
  const line = JSON.stringify(record), method = level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'log';
  sink[method](line);
  return record;
}
