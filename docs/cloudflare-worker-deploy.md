# convention-publisher Worker — deployment runbook

Prepared 2026-10-28 against the live account. **Deployed 2026-10-28 (see the log at the end).**
Run every command from `cloud/`. Do not redeploy or change D1 without the owner's go-ahead.

## What is live today (verified through the Cloudflare API)
| Item | Live state |
|---|---|
| Account | `e69e76da006944147a644df57dc25f57` (yjiao019@ucr.edu), wrangler OAuth login works |
| Worker | `convention-publisher`, last deployed 2026-09-30 03:17 UTC, code = v7.25.0 |
| Custom domain | `onlyevent.cn` → `convention-publisher` (production), set in the dashboard, **not** in `wrangler.jsonc` |
| Route | `*.onlyevent.cn/*` → `convention-publisher` (serves visitor sites) |
| Zone | `onlyevent.cn` active, nameservers `achiel` / `nola.ns.cloudflare.com` |
| Bindings | `DB` (D1 `convention-publisher-db`), `SITES` (R2 `convention-publisher-sites`), `ASSETS`, vars `BASE_DOMAIN` `SESSION_DAYS` `INACTIVE_DAYS` |
| Cron | `17 3 * * *` |
| D1 data | 1 user, 26 projects (v7-era tests such as "COMIC DAY"), 8 media rows, 0 sites, 1 session |

`wrangler.jsonc` matches these bindings, vars and cron exactly, so `wrangler deploy`
neither drops nor renames anything. It does not manage routes or custom domains and
leaves the existing ones alone. The only new binding is the var `ALLOWED_ORIGINS`.

## Backup (done 2026-10-28)
`C:\Users\32224\Documents\OnlyEvent-backups\2026-10-28\d1-convention-publisher-db.sql`
(sha256 starts `330c971ae0f8e3d2`). Restores into an empty SQLite with the same row counts.
It holds password hashes and a session row: keep it out of the repo and off shared drives.
Take a fresh one right before deploying:

```powershell
npx wrangler d1 export convention-publisher-db --remote --output="$HOME\Documents\OnlyEvent-backups\<date>\d1.sql"
```

R2 objects are not exported by that command. The 8 `project_media` rows point at R2 keys
under `uploads/`; deployment never deletes R2 data.

## Verified before asking
- `npx wrangler deploy --dry-run`: builds, bindings as listed above.
- Real workerd runtime with a local D1/R2 (config copy without `remote: true`, so production
  was never touched): schema applies, then register (Chinese name), project create, config
  save, template in list, R2 upload and readback, publish, visitor on `<slug>` host, update,
  takedown (404), unauthenticated publish returns 401 with CORS (was error 1101), preflight,
  unknown origin gets no CORS header, login/registration/recovery rate limits return 429,
  `/admin/` assets served.
- CI on `preview/guide-sakura-access` @ `528b6f6`: green.

## Deploy steps (in this order)
1. **Fresh backup first** (command above). Do not run `schema.sql` against an existing database
   as a migration.
2. **Choose the database lineage explicitly:** existing v0 production/staging configs still
   point only at `db/legacy/v0/migrations`; `cd cloud; npm run deploy` / `npm run deploy:staging`
   retain the v0 release gate for those old D1 IDs. They do not initialize or convert to V1.
   Because current Worker requires official schema 19 while frozen v0 history ends at 18, the
   repository v0 deploy path cannot deploy the new Worker to those old IDs (post-apply check
   blocks); already-running old deployments are untouched. Deploy current code only to the
   new V1 database after explicit migration/approval.
   For a clean official V1 baseline, follow `cloud/db/README.md`: create a *new* isolated D1/R2
   with explicit approval, copy `wrangler.v1.example.jsonc` to a candidate config and fill its
   new `database_id`; `npm run db:v1:inspect` is read-only, `db:v1:bootstrap` only initializes
   a confirmed fresh database without deploying, and `db:v1:release` accepts only
   `managed-v1`, verifies the full schema again after apply, then deploys that candidate.
   Never run plain `wrangler deploy`, point the old IDs at the V1 directory, or accept a Worker
   before its migration and post-apply verification succeeded.
