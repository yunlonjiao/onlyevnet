# D1 migrations

`0001_init.sql` captures the initial database. The current schema is in ../schema.sql.
The local npm test command compares the ordered migrations with a fresh schema in memory.
0005_site_version_stages.sql adds publication revisions and the stage history for future releases.

Do not keep changing `0001_init.sql` after it has been applied to a shared database.
Add a new numbered migration instead:

```text
0002_add_example_column.sql
0003_add_example_index.sql
```

Commands (Wrangler 4 syntax may differ in this environment; verify before remote use):

```bash
npx wrangler d1 migrations create DB add_example
npx wrangler d1 migrations apply DB --local
npx wrangler d1 migrations apply DB --remote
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
`scripts/release.mjs`, which applies migrations and verifies the schema before
uploading. Never run `wrangler deploy` directly. Every new migration must raise
the number and upsert `app_schema.version` in the same SQL file.

An existing database initialized from the old `schema.sql` may not have
Wrangler's `d1_migrations` history. Do not blindly run `migrations apply` or
stamp history: first back up, inspect the real schema/history read-only, adopt
the verified baseline, then apply the pending numbered files. Until then the
Worker health check returns 503 `SCHEMA_MISMATCH` rather than serving with an
unknown schema.

Migration 0016 (`DROP TRIGGER draft_media_release`) is intentionally safe to
apply before the Worker update: an old Worker rolling during that short window
only keeps some draft `project_media` registrations (protected media, delayed
release), never deletes early. After rollout, unbound projects with such
rollout-window registrations should be reconciled using the Worker helper
`releaseDraftUnreferencedMedia`; owner/project/user deletion paths still clean
up their registrations.

`schema.sql` remains for local bootstrap; new changes belong in numbered migrations.
