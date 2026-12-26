// Structured log boundary. Only whitelisted, small scalar fields are emitted;
// request bodies, headers, credentials, form answers and project JSON never are.
const FIELDS = ['requestId', 'code', 'status', 'durationMs', 'path', 'method', 'stage', 'errorName'];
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
