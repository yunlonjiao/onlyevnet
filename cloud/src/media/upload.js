import { json } from '../core/http.js';
import { now } from '../core/ids.js';
import { requireUser, authUser } from '../auth/session.js';
import { rateLimit } from '../auth/rate-limit.js';
import { projectFor, projectWithAccess } from '../projects/access.js';
import { createOrReuseAsset, findAssetByContent, imageDigest } from './assets.js';
import { isMediaKey } from './keys.js';
import { mediaObjectUpsertStatement } from './model.js';

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;
const EXT_BY_TYPE = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif'
};
const ALLOWED_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif']);

export function extFromType(type, name = '') {
  if (EXT_BY_TYPE[type]) return EXT_BY_TYPE[type];
  const match = String(name).toLowerCase().match(/\.([a-z0-9]{2,5})$/);
  return match ? match[1] : '';
}

// Trust the bytes, not the browser-supplied name or MIME. Only raster image formats are accepted.
export function sniffImageType(input) {
  const b=input instanceof Uint8Array?input:new Uint8Array(input);
  const ascii=(start,end)=>String.fromCharCode(...b.subarray(start,end));
  if(b.length>=8&&b[0]===0x89&&b[1]===0x50&&b[2]===0x4E&&b[3]===0x47&&b[4]===0x0D&&b[5]===0x0A&&b[6]===0x1A&&b[7]===0x0A)return {mime:'image/png',ext:'png'};
  if(b.length>=3&&b[0]===0xFF&&b[1]===0xD8&&b[2]===0xFF)return {mime:'image/jpeg',ext:'jpg'};
  if(b.length>=6&&(ascii(0,6)==='GIF87a'||ascii(0,6)==='GIF89a'))return {mime:'image/gif',ext:'gif'};
  if(b.length>=12&&ascii(0,4)==='RIFF'&&ascii(8,12)==='WEBP')return {mime:'image/webp',ext:'webp'};
  return null;
}

async function readImageUpload(req) {
  const form = await req.formData();
  const file = [...form.values()].find(value => value instanceof File);
  if (!file) return { response: json({ ok: false, error: '没有收到图片文件' }, 400) };
  if (file.size > MAX_IMAGE_BYTES) return { response: json({ ok: false, error: '图片不能超过 12MB' }, 413) };
  return { file };
}

async function putOriginalImage(env, { ownerId, projectId, mime, bytes, ext }) {
  const key = `uploads/${ownerId}/${crypto.randomUUID()}.${ext}`;
  await env.SITES.put(key, bytes, {
    httpMetadata: { contentType: mime },
    customMetadata: { owner: ownerId, project: projectId }
  });
  return key;
}

async function rememberProjectMedia(env, projectId, key, { kind='original', contentHash=null, bytes=0, mime=null }={}) {
  const at=now();
  await env.DB.batch([
    env.DB.prepare('INSERT OR IGNORE INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)')
      .bind(projectId, key, at),
    mediaObjectUpsertStatement(env,{objectKey:key,kind,contentHash,bytes,mime,at})
  ]);
}

async function registerUploadedAsset(env, { projectId, key, hash, bytes, mime }) {
  return createOrReuseAsset(env, {
    id: 'asset-' + crypto.randomUUID(),
    projectId,
    contentHash: hash,
    originalKey: key,
    bytes: bytes.byteLength,
    mimeType: mime,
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
  const { file } = parsed;
  const bytes = await file.arrayBuffer();
  const image=sniffImageType(bytes);
  if(!image)return json({ok:false,error:'文件内容不是受支持的 JPG、PNG、WebP 或 GIF 图片'},415);
  const {ext,mime}=image;
  const hash = env.ASSET_REGISTRY === '1' ? await imageDigest(new Uint8Array(bytes)) : null;

  if (hash) {
    const existing = await findAssetByContent(env, project.id, hash);
    if (existing) {
      await mediaObjectUpsertStatement(env,{objectKey:existing.originalKey,kind:'original',contentHash:existing.contentHash||hash,bytes:existing.bytes||0,mime:existing.mimeType||mime,at:now()}).run();
      return json({ ok: true, url: `/media/${existing.originalKey}`, assetId: existing.id, deduped: true }, 201);
    }
  }

  const key = await putOriginalImage(env, { ownerId: user.id, projectId: project.id, mime, bytes, ext });
  await rememberProjectMedia(env, project.id, key, { kind:'original', contentHash:hash, bytes:bytes.byteLength, mime });

  if (hash) {
    const asset = await registerUploadedAsset(env, { projectId: project.id, key, hash, bytes, mime });
    return json({ ok: true, url: `/media/${key}`, assetId: asset.id }, 201);
  }
  return json({ ok: true, url: `/media/${key}` }, 201);
}

export async function serveMedia(req, env, key) {
  if (!isMediaKey(key)) return new Response('Not found', { status: 404 });
  let privateAccess = false;
  if (env.MEDIA_DRAFT_ACCESS === '1') {
    const published = await env.DB.prepare("SELECT 1 AS ok FROM page_media pm JOIN sites s ON s.id=pm.site_id WHERE pm.object_key=? AND s.status='active' LIMIT 1").bind(key).first();
    if (!published) {
      const user = await authUser(req, env);
      if (!user) return new Response('Not found', { status: 404 });
      let projectId = '';
      for (const query of ['SELECT project_id FROM project_media WHERE object_key=? LIMIT 1', 'SELECT project_id FROM assets WHERE original_key=? LIMIT 1', 'SELECT a.project_id FROM asset_variants v JOIN assets a ON a.id=v.asset_id WHERE v.object_key=? LIMIT 1']) {
        const row = await env.DB.prepare(query).bind(key).first();
        if (row?.project_id) { projectId = row.project_id; break; }
      }
      if (!projectId || !await projectWithAccess(env, user, projectId)) return new Response('Not found', { status: 404 });
      privateAccess = true;
    }
  }
  const object = await env.SITES.get(key);
  if (!object) return new Response('Not found', { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set('cache-control', privateAccess ? 'private,no-store' : 'public,max-age=31536000,immutable');
  headers.set('x-content-type-options', 'nosniff');
  headers.set('content-security-policy', "default-src 'none'; sandbox");
  return new Response(object.body, { headers });
}
