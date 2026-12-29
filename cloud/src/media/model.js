// Unified media model. media_objects/media_object_references are the only
// persistent ownership and cleanup authority.
import { collectMediaOccurrences } from './keys.js';

export function mediaObjectUpsertStatement(env, { objectKey, kind, projectId = null, contentHash = null, bytes = 0, mime = null, at }) {
  return env.DB.prepare(`INSERT INTO media_objects
    (object_key,kind,storage_state,project_id,content_hash,bytes,mime,created_at,updated_at)
    VALUES(?,?,'present',?,?,?,?,?,?)
    ON CONFLICT(object_key) DO UPDATE SET
      kind=excluded.kind,
      storage_state='present',
      project_id=COALESCE(excluded.project_id,media_objects.project_id),
      content_hash=COALESCE(excluded.content_hash,media_objects.content_hash),
      bytes=CASE WHEN excluded.bytes>0 THEN excluded.bytes ELSE media_objects.bytes END,
      mime=COALESCE(excluded.mime,media_objects.mime),
      updated_at=excluded.updated_at`)
    .bind(objectKey, kind, projectId, contentHash, bytes, mime, at, at);
}

export const SAVED_DRAFT_GUARD = `EXISTS (
  SELECT 1 FROM projects
  WHERE id=? AND updated_at=?
    AND config_json=json_set(?, '$.visitorSiteUrl',
      CASE WHEN json_valid(?) THEN COALESCE(json_extract(?,'$.visitorSiteUrl'),'') ELSE '' END)
)`;

export function savedDraftGuard({projectId, updatedAt, nextConfigJson, previousConfigJson}) {
  return {sql: SAVED_DRAFT_GUARD, params: [projectId, updatedAt, nextConfigJson, previousConfigJson, previousConfigJson]};
}

// Produce ordered descriptors for draft config fields. A single string field
// can contain many /media/ keys and each gets its own occurrence number.
export function draftMediaObjectReferences(config) {
  const out = [];
  const walk = (value, path) => {
    if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) walk(child, path ? path + '.' + key : key);
      return;
    }
    if (typeof value !== 'string') return;
    const matches = collectMediaOccurrences(value);
    for (let occurrence = 0; occurrence < matches.length; occurrence++) {
      out.push({ ownerKind: 'field', ownerPath: path, occurrence, objectKey: matches[occurrence].key });
    }
  };
  walk(config, '');
  return out;
}

export function htmlMediaObjectReferences(html, { ownerKind = 'html', ownerPath = 'html' } = {}) {
  return collectMediaOccurrences(String(html || '')).map((match, occurrence) => ({
    ownerKind, ownerPath, occurrence, objectKey: match.key
  }));
}

// Replace one scope's shadow references in the same guarded D1 batch as the
// owning business change. Only already-registered physical objects are
// referenced; unknown/old keys are skipped so this never invents ownership.
export function planMediaObjectReferencesForScope(env, { projectId, scope, scopeId, references, createdAt, guard }) {
  const desired = references;
  const statements = [
    env.DB.prepare(
      "DELETE FROM media_object_references WHERE project_id=? AND scope=? AND scope_id=? AND " + guard.sql
    ).bind(projectId, scope, scopeId, ...guard.params)
  ];
  if (desired.length) {
    statements.push(env.DB.prepare(`INSERT INTO media_object_references
      (project_id,scope,scope_id,owner_kind,owner_path,occurrence,object_key,created_at)
      SELECT ?, ?, ?, json_extract(d.value,'$.ownerKind'), json_extract(d.value,'$.ownerPath'),
        CAST(json_extract(d.value,'$.occurrence') AS INTEGER), json_extract(d.value,'$.objectKey'), ?
      FROM json_each(?) AS d
      WHERE EXISTS (SELECT 1 FROM media_objects mo WHERE mo.object_key=json_extract(d.value,'$.objectKey'))
        AND ${guard.sql}
      ON CONFLICT(project_id,scope,scope_id,owner_kind,owner_path,occurrence)
      DO UPDATE SET object_key=excluded.object_key,created_at=excluded.created_at`)
      .bind(projectId, scope, scopeId, createdAt, JSON.stringify(desired), ...guard.params));
    statements.push(env.DB.prepare(`UPDATE media_release SET unreferenced_at=NULL,deleting_at=NULL
      WHERE object_key IN (SELECT json_extract(value,'$.objectKey') FROM json_each(?)) AND ${guard.sql}`)
      .bind(JSON.stringify(desired),...guard.params));
  }
  return statements;
}

export function planDraftMediaObjectReferences(env, { projectId, scopeId = 'current', state, createdAt, guard }) {
  return planMediaObjectReferencesForScope(env, {
    projectId, scope:'draft', scopeId, references:draftMediaObjectReferences(state), createdAt, guard
  });
}

// Stages are replaced as a whole for a site. Each stage's immutable R2 key is
// its scope id; all stage refs for the project are replaced under one guard.
export function planStageMediaObjectReferences(env, { projectId, siteId, stages, createdAt, guard }) {
  const statements = [
    env.DB.prepare(`DELETE FROM media_object_references
      WHERE project_id=? AND scope='stage'
        AND scope_id NOT IN (
          SELECT vs.object_key FROM site_version_stages vs
          JOIN site_versions v ON v.id=vs.version_id WHERE v.site_id=?
        ) AND ` + guard.sql)
      .bind(projectId, siteId, ...guard.params)
  ];
  for (const stage of stages || []) {
    if (!stage?.html || !stage.object_key) continue;
    statements.push(...planMediaObjectReferencesForScope(env, {
      projectId, scope:'stage', scopeId:stage.object_key,
      references:htmlMediaObjectReferences(stage.html), createdAt, guard
    }));
  }
  return statements;
}

export function planCollectMediaObjectReferences(env, { projectId, entryId, data, createdAt, guard }) {
  return planMediaObjectReferencesForScope(env, {
    projectId, scope:'collect', scopeId:entryId, references:draftMediaObjectReferences(data), createdAt, guard
  });
}

// Sign-up uploads use the same public-submission reference scope as circle
// collection (the schema has one public-form scope); their object keys live
// under uploads/signup/ and their owner is the signup entry.
export function planSignupMediaObjectReferences(env, { projectId, entryId, data, createdAt, guard }) {
  return planMediaObjectReferencesForScope(env, {
    projectId, scope:'collect', scopeId:entryId, references:draftMediaObjectReferences(data), createdAt, guard
  });
}
