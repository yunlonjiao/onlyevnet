import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';

function checkDraftMediaRelease(db) {
  const key='uploads/project/cover.png';
  db.exec(`
    INSERT INTO users(id,username,password_hash,password_salt,created_at)
      VALUES('owner','Owner','fixture','fixture','2026-01-01');
    INSERT INTO projects(id,user_id,name,config_json,created_at,updated_at)
      VALUES('project','owner','Event','{}','2026-01-01','2026-01-01');
  `);
  db.prepare('INSERT INTO project_media(project_id,object_key,created_at) VALUES(?,?,?)')
    .run('project',key,'2026-01-01');
  const update=db.prepare("UPDATE projects SET config_json=? WHERE id='project'");
  const reference=JSON.stringify({cover:key});
  const linked=()=>db.prepare("SELECT object_key FROM project_media WHERE project_id='project'").get();
  const release=()=>db.prepare('SELECT unreferenced_at FROM media_release WHERE object_key=?').get(key);
  update.run(reference);
  assert.equal(linked().object_key,key);
  assert.equal(release(),undefined);
  update.run('{}');
  assert.equal(linked(),undefined);
  assert.equal(release().unreferenced_at,null);
  db.prepare('UPDATE media_release SET unreferenced_at=? WHERE object_key=?').run('2026-01-02',key);
  update.run(reference);
  assert.equal(release().unreferenced_at,null);
}

function describeDatabase(files) {
  const db = new DatabaseSync(':memory:');
  try {
    for (const file of files) db.exec(readFileSync(file,'utf8'));
    assert.deepEqual(db.prepare('PRAGMA foreign_key_check').all(), []);
    const tables = db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
    const columns = db.prepare('SELECT name,type,"notnull",dflt_value,pk FROM pragma_table_info(?) ORDER BY name');
    const relations = db.prepare('SELECT "table","from","to",on_update,on_delete FROM pragma_foreign_key_list(?) ORDER BY "from"');
    const indexes = db.prepare('SELECT name,sql FROM sqlite_schema WHERE type=\'index\' AND tbl_name=? AND sql IS NOT NULL ORDER BY name');
    checkDraftMediaRelease(db);
    const triggers=db.prepare("SELECT sql FROM sqlite_schema WHERE type='trigger' AND tbl_name=? ORDER BY name");
    return tables.map(({name})=>({
      name,columns:columns.all(name),relations:relations.all(name),
      triggers:triggers.all(name).map(({sql})=>sql.replace(/\s+/g,' ').trim()),
      indexes:indexes.all(name).map(({sql})=>sql.replace(/\s+/g,' ').trim())
    }));
  } finally {
    db.close();
  }
}

test('ordered migrations match fresh schema columns, foreign keys, named indexes and media triggers',()=>{
  const directory = new URL('../migrations/',import.meta.url);
  const files = readdirSync(directory).filter(name=>/^\d+.*\.sql$/.test(name)).sort();
  const migrated = describeDatabase(files.map(name=>new URL(name,directory)));
  assert.deepEqual(migrated,describeDatabase([new URL('../schema.sql',import.meta.url)]));
});