3. **First-time legacy database:** the release gate first runs a read-only inventory and
   blocks `unmanaged-legacy` / `unknown-history` / `schema-drift` / `marker-mismatch`
   databases before any apply/deploy. For an old `schema.sql` database with no
   `d1_migrations` history, run `cd cloud; npm run db:inspect:prod` (staging equivalent
   `db:inspect:staging`), back up, and follow `cloud/db/legacy/v0/migrations/README.md`. History is
   never stamped or repaired automatically; preferred adoption is a new isolated D1 built from
   the frozen V1 baseline plus verified selective data import. Blind replay fails at `0004`.
   Before applying `0016`, capture the read-only rollout-window snapshot with
   `scripts/media-reconciliation.mjs`; after rollout use `plan` then explicit confirmed
   `apply` to compensate only verified candidates without deleting R2.
4. **Smoke test after deployment** (read-only `/health` plus a throwaway public test site):
   - `/health` and `/api/health` return `schema.status` `ready` with current = required.
   - Register/sign in, create a project, publish a smoke slug, open it, update, take it down.
   - A new same-origin login sets `__Host-onlyevent_session` (HttpOnly/Secure/SameSite=Strict)
     and returns no bearer token. Legacy localStorage bearer values are ignored/removed and
     test accounts sign in again through Cookie-only. Do not use a Pages preview origin for
     cookie-only acceptance.
5. **Remove the smoke account/site** in the normal UI when the test is finished.

## Rollback
- Worker: `.\scripts\deploy.ps1 -Step Rollback` (or targeted `-RollbackTo`). A schema behind
  the Worker is rejected with 503, so rollback only works while the older Worker's minimum
  schema requirement is still satisfied. Never reverse a migration automatically.
- D1: restore by importing the backup into a new D1 database and pointing the binding at it;
  do not import over the live database. Migration 0016 can remain applied when rolling back
  to the immediately previous Worker: that Worker only retains draft registrations.

## Things deployment does not change
- `/admin/`, `/v8/`, `/collect/` and `/signup/` are served by the Worker itself from
  `cloud/web/`, which `scripts/sync-web.mjs` rebuilds from the repository root on every
  `check` / `test` / `deploy`. The editor therefore runs same-origin (`publisher.js` takes
  its `cn|localhost` branch), so one deploy ships front end and API together.
- CORS also allows the origins in `ALLOWED_ORIGINS` (the Pages preview origins
  `onlyevent-preview.pages.dev` and its branch previews), plus `onlyevent.cn`,
  `www.onlyevent.cn` and localhost. A new preview domain must be added there.

## Known gaps after deploying
- Images uploaded while signed in are links to `convention-publisher.onlyevents.workers.dev/media/...`,
  so an exported single-file HTML shows them only while online.
- The 26 old cloud projects have no template and are not restored into the v8 editor (intended).
- Email sign-up and email password recovery are not implemented in the Worker.
- Rate limits are per D1 row (fixed windows), not Cloudflare's WAF; heavy abuse still needs a
  dashboard rate-limiting rule on `onlyevent.cn/api/*`.

## Deployment log — 2026-10-28
- Backups: `d1-pre-deploy.sql` and `d1-post-deploy.sql` (61 data rows each, identical) next to the first backup.
- `rate_limits` table created on production D1 before the deploy.
- `wrangler deploy` -> version `bf4bcf41-2f1e-453f-91ed-084e83b88be1` (7.26.0). **Previous version for rollback:**
  `c2f57408-e5f2-4d25-b674-679e0c894302` -> `npx wrangler rollback c2f57408-e5f2-4d25-b674-679e0c894302`.
- Custom domain `onlyevent.cn`, route `*.onlyevent.cn/*` and cron `17 3 * * *` unchanged afterwards.
- Production smoke test (throwaway account, Pages origin): register, project, config + templateId, R2 upload and
  readback, publish, `https://<slug>.onlyevent.cn` over TLS, update, unauthenticated publish = 401 with CORS,
  unknown origin gets no CORS header, brute force gets 429. All passed.
