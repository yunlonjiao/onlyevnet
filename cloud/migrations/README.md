# D1 migrations

`0001_init.sql` is the historical baseline; apply the entire numbered sequence to a new database.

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

Release order: first prove the numbered migrations against an empty database and
an isolated copy of the current schema and migration ledger. Rehearse the exact
candidate in staging. Production needs a fresh backup and rollback point before
any action. If code depends on new columns, apply and verify compatible additive
schema changes before deploying that code. Remove obsolete schema only in a later
release after the rollback window.

`schema.sql` is the complete schema fixture for offline tests. Do not apply it
and then replay numbered migrations against the same database: migration 0004
adds the email columns already present in the fixture. If the production ledger
and physical schema disagree, stop and inspect rather than replaying migrations.
