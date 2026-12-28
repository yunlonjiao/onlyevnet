import { json, baseDomain } from './http.js';
import { now } from './ids.js';
import { APP_VERSION } from './version.js';

// Keep this equal to the highest numbered file in cloud/db/migrations. The
// frozen 0018 baseline is followed by official additive migrations; future changes add new numbered files.
// advances the marker in the same SQL file, so a partial migration cannot claim
// the new version. migrations-test enforces both invariants.
export const REQUIRED_SCHEMA_VERSION = 20;

export async function schemaState(env) {
  const base = { required: REQUIRED_SCHEMA_VERSION };
  let row;
  try {
    row = await env.DB.prepare('SELECT version FROM app_schema WHERE id=1').first();
  } catch {
    return {...base, status: 'unavailable', current: null};
  }
  if (!row) return {...base, status: 'missing', current: null};
  const current = Number(row.version);
  if (!Number.isInteger(current) || current < 1) return {...base, status: 'invalid', current: null};
  if (current < REQUIRED_SCHEMA_VERSION) return {...base, status: 'behind', current};
  if (current > REQUIRED_SCHEMA_VERSION) return {...base, status: 'newer', current};
  return {...base, status: 'ready', current};
}

// Older Workers may run against an already-forward migration (min-version
// contract), so only a schema behind this Worker (or unreadable) is rejected.
export function schemaCompatible(schema) {
  return schema?.status === 'ready' || schema?.status === 'newer';
}

export async function healthResponse(env, url, {app = false} = {}) {
  const schema = await schemaState(env), ok = schemaCompatible(schema);
  const body = app
    ? {ok, version: APP_VERSION, app: 'onlyevent', baseDomain: baseDomain(env), schema}
    : {ok, time: now(), mode: 'online-saas', version: APP_VERSION, baseDomain: baseDomain(env), host: url?.hostname || '', schema};
  return json(body, ok ? 200 : 503, ok ? {} : {'retry-after': '30'});
}

export function schemaMismatchResponse(schema) {
  return json({
    ok: false, code: 'SCHEMA_MISMATCH',
    error: '服务正在升级，请稍后重试。',
    schema
  }, 503, {'retry-after': '30'});
}

export async function requireCompatibleSchema(env) {
  const schema = await schemaState(env);
  return schemaCompatible(schema) ? null : schemaMismatchResponse(schema);
}