- The test account locked itself (rate limit), so site takedown was not exercised on production; it was checked
  on the real workerd runtime and in unit tests. Test data was removed directly (1 user, 1 project, 1 site,
  3 R2 objects, per-user limit rows); the site returns 404 and the original 61 data rows are unchanged.
- Not yet checked by a human in a browser: sign-in and cloud sync from the v8 editor on
  `onlyevent-preview.pages.dev` against the live Worker.

## Deployment log — 2026-11-11
- Shipped the two commits that existed only in the local clone (`2ddcfbb` 03 guide image
  placement, `f01a4aa` empty sponsor blocks in 03/06 + smaller 07 reserve stamp), then the
  script fixes `4a1f5d3` (node shim guard) and `0314d1b` (`-Force` passthrough). First run of
  the one-command flow: `cloud\scripts\ship.ps1 -Force`.
- Versions: `4725cb1b-53f3-4c51-946b-5b89c9cfb8d5` → `5999e8e9-089b-4a10-ac0e-7cac9b3d1ba8`
  (7.27.0, current). Backups: `Documents\OnlyEvent-backups\2026-11-11\d1-2026-11-11_165104.sql`
  and `…_165609.sql`, 74 data rows each; the rollback point is in `last-deploy.json`.
- Verified after each deploy: `/health` 7.27.0, new `/admin/` UI, same-origin editor,
  `x-frame-options: SAMEORIGIN`, `x-content-type-options: nosniff`, `robots.txt` closing
  `/admin/` and `/api/`, unpublished slug → 404, visitor `robots.txt` allows indexing.
  All green both before and after the deploy.

## One command (recommended)
`cloud/scripts/ship.ps1` is the release entry point: it sets the proxy, pushes to
`origin/preview/guide-sakura-access`, runs `-Step Verify`, then `-Step Deploy`
(clean-tree check, live version recorded for rollback, D1 backup, `npm run deploy`,
post-deploy verification).

```powershell
.\cloud\scripts\ship.ps1              # push + verify + deploy (deploy asks for yes)
.\cloud\scripts\ship.ps1 -Force       # same, no prompt (scripts / unattended)
.\cloud\scripts\ship.ps1 -NoPush      # skip the push
.\cloud\scripts\ship.ps1 -PushOnly    # push only
.\cloud\scripts\ship.ps1 -Rollback    # back to the version recorded before the last deploy
```

### If wrangler says `Unknown arguments: …, cli.js, d1, export …`
The `node` on PATH is a wrapper rather than Node itself (Electron-as-node shims, e.g. DSH
Desktop's `.desktop-bin\node.cmd`). Wrangler 4.15x mis-parses argv under them, so the D1
export and `deployments list` fail and the deploy stops at the backup step, while `node -v`
still looks normal. `deploy.ps1` now dot-sources `cloud/scripts/node-env.ps1`, which puts
`%ProgramFiles%\nodejs` first when it detects a shim; set `$env:OE_NODE_DIR` to choose
another install. Check `(Get-Command node).Source` when a similar error shows up elsewhere.

## Scripted deploy (Windows PowerShell)
`cloud/scripts/deploy.ps1` wraps the steps above and keeps screen output short
(full logs go to `%TEMP%\oe-*.log`):
- `-Step Verify`: read-only checks of onlyevent.cn (version, new admin UI, headers, robots, 404s).
- `-Step Backup`: exports production D1 to `Documents\OnlyEvent-backups\<date>\`.
- `-Step Deploy`: needs a clean git tree, records the live version, asks for `yes`, backs up D1,
  runs `npm run deploy` (build/checks/tests → remote migrations → schema verification →
  wrangler deploy), then verifies the live version and `/health` schema status.
  `-Force` skips the prompt and the clean-tree stop.
- `-Step Rollback`: returns to the version recorded before the last deploy (asks for `yes`;
  `-Force` skips it, `-RollbackTo <version-id>` targets a specific one).

Note: `/health` shows the Worker (API) version, e.g. 7.27.x; the editor has its own v8.x number.
