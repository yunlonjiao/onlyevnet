# Staging / release / rollback plan (2026-12-24)

Status: prepared runbook only; **no Cloudflare staging or production change was
executed**. Cloudflare credentials, account IDs and isolated staging D1/R2 are
not available in this session.

## Environment separation needed before staging

- separate Workers environment (no production route)
- isolated D1 database and R2 bucket (no copied production secrets)
- separate preview hostname and cache namespace
- dedicated smoke accounts and synthetic event data
- secrets supplied by GitHub/Cloudflare secret stores, never committed

## Release candidate checklist

1. Commit, push feature branch, CI run; record commit SHA.
2. Run `quality npm run check` and `cloud npm test`.
3. Record schema migration list/current latest (`cloud/migrations/0012_media_queue.sql`).
4. Build/upload staging Worker + assets with an explicit staging config.
5. Run smoke: `/health`, login, create, save, upload image, publish, visitor load,
   signup/collect read/write, rollback one version.
6. Record staging URL, Worker version, commit, test results, DB migration level.
7. Manual approval before production; no automatic production deploy.

## Rollback distinction

- **Code/Worker rollback**: redeploy previous verified Worker version/commit.
- **D1 rollback**: restore a matching backup/snapshot to a separate database;
  never assume old Worker code restores dropped or changed rows.
- **R2 rollback**: preserve immutable page versions/media; do not delete during
  code rollback. R2 object retention is separate from D1 schema restoration.
- **Cache**: after rollback purge by an explicit operator procedure; a stale
  edge response can outlive a Worker switch for the cache TTL.

## What is verified locally

- publish + history + rollback happy path in cloud API suite (`49A` scenario).
- schema/fresh DB consistency via cloud migration tests.
- code checkpoint tag restore by clean clone.

## What is not verified

- real staging Worker deploy/rollback
- real D1 backup restore and post-restore media reindex
- R2 restore or cache purge behavior in Cloudflare
- production traffic/load/cost measurements

Do not run production commands until the owner explicitly approves a deployment
window and supplies isolated staging/prod configuration.
