import { json } from '../core/http.js';
import { now } from '../core/ids.js';
import { requireUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { projectFor } from '../projects/access.js';
import { createOrReuseAsset, findAssetByContent, imageDigest } from './assets.js';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const EXT_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);
const MEDIA_KEY_PATTERN = /^(?:uploads|variants)\/[a-zA-Z0-9_\/-]+\.[a-zA-Z0-9]+$/;

export function extFromType(type, name = '') {
  if (EXT_BY_TYPE[type]) return EXT_BY_TYPE[type];
  const match = String(name).toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  return match ? match[1] : '';
}

async function readImageUpload(req) {
  const form = await req.formData();
  const file = [...form.values()].find(value => value instanceof File);
  if (!file) return { response: json({ ok: false, error: '没有收到图片文件' }, 400) };
  if (file.size > MAX_IMAGE_BYTES) return { response: json({ ok: false, error: '图片不能超过 12MB' }, 413) };
  const ext = extFromType(file.type, file.name);
  if (!ALLOWED_EXTENSIONS.has(ext)) return { response: json({ ok: false, error: '仅支持 JPG、PNG、WebP、GIF 图片' }, 415) };
  return { file, ext };
}

async function putOriginalImage(env, { ownerId, projectId, file, bytes, ext }) {
  const key = `uploads/${ownerId}/${crypto.randomUUID()}.${ext}`;
  await env.SITES.put(key, bytes, {
    httpMetadata: { contentType: file.type || 'application/octet-stream' },
    customMetadata: { owner: ownerId, project: projectId }
  });
  return key;
}

async function rememberProjectMedia(env, projectId, key) {
  await env.DB.prepare('INSERT OR IGNORE INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)')
    .bind(projectId, key, now())
    .run();
}

async function registerUploadedAsset(env, { projectId, key, hash, bytes, file }) {
  return createOrReuseAsset(env, {
    id: 'asset-' + crypto.randomUUID(),
    projectId,
    contentHash: hash,
    originalKey: key,
    bytes: bytes.byteLength,
    mimeType: file.type || 'application/octet-stream',
    createdAt: now()
  });
}

export async function uploadImage(req, env) {
  const user = await requireUser(req, env);
  await rateLimit(env, 'upload:' + user.id, 300, 3600);
  const project = await projectFor(req, env, user);
  if (!project) return json({ ok: false, error: '请先创建活动项目' }, 400);

  const parsed = await readImageUpload(req);
  if (parsed.response) return parsed.response;
  const { file, ext } = parsed;
  const bytes = await file.arrayBuffer();
  const hash = env.ASSET_REGISTRY === '1' ? await imageDigest(new Uint8Array(bytes)) : null;

  if (hash) {
    const existing = await findAssetByContent(env, project.id, hash);
    if (existing) return json({ ok: true, url: `/media/${existing.originalKey}`, assetId: existing.id, deduped: true }, 201);
  }

  const key = await putOriginalImage(env, { ownerId: user.id, projectId: project.id, file, bytes, ext });
  await rememberProjectMedia(env, project.id, key);

  if (hash) {
    const asset = await registerUploadedAsset(env, { projectId: project.id, key, hash, bytes, file });
    return json({ ok: true, url: `/media/${key}`, assetId: asset.id }, 201);
  }
  return json({ ok: true, url: `/media/${key}` }, 201);
}

export async function serveMedia(req, env, key) {
  if (!MEDIA_KEY_PATTERN.test(key)) return new Response('Not found', { status: 404 });
  const object = await env.SITES.get(key);
  if (!object) return new Response('Not found', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('cache-control', 'public,max-age=31536000,immutable');
  headers.set('x-content-type-options', 'nosniff');
  return new Response(object.body, { headers });
}
