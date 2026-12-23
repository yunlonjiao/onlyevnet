# Recovery baseline checkpoint · 2026-12-24

Status: **local/preview acceptance checkpoint, not a production release**.

## Code baseline

- Verified implementation commit: `424dce720482a988be9390e8a998834e8b86ce31`
- Branch: `feature/onlyevent-cn-hosting`
- Remote backups: `origin/feature/onlyevent-cn-hosting` and
  `origin/preview/guide-sakura-access` both verified at that SHA before this
  checkpoint/documentation follow-up.
- Git tag: `checkpoint-2026-12-24-r47a` on the follow-up docs/workflow commit;
  tag includes the same verified code plus delivery baseline docs.

## Included validation

- quality: unit 230, browser 455 (115/116/113/111), CSS baseline 16/15, patch audit
  0/0/0, duplication 825 functions 0 cross-file.
- cloud: 75 tests, budgets/config/check OK.
- architecture: app.js 264 lines / 61 imports, ceilings tightened; inspector group
  migrated with editor-build and targeted browser checks.
- No production DB modification; no production deployment performed.

## Database baseline

Latest migration file: `cloud/migrations/0012_media_queue.sql`.
Schema reference: `cloud/schema.sql`; migrations README: `cloud/migrations/README.md`.
No migration was applied by this checkpoint. Production D1 must not be touched
without explicit deployment approval and a separate backup/rollback plan.

## Recovery procedure (documented, not yet exercised against production)

1. Clone/fetch the repo and check out tag `checkpoint-2026-12-24-r47a`
   (or the verified SHA above).
2. Install dependencies in `quality` / `cloud` as needed.
3. Run `cd quality && npm run check` and `npm test --prefix cloud`.
4. DB recovery is separate from code rollback: restore from a verified D1 backup
   matching the deployment's migration level before switching Worker version.
5. R2 media has its own lifecycle/indexes; do not delete media or migration
   history during code rollback. Follow `cloud/migrations/README.md`.
6. Production deploy/rollback requires explicit decision; nothing here deploys.

## Known recovery boundaries

- Real Cloudflare staging backup restore and Worker rollback have not been drilled.
- Local SQLite + in-memory R2 tests are not proof of production concurrency.
- Cross-browser/Firefox/WebKit and real devices remain unverified.
