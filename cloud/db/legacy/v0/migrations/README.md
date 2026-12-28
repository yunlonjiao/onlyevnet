# OnlyEvent v0 旧迁移归档（只读取证）

> **自正式 V1 基线起，此目录只保留旧库历史与取证，不再是新库入口，也不要将其用于新库或修改已应用文件。**
> 新库只使用 `cloud/db/migrations/0018_v1_baseline.sql` 与后续增量；v1 工具读取新目录，旧 production/staging 配置继续指向本归档以服务旧库。
> 下文为旧 v0 操作记录；其中“新库从编号迁移初始化”的流程已被 V1 baseline 取代。

`0001_init.sql` captures the initial database. The current schema is in ../schema.sql.
The local npm test command compares the ordered migrations with a fresh schema in memory.
0005_site_version_stages.sql adds publication revisions and the stage history for future releases.

Do not keep changing `0001_init.sql` after it has been applied to a shared database.
Add a new numbered migration instead:

```text
0002_add_example_column.sql
0003_add_example_index.sql
```

Local bootstrap commands only (never use ad-hoc remote `apply`; use the release
gate and inspect first):

```bash
npx wrangler d1 migrations create DB add_example
npx wrangler d1 migrations apply DB --local
```

Deployment order (DB-03):

1. Run tests/architecture checks and take a backup/rollback point.
2. Apply pending numbered migrations to the target database (`--remote` for
   staging/production) and verify the `app_schema.version` marker equals
   `REQUIRED_SCHEMA_VERSION` in `src/core/schema.js` (highest migration number).
3. Only after that succeeds, deploy the Worker.
4. Verify `/health` reports `schema.status` `ready` (or `newer` during a
   compatible rollback), then smoke-test login, project create, publish and a
   visitor page.

Use `npm run deploy` (production) or `npm run deploy:staging`; both go through
`scripts/release.mjs`, which first runs a **read-only inventory** of the target,
applies migrations, and verifies the schema before uploading. Never run
`wrangler deploy` directly. Every new migration must raise the number and upsert
`app_schema.version` in the same SQL file.

The inventory is read-only (`SELECT` only; `migrations list` is not used because
it creates Wrangler's history table). It compares actual tables/columns with a
local replay of the recorded prefix and checks `app_schema`:

- `fresh`: truly empty schema (or an empty `d1_migrations`) → all files pending.
- `managed`: recorded history is a known contiguous prefix, actual schema and
  `app_schema` match that prefix → pending files may be applied.
- `unmanaged-legacy`: business tables exist without trustworthy history. The
  check reports an exact historical match as a hint only and **stops**; it never
  stamps `d1_migrations`, writes schema, applies migrations or deploys.
- `unknown-history` / `schema-drift` / `marker-mismatch`: stop and investigate.

Read-only inspection before any migration (does not write D1; requires operator
Cloudflare credentials):

```powershell
npm run db:inspect:staging
npm run db:inspect:prod
```

### Existing database without migration history

Never run `migrations apply` blindly against a database initialized from the old
`schema.sql`: replaying `0004` fails with `duplicate column name: email`, and
Cloudflare does not wrap the whole sequence in one rollback transaction.

1. Back up/export first and save its hash.
2. Run the read-only inspect. Record tables/columns, history rows and candidate
   baseline. Do not accept the hint as proof by itself.
3. Preferred: create a new D1, let Wrangler apply all numbered migrations, import
   the verified business data, validate counts/foreign keys, then switch the
   binding under a maintenance window.
4. If retaining the existing D1, an authorized operator must verify the real
   schema against a replay of the candidate prefix (including indexes/triggers)
   and follow a separate change ticket for baseline adoption. This repository
   deliberately provides no automatic stamp/repair command. After adoption the
   normal inspect/apply/verify/deploy gate must pass.

Until history is reconciled the Worker health check returns 503
`SCHEMA_MISMATCH` rather than serving with an unknown schema.

### Interrupted migration recovery

Re-run the read-only inspect first; do not edit already-applied migration files.

- Before 0016 completes: old Worker remains compatible; retry the gate.
- After 0016 but before new Worker: old Worker continues with conservative
  retention (see below); resume with the new Worker or restore the previous
  Worker and return to normal release later.
- 0016 file: `DROP TRIGGER IF EXISTS`, safe to retry if history did not record it.
- 0017 file: two additive `ALTER TABLE`s. If a crash left only one column, the
  inspect reports `schema-drift`; do not rerun the file. Restore from backup or
  have an operator add the missing column in a reviewed forward repair, then
  reconcile Wrangler history under an approved procedure.
- 0018 file: creates `app_schema` and upserts version 18. If it is pending or
  partially applied, inspect blocks mismatch; operator repairs forward and reruns
  the gate. The final `verify-schema` step must show required 18 before deploy.

Migration 0016 (`DROP TRIGGER draft_media_release`) is intentionally safe to
apply before the Worker update: an old Worker rolling during that short window
only keeps some draft `project_media` registrations (protected media, delayed
release), never deletes early. Projects already bound to a site retained those
registrations under the old trigger as well.

To compensate precisely, capture a read-only snapshot **before applying 0016**:

```powershell
node ./scripts/media-reconciliation.mjs capture staging --out ./media-before.json
```

After the new Worker is active, plan from the snapshot and a fresh read-only
inventory. Only keys that were registered+referenced in the snapshot, belong to a
project with no site then or now, and are still registered but absent from the
current config become candidates. Uploads that were never saved are never
candidates; re-added keys and site-bound/deleted projects are skipped.

```powershell
node ./scripts/media-reconciliation.mjs plan staging --snapshot ./media-before.json --out ./media-plan.json
# Review every candidate and its count, then explicitly apply:
node ./scripts/media-reconciliation.mjs apply staging --snapshot ./media-before.json --confirm <候选数量> --apply
```

The apply SQL is guarded by the exact current project config and absence of a
site. It only moves registrations into the existing delayed `media_release`
queue; it never deletes R2 objects and never schedules immediate physical
deletion. The normal cron applies the existing 7-day grace. If no pre-0016
snapshot exists, do not guess from timestamps—leave rows conservatively or use a
separately reviewed migration plan.

ASSET_REGISTRY stays off by default. Draft/published/archived `asset_references`
are now written in the same guarded D1 batch as their content; enabling the
registry still requires isolated staging validation first.

`schema.sql` remains for local bootstrap; new changes belong in numbered migrations.
