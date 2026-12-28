import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { REQUIRED_SCHEMA_VERSION } from '../src/core/schema.js';

function checkDraftMediaRelease(db) {
  const trigger=db.prepare("SELECT sql FROM sqlite_schema WHERE type='trigger' AND name='draft_media_release'").get();
  assert.equal(trigger,undefined,'draft reference bookkeeping belongs to the optimistically guarded Worker batch');
  const scans=db.prepare("SELECT name,sql FROM sqlite_schema WHERE type='trigger' AND upper(sql) LIKE '%INSTR(%'").all();
  assert.deepEqual(scans,[],'no trigger may rescan JSON with instr on the draft save path');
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
    assert.equal(db.prepare('SELECT version FROM app_schema WHERE id=1').get()?.version,REQUIRED_SCHEMA_VERSION,'migration and Worker must advertise the same schema version');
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

test('official V1 baseline plus increments match fresh schema columns, foreign keys, named indexes and media triggers',()=>{
  const directory = new URL('../db/migrations/',import.meta.url);
  const files = readdirSync(directory).filter(name=>/^\d+.*\.sql$/.test(name)).sort();
  const numbers=files.map(name=>Number(/^(\d+)/.exec(name)?.[1]));
  assert.ok(numbers.every(number=>Number.isInteger(number)&&number>0));
  assert.deepEqual(numbers,[...new Set(numbers)].sort((a,b)=>a-b),'migration numbers must be unique and increasing');
  assert.equal(Math.max(...numbers),REQUIRED_SCHEMA_VERSION,'REQUIRED_SCHEMA_VERSION must equal the highest migration number');
  const migrated = describeDatabase(files.map(name=>new URL(name,directory)));
  assert.deepEqual(migrated,describeDatabase([new URL('../schema.sql',import.meta.url)]));
});
