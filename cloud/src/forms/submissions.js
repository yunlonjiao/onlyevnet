import {id, now} from '../core/ids.js';

// Capacity follows the original rules: count all rows for the parent, regardless of status.
export function insertSignupForm(db, projectId, kind, config, limit) {
  const token = crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  return db.prepare(
    'INSERT INTO signup_forms(id,project_id,kind,config_json,token,open,created_at) ' +
    'SELECT ?,?,?,?,?,1,? WHERE (SELECT COUNT(*) FROM signup_forms WHERE project_id=?) < ? RETURNING id'
  ).bind(id('sf'), projectId, kind, JSON.stringify(config), token, now(), projectId, limit).first();
}

export function signupInsertStatement(db, entryId, formId, data, limit, revision=0, requestKey='') {
  const full = "(SELECT COUNT(*) FROM signup_entries WHERE form_id=f.id AND status='approved') >= json_extract(f.config_json,'$.admissionLimit')";
  return db.prepare(
    'INSERT INTO signup_entries(id,form_id,data_json,status,created_at) ' +
    "SELECT ?,f.id,json_set(?,'$.waitlisted',COALESCE((" + full + "),0)),?,? FROM signup_forms f WHERE f.id=? AND f.open=1 AND f.revision=? " +
    'AND (SELECT COUNT(*) FROM signup_entries WHERE form_id=f.id) < ? ' +
    "AND (?='' OR NOT EXISTS (SELECT 1 FROM signup_entries e WHERE e.form_id=f.id AND json_extract(e.data_json,'$.requestId')=?)) " +
    "AND (json_extract(f.config_json,'$.allowWaitlist')=1 OR NOT COALESCE((" + full + "),0)) " +
    "RETURNING id,json_extract(data_json,'$.waitlisted') AS waitlisted"
  ).bind(entryId, JSON.stringify(data), 'pending', now(), formId, revision, limit,requestKey,requestKey);
}

export function collectionInsertStatement(db, entryId, projectId, data, limit, requestKey='') {
  return db.prepare(
    'INSERT INTO collect_entries(id,project_id,data_json,status,created_at) ' +
    "SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM collect_entries WHERE project_id=?) < ? AND (?='' OR NOT EXISTS (SELECT 1 FROM collect_entries e WHERE e.project_id=? AND json_extract(e.data_json,'$.requestId')=?)) RETURNING id"
  ).bind(entryId, projectId, JSON.stringify(data), 'pending', now(), projectId, limit,requestKey,projectId,requestKey);
}
export function insertCollection(db, projectId, data, limit, requestKey='') {
  return collectionInsertStatement(db,id('ce'),projectId,data,limit,requestKey).first();
}

export function insertQuestion(db, projectId, text, limit) {
  return db.prepare(
    'INSERT INTO questions(id,project_id,text,created_at) ' +
    'SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM questions WHERE project_id=?) < ? RETURNING id'
  ).bind(id('q'), projectId, text, now(), projectId, limit).first();
}
