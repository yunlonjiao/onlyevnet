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
2. **Single production path:** `cd cloud; npm run deploy` uses `database.mjs` against
   `wrangler.jsonc` → `onlyevent-production-v1-db` / `onlyevent-production-v1-sites` and the
   official `db/migrations` directory. It runs read-only schema/history inspection, applies
   pending official increments, verifies the full schema again, then deploys. The test suite is
   intentionally not run before deploy per product decision.
3. **Retired v0 path:** old 0001–0018 migrations, v0 release/staging configs and compensation
   tools were moved outside the repo to `Documents/OnlyEvent-archive/2026-12-28-v0-retired/`.
   They remain in Git history and backups, but are not release targets. Never run `schema.sql`
   or old release tools against the current production database.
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

## Deployment log — 2026-12-29
- Commit `4871348f` (organizer feedback, sign-up image fields, Studio product/activity field fixes and WebP upload conversion) deployed as Worker `7.28.0` / Studio `8.54.0`.
- Worker version: `552bca94-23a5-4b14-935a-f0aaf6d61da0`. Rollback version: `1e09bfc6-7c44-4541-93a1-b9322d85cc6f`.
- D1 backup before deploy: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-29\d1-2026-12-29_191921.sql` (57 INSERT rows, 51 KB). `last-deploy.json` records the previous Worker version.
- Release gate: schema 20, 3 applied migrations, 0 pending, no database schema change. Wrangler uploaded 283 changed static assets and the Worker.
- Post-deploy checks passed: `/health` 7.28.0 schema ready 20/20; `/admin/` has “复制” and no “复制为下一届”; `/studio/version.js` 8.54.0; new WebP converter and sign-up assets return 200; unauthenticated `/api/upload` returns 401; headers, robots and unpublished-slug 404 as expected.
- Also fixed `deploy.ps1`'s stale editor same-origin assertion so the verification phase matches the Cookie-only `PUBLISHER_ORIGIN` contract.
- Read-only verification only on production (no throwaway account was created). The WebP conversion/enforcement flow was tested locally through Chromium and the Worker API logic tests before release.

## Deployment log — 2026-12-29 mobile navigation fix
- Commit `01b2e426` deployed as Worker `7.28.1` / Studio `8.54.1+c25d6ea1df6e`; Worker version `307d8e62-8e11-4236-983b-67cc761f3e15`, rollback `552bca94-23a5-4b14-935a-f0aaf6d61da0`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-29\d1-2026-12-29_194251.sql` (57 INSERT rows, 51 KB); schema remained 20 with 3 applied migrations and 0 pending.
- Root cause: a stray `#mNativeApp .page-nav,` selector made the mobile page list inherit the canvas wrapper's `position: fixed; overflow: hidden;` rule, collapsing the list to 2px in the 32dvh editor drawer. Removed the stale selector and compacted the page grid (68px rows, 4px row gap, tighter drawer padding) so both rows fit at 390×844 (page screen scrollHeight = clientHeight = 210).
- Verified 8 templates at 390×844 with zero console errors and visible `[data-page="home"]` hit targets; production Chromium loads with Studio `v8.54.1`, page nav height 142px and `position: static`. Read-only checks again pass; the script's immediate post-upload probe briefly returned the previous cached version, and the repeated Verify returned `7.28.1` with all checks green.

## Deployment log — 2026-12-29 ticket button width alignment
- Commit `891f2bef` deployed as Worker `7.28.2` / Studio `8.54.2+c93772a6e27d`; Worker version `e3dc13cb-51ff-4dcf-9abc-ec9e21c37e41`, rollback `307d8e62-8e11-4236-983b-67cc761f3e15`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-29\d1-2026-12-29_201045.sql` (57 INSERT rows, 51 KB); schema 20, 3 applied, 0 pending.
- Root cause: the mobile ticket row reset `background`/`box-shadow` but inherited `.inspector .row` padding 12px, border and radius; the inner button was 316px wide versus 342px for `打开导航`. The mobile rule `#mNativeApp .inspector-body>.row:has(#testTicketUrl)` now resets display, gap, margin, padding, border, radius, background and shadow. At 390×844 both buttons compute to `x=24, width=342, height=56, radius=12px, padding=0 16px`; desktop both are 282px wide.
- Verified in production Chromium at 390×844 (Studio `v8.54.2`, no console errors). Read-only `Verify` passed with `/health` 7.28.2 and schema ready 20/20.
- The first deploy attempt failed during Wrangler asset upload because the local proxy at `127.0.0.1:12334` had stopped listening; it did not upload a Worker and reported no migrations. The direct-network retry succeeded. Because `Get-LiveVersion` was empty on the retry, `last-deploy.json` was corrected manually to record previous version `307d8e62-8e11-4236-983b-67cc761f3e15`.

## Deployment log — 2026-12-29 product filter and mobile card alignment
- Commit `629c5f0f` deployed as Worker `7.28.3` / Studio `8.54.3+2a744d32714e`; Worker version `83754ba6-648c-4e36-9a5e-894a57048b5f`, rollback `e3dc13cb-51ff-4dcf-9abc-ec9e21c37e41`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-29\d1-2026-12-29_205327.sql` (61 INSERT rows, 53 KB); schema 20, no pending migrations.
- Product manager: the booth dropdown now actually filters by its selected booth and re-renders the header count/list; selected global row indexes are mapped correctly after filtering, and adding a product opens its editor.
- Mobile product rows: removed the nested card wrapper/padding; product cards now measure 366×64px with 14px radius, matching the booth list cards at 390×844. Verified A01 shows 2 products and A12 shows 1 product, add/move/back flows work, and desktop filtering/inspector work with no console errors. Production Chromium confirms Studio v8.54.3 and the same filtered A12 list; read-only Verify passes with `/health` 7.28.3 and schema ready 20/20.

## Deployment log — 2026-12-29 mobile add-product position and booth selector size
- Commit `70a5b4f1` deployed as Worker `7.28.4` / Studio `8.54.4+eba7d2495e62`; Worker version `c7dd1bd8-b1da-4fdd-99cb-b7538e05bc26`, rollback `83754ba6-648c-4e36-9a5e-894a57048b5f`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-29\d1-2026-12-29_221755.sql` (61 INSERT rows, 53 KB); schema 20, 3 applied, 0 pending.
- Mobile product manager now moves “添加制品” above the booth selector (same position and 366×52px, 14px-radius geometry as “添加摊位” at y=674), including after filter re-renders and for a booth with zero products. The `MutationObserver` pins the button inside the mobile items screen only.
- The mobile “所属摊位” label grew from 9px to 12px (weight 700) and its select from 34px/9px to 44px/15px with 12px radius; both remain 366px wide.
- Verified in production Chromium at 390×844 (Studio v8.54.4, no console errors): initial A01 state has 2 products and selecting A12 yields 1 product while the add button stays pinned above the enlarged selector. Read-only Verify passed with `/health` 7.28.4 and schema ready 20/20; the first immediate health probe after upload was temporarily empty and the repeated Verify passed.

## Deployment log — 2026-12-30 product note rendering
- Commit `29631491` deployed as Worker `7.28.5` / Studio `8.54.5+fce76f5be601`; Worker version `8f78f0dd-6508-47e8-8985-5b9c792b3272`, rollback `c7dd1bd8-b1da-4fdd-99cb-b7538e05bc26`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_075238.sql` (61 INSERT rows, 53 KB); schema 20, 3 applied, 0 pending.
- Audited template 01 editable content fields against the rendered canvas with sentinel values. Among fields actually offered by the inspector, the only missing product field was `说明`; all other tested fields (including ticket/schedule/guest/social/sponsor and section text) rendered. The same directory-card adapters for 02/03 also dropped `说明`; template 03 additionally dropped `价格` even though its `.cm-product-price` style existed.
- Added `note` as an inline-editable `data-oe-field` on directory product cards for 01–03 (plus the 04 adapter path and shared no-directory fallback), with per-template typography. Restored the 03 price badge. Card notes verified on desktop (01/02/03) and mobile 390 (01), and editing the inline note updates saved state. All eight templates load at 1440 and 390 with zero console errors.
- Production Chromium confirms Studio v8.54.5 and template 01 cards show “现场首发” / “数量有限” from the saved state; read-only Verify passed with `/health` 7.28.5 and schema ready 20/20.

## Deployment log — 2026-12-30 remaining template field display fixes
- Commit `abe8a3c8` deployed as Worker `7.28.6` / Studio `8.54.6+6be5ef7a296d`; Worker version `41769277-adb2-4772-aba5-478adbbf7216`, rollback `8f78f0dd-6508-47e8-8985-5b9c792b3272`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_082548.sql` (63 INSERT rows, 62 KB); schema 20, 3 applied, 0 pending.
- Template 04 catalogue book now renders booth `intro` on circle cards, guide `label` on each rule, and product `tag` + `note` on NEW WORKS cards (they remain available in the detail dialog as before). These fields flow through `catalogueBookData`, so they also apply to exported catalogues.
- Schedule setlist is now rendered for 02-scrapbook, 05-live-poster, 07-tea-party and 08-birthday through a shared adapter helper plus shared `.bl-setlist` styling; template 06 keeps its existing grid style. Template 05 sponsor cards now include the editable `级别` (`level`) field and style it.
- Verified by sentinel state injection + reload followed by rendering/navigation: the 04 intro/tag/note/label tokens, the 05 sponsor name/level and all 02/05/07/08 schedule setlist tokens appear in the canvas. Default template 04 production Chromium shows 3 intros, 4 rule labels and 8 work tags; Studio v8.54.6, zero console errors. All eight templates load at 1440 and 390 without console errors, and `/health` reports 7.28.6 with schema ready 20/20.

## Deployment log — 2026-12-30 scrapbook intro heading alignment
- Commit `7a6ef995` deployed as Worker `7.28.7` / Studio `8.54.7+4e28d45e6a02`; Worker version `6438fdd2-c916-4f1d-b746-5956daa899a7`, rollback `41769277-adb2-4772-aba5-478adbbf7216`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_090509.sql` (67 INSERT rows, 64 KB); schema 20, 3 applied, 0 pending.
- Template 02 intro rail now shares the news heading scale: Chinese `clamp(27px,2.6vw,48px)` / 38px at ≤900px with weight 900 and the news title font; English caption uses the same readability formula as the news caption. Verified computed sizes at 1440, 1920, 821, 820 and 390: ZH 30.68/30.67/30.68/38/38 vs news equal at every width; EN 14/14/14/12/12 vs news equal at every width.
- Production Chromium after deploy confirms intro/news computed font sizes match (30.68/30.68px and 14px/14px at 1440), with no console errors. `/health` returned 7.28.7 with schema ready 20/20 after edge propagation.

## Deployment log — 2026-12-30 scrapbook sponsor logo
- Commit `ed25e6f7` deployed as Worker `7.28.8` / Studio `8.54.8+fe631eae985b`; Worker version `68f22170-76e0-487f-b7ec-b271d031ffe4`, rollback `6438fdd2-c916-4f1d-b746-5956daa899a7`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_091820.sql` (80 INSERT rows, 69 KB); schema 20, 3 applied, 0 pending.
- Template 02 sponsor logo had inherited the shared top-only `.sponsor-logo{border-radius:9px 9px 0 0}` and could grow to 190px wide. The template override now makes the logo frame square (`82×82`, `65×65` at ≤430px) and rounds the logo container and image to 12px on every corner. Wide source artwork remains contained at its aspect ratio (`82×41` desktop) instead of stretching the card.
- Verified with the user's wide sponsor image at 1440 and 390, then on production Chromium: card 255×170 radius 14px, logo frame 82×82 radius 12px, contained image 82×41 radius 12px; no console errors. `/health` reports 7.28.8 and schema ready 20/20.

## Deployment log — 2026-12-30 compact scrapbook sponsor card
- Commit `91359c5d` deployed as Worker `7.28.9` / Studio `8.54.9+a098316456f5`; Worker version `3227f66b-4869-4c9e-b642-4d9e2f7e8143`, rollback `68f22170-76e0-487f-b7ec-b271d031ffe4`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_092558.sql` (81 INSERT rows, 70 KB); schema 20, 3 applied, 0 pending.
- Template 02 sponsor cards are now 160px wide (centered in their grid column) instead of stretching to the 255px column, while keeping the new 82×82 logo frame and 14px card radius. At 390px the two-column grid caps the card at 144px; logo frame is 65×65.
- Verified source at 1440, 820 and 390 (card 160/160/144 wide, card radius 14px, logo radius 12px; no console errors) and production 1440 card 160×170 at Studio v8.54.9. `/health` returned 7.28.9 with schema ready 20/20.

## Deployment log — 2026-12-30 scrapbook activity detail image frame
- Commit `e2937a8a` deployed as Worker `7.28.10` / Studio `8.54.10+5a4606193d17`; Worker version `635ea500-0d0b-49c5-a56a-19d5f5ed2820`, rollback `3227f66b-4869-4c9e-b642-4d9e2f7e8143`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_094918.sql` (88 INSERT rows, 73 KB); schema 20, 3 applied, 0 pending.
- Template 02 activity detail photos were forced to 300px high at ≥821px (1025×300 → 3.42:1) and square at mobile, while the upload cropper is 16:9. The `.activity-project-list .scrap-activity-photo` frame now keeps `aspect-ratio:16/9` at all widths; the inner `.activity-feature-media` and img fill it with `object-fit:cover` so the uploaded 16:9 crop is not reshaped.
- Verified with the uploaded 786×536 image: 1440 → 1025×576 (16:9), 820 → 711×400, 390 → 312×176; all `aspect-ratio:16/9`, image `object-fit:cover`. Production Chromium at 1440 shows 1025×576 with Studio v8.54.10, no console errors; `/health` reports 7.28.10 with schema ready 20/20.

## Deployment log — 2026-12-30 crop preview ratios follow the real display frame
- Commit `00496ce2` deployed as Worker `7.28.11` / Studio `8.54.11+e3967cd2e85a`; Worker version `61009ddd-571c-458c-b821-7086b5c38a12`, rollback `635ea500-0d0b-49c5-a56a-19d5f5ed2820`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_104545.sql` (88 INSERT rows, 73 KB); schema 20, 3 applied, 0 pending.
- The cropper normally measures `[data-oe-image]` in the live preview. Empty activity slots have no such element and several slots had a stale base ratio, so the first-upload preview disagreed with the filled frame. `editor-policy.js` now declares the real final frame ratios for activity, guide, venue-map and social images in each affected template/viewport; `03-creator-market` hero crop ratio follows its 1132×240 desktop frame. `lockRatio` keeps the final ratio where the empty placeholder measured a different shape (05/06/07 map cases).
- Verified by replicating the cropper's real ratio selection (measured target when present unless locked, otherwise the base config) and then rendering an image at that preview ratio: 1440 and 390 pass for all templates (04 catalogue all pages included), with 0 console errors. Boundary checks at 820/821 (plus 1024/1280/1440 for 05) also match; tests cover the activity, guide, map and social cases that were previously wrong.

## Deployment log — 2026-12-30 hide empty activity artwork
- Commit `cec6b650` deployed as Worker `7.28.12` / Studio `8.54.12+5cdddf14844d`; Worker version `a383d497-2906-440c-9979-787422ba8b3e`, rollback `61009ddd-571c-458c-b821-7086b5c38a12`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_111843.sql` (87 INSERT rows, 74 KB); schema 20, 3 applied, 0 pending.
- Template 02 always rendered `.scrap-activity-photo`; the new 16:9 frame made the empty slot visible. It now uses `:empty{display:none}` at the same specificity as the desktop frame rule. Template 05 no longer injects the `PROGRAMME` fallback span; `.live-activity-visual:empty` is hidden and the activity grid collapses to one column via `:has()`. Templates 01, 06, 07 and 08 already hide empty media; 02 and 05 were the only visible placeholders.
- Verified with empty participation images at 1440 and 390: 02 photo and 05 visual both `display:none` and 0 height; no placeholder text remains. Re-ran the filled-state crop-preview audit for 02 and 05 at both widths: all targets still match preview ratios; no console errors.

## Deployment log — 2026-12-30 traffic-arrival guide image
- Commit `d471536e` deployed as Worker `7.28.13` / Studio `8.54.13+997662106730`; Worker version `2cde02a1-3b35-4266-b711-05fa21b03029`, rollback `a383d497-2906-440c-9979-787422ba8b3e`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_113812.sql` (88 INSERT rows, 74 KB); schema 20, 3 applied, 0 pending.
- `renderGuide` always injected a `.guide-access-media-empty` button for the traffic-arrival item in edit mode. That fallback is removed; the traffic image button now only exists when `guide.items.<n>.image` has an uploaded image (upload remains available through the guide item's inspector field).
- The traffic image button and img use natural flow sizing (`height:auto;min-height:0;max-height:none;object-fit:contain;margin:0`) so the frame height follows the uploaded image exactly instead of a template-specific fixed/min-height box; no crop or letterbox gap. The viewport-dependent guide crop overrides were rolled back to the shared 16:9 crop.
- Verified with empty guide image at 1440 and 390: traffic guide has no `.guide-access-media`/placeholder in 01/02/03/05/06/07/08; also checked 04 across the catalogue pages. With an uploaded 16:9 image, guide targets at 1440 and 390 match the crop preview in all templates; 04 book pages also pass; console errors 0.

## Deployment log — 2026-12-30 scrapbook ticket divider on mobile
- Commit `51fe9acd` deployed as Worker `7.28.14` / Studio `8.54.14+4b05557f3503`; Worker version `71430987-62bf-4d97-b5c2-bd6b5963576a`, rollback `2cde02a1-3b35-4266-b711-05fa21b03029`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_120209.sql` (88 INSERT rows, 74 KB); schema 20, 3 applied, 0 pending.
- Template 02's generated `.scrap-pass:has(.scrap-pass-art img)` rules re-applied `border-top:1px dashed #b7acaa` to the ticket aside at ≤560px. Removed that border-top; the existing no-border rule now applies. Without an uploaded image this rule never matched, so only the uploaded state changes.
- Verified with a square gift image at 390/560/561/901/1440: ticket aside border-top is `0px none` at every width and the 390 screenshot has no horizontal dashed line; the rest of the ticket layout unchanged. Console errors 0.

## Deployment log — 2026-12-30 restore mobile guest polaroid photo
- Commit `939cab10` deployed as Worker `7.28.15` / Studio `8.54.15+86dadb950326`; Worker version `548183bb-41ce-475e-be1e-0a7edc2b29dd`, rollback `71430987-62bf-4d97-b5c2-bd6b5963576a`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_134722.sql` (88 INSERT rows, 74 KB); schema 20, 3 applied, 0 pending. Earlier deploy attempts hit transient Wrangler/Cloudflare API failures before the release step succeeded; no schema migrations were applied.
- Template 02's ≤900px home-guests rule set `.scrap-polaroid .guest-image` to `width:50%` while desktop used 100%. Restored the mobile override to `width:100%;max-width:260px`, keeping the 3:4 aspect and white border.
- Verified with an uploaded 3:4 guest image: 390 → image 160.95×214.59 inside polaroid 180.95×278.80 (was 80.47×107.28); 560/768 → 228.55×304.72; 900/901 → 281.70×375.59; 1440 unchanged at 281.70×375.59. 390 screenshot confirms restored visual; console errors 0.

## Deployment log — 2026-12-30 template 03 guide cleanup
- Commit `6348d881` deployed as Worker `7.28.16` / Studio `8.54.16+4dff6f20f50b`; Worker version `3ff407aa-b75a-4f80-a9e6-fd7f7067e51a`, rollback `548183bb-41ce-475e-be1e-0a7edc2b29dd`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_161657.sql` (117 INSERT rows, 96 KB); schema 20, 3 applied, 0 pending.
- Template 03 no longer renders `#guide`; `studioPages.hidden` hides the guide page row (desktop and mobile), its guide page link is removed from the starter map links, and the remaining guide collection/manager title is renamed to `规则与须知`. The guide collection manager reuses the catalogue hide-traffic filter for 03, so `交通到达` and its preset button are removed from the guide list/count without deleting the item that feeds the standalone homepage traffic block.
- Verified at 1440: page nav is `home/animation/booths` with no #guide; guide manager shows `规则与须知`, 3 items, presets without traffic; homepage `#traffic` still shows the traffic guide and nav link and `#rules` still shows 3 guide cards. At 390: no mobile guide page button, no `创作展指南` in main text, no #guide in frame; console errors 0.

## Deployment log — 2026-12-30 template 03 latest-news alignment
- Commit `58e4f1b6` deployed as Worker `7.28.17` / Studio `8.54.17+898bd395b73b`; Worker version `ec12baa7-eaa3-44c7-98b3-8531868607c8`, rollback `3ff407aa-b75a-4f80-a9e6-fd7f7067e51a`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_162209.sql` (117 INSERT rows, 96 KB); schema 20, 3 applied, 0 pending. A transient Wrangler assertion interrupted earlier attempts; the final run deployed, and `/admin/` plus `/health` verified after asset propagation.
- Shared `.updates-list{align-items:center}` shrank each template 03 `.cm-update` row to its content width and centered it in the rail. Added `align-items:stretch` to the existing `.cm-rail .updates-list` rule.
- Verified at 1440: heading left 833px, list left 833px, update item left 833px and width 306px (previously item left 878px / width 215px); at 390: heading/list/item all left 30px with item width 330px (previously item left 87px). Screenshot confirms number badges and text align left under the title; console errors 0.

## Deployment log — 2026-12-30 template 03 community avatars
- Commit `687c0e80` deployed as Worker `7.28.18` / Studio `8.54.18+d51addc6cf59`; Worker version `d7eca41f-9ec1-4e24-bfc2-0ef2fcc36762`, rollback `ec12baa7-eaa3-44c7-98b3-8531868607c8`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_162849.sql` (117 INSERT rows, 96 KB); schema 20, 3 applied, 0 pending; the final run passed all live checks after one transient Wrangler process assertion.
- Template 03's `.cm-social-avatar` and its image now use square corners (`border-radius:0`) instead of a circle. The upload button also inherited the shared `.social-image{margin-top:12px}` and was vertically offset inside the 44px frame; a template-scoped `.cm-site .cm-social-avatar>.social-image{margin:0;border-radius:0}` overrides it. The mobile audit rule had `padding:2px` on the 44px avatar, shrinking the uploaded image to 40×40; mobile padding is now 0.
- Verified with an uploaded square image at 1440, 720, 390 and 360: avatar, button and img are all 44×44 with border-radius 0px, padding 0px and margin 0px; img uses object-fit:cover. 390 screenshot shows a fully square, fully filled image with no blue background showing; console errors 0.

## Deployment log — 2026-12-30 template 03 circular booth-logo crop preview
- Commit `678c4659` deployed as Worker `7.28.19` / Studio `8.54.19+5dc2aea7772a`; Worker version `99276e66-23aa-48bb-9e44-3ef6e273728e`, rollback `d7eca41f-9ec1-4e24-bfc2-0ef2fcc36762`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_163527.sql` (117 INSERT rows, 96 KB); schema 20, 3 applied, 0 pending.
- Template 03 booth cards already displayed `.cm-booth-face .booth-logo` as a 50% radius circular image with `object-fit:cover`, but the logo has no `data-oe-image` target that the cropper could measure, so its crop dialog fell back to rectangle. `imageShape('03-creator-market', 'booths.<n>.logo')` now returns `circle`; only booth logos are affected (product images and other paths unchanged).
- The release wrapper hit repeated Wrangler Windows process assertions; after a fresh D1 backup the built Worker was deployed directly with `wrangler deploy --config wrangler.jsonc`, then `deploy.ps1 -Step Verify` passed all checks. `/health` reports 7.28.19 with schema 20/20; Studio version asset is 8.54.19+5dc2aea7772a.

## Deployment log — 2026-12-30 template 03 product tag alignment
- Commit `23fc0458` deployed as Worker `7.28.20` / Studio `8.54.20+9f3273a7e3f9`; Worker version `4df19b6c-b83b-448d-8470-dcef9fa91c1c`, rollback `99276e66-23aa-48bb-9e44-3ef6e273728e`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_164656.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending. The release wrapper hit Wrangler Windows process assertions again; the built Worker was deployed directly with `wrangler deploy --config wrangler.jsonc` and `deploy.ps1 -Step Verify` then passed all checks.
- Shared `.wishlist-product{width:100%}` made the wishlist button take 188px of the 214px footer and squeezed the template 03 tag to 26px with an ellipsis. Template 03 footer now uses `justify-content:flex-end;gap:10px`, and the wishlist button is `width:auto;flex:0 0 auto`.
- Verified at 1440: tag width 28px with `scrollWidth===clientWidth`, wishlist width 37.9px, its right edge 237.6px equals the product image right edge; tag right edge 189.7px sits 10px before the wishlist. At 390: tag width 28px, wishlist width 44px, wishlist right edge 187px equals image right edge. The image-click detail card still renders `[data-pd-tag]` with visible text `画集` for `星空画集`; no tag was removed from the detail card.

## Deployment log — 2026-12-30 template 03 delete traffic guide item
- Commit `5cf63e65` deployed as Worker `7.28.21` / Studio `8.54.21+0b1f11fa3693`; Worker version `b98d5e23-fe82-4e9e-a52d-f3a1b26525d8`, rollback `4df19b6c-b83b-448d-8470-dcef9fa91c1c`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_165500.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending.
- The previous change only hid traffic in the guide manager; the top `[data-content-count="guide"]` badge still counted 4 because `syncContentCounts` filtered only template 04. Template 03 now actually removes guide traffic items from starter defaults and during state normalization; its text is migrated to `venueMap.transitText` before the item is removed so the homepage traffic block keeps its copy. Normalization persists the migrated state and marks local dirty. Guide manager + all count badges now show 3 items (`admission`, `facilities`, `safety`).
- `renderGuide` renders the 03 homepage traffic card from `venueMap.transitText` (same `.cm-guide` structure and navigation button) when no guide traffic item exists; `#traffic:not(:has(.cm-guide))` is hidden when there is no copy or navigation. The 03 traffic inspector now has a `交通文字内容` textarea bound to `venueMap.transitText`.
- Verified fresh default and legacy 4-item draft migration at 1440: guide items 3, `[data-content-count="guide"]` = 3, manager header `3 项`; homepage traffic stays visible with migrated text and navigation; `#rules` still 3 cards. At 390: traffic visible, width 364px, no horizontal overflow. Editing the inspector textarea persisted the new value to `venueMap.transitText` and updated the canvas. Console/page errors 0; template 04 guide count unchanged.

## Deployment log — 2026-12-30 template 03 rounded community avatars
- Commit `27e581da` deployed as Worker `7.28.22` / Studio `8.54.22+894f790b0c85`; Worker version `6abcfd4d-51eb-4bcd-9cdb-5f7f0bb59f24`, rollback `b98d5e23-fe82-4e9e-a52d-f3a1b26525d8`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_165751.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending.
- Template 03 `.cm-social-avatar`, its image/upload button and `.cm-social-avatar>.social-image` now use `border-radius:10px` instead of `0`, keeping the square 44×44 layout and full-cover image fill.
- Verified with an uploaded square image at 1440, 720 and 390: avatar, `.social-image` button and img are each 44×44 with computed border-radius 10px, padding 0px and margin 0px; screenshot at 390 confirms rounded corners without exposing the blue background. Console errors 0.

## Deployment log — 2026-12-30 template 03 sidebar booth logo thumbnails
- Commit `1cde0a83` deployed as Worker `7.28.23` / Studio `8.54.23+342affae31e9`; Worker version `f7f7df89-9da8-4464-863d-e0c10096d38b`, rollback `6abcfd4d-51eb-4bcd-9cdb-5f7f0bb59f24`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_170026.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending.
- Shared `contentThumb('booths', item)` only looked for the first product image, so booths 2 and 3 (no product image) showed a placeholder even though their `.logo` was set and the booth cards showed the logo. For template 03 only, the sidebar thumbnail now prefers `item.logo` and falls back to the first product image; other templates keep their existing product-thumbnail behavior.
- Verified at 1440 with distinct uploaded SVG logos on all three booths: sidebar booths list shows 3/3 `.sidebar-content-thumb.has-image` with img sources matching each logo; screenshot confirms 浮光工房 / 月见社 / 星野制作所 all show images. `contentThumb('booths', item)` unit checks confirm logo-first for 03, product fallback when logo empty, unchanged product image for 04, and placeholder only when both are empty. Console/page errors 0.

## Deployment log — 2026-12-30 template 03 product grid tag removal
- Commit `c44e19bf` deployed as Worker `7.28.24` / Studio `8.54.24+5b50aa6c6aa9`; Worker version `34f4614f-fff1-4561-8a06-d0e16aaf10bf`, rollback `f7f7df89-9da8-4464-863d-e0c10096d38b`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_170500.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending. The first deploy attempt hit a Wrangler Windows assertion; after retry and edge propagation, `deploy.ps1 -Step Verify` passed all checks.
- The earlier change moved the product tag into a right-aligned footer row but the intended result was to remove the tag from the product grid card entirely. Template 03's product markup adapter now renders `<footer>` with only the wishlist button; the now-unused `.cm-product .product-tag` rule and footer gap were removed. The product state `tag` is preserved, and `.pd-detail [data-pd-tag]` still reads it in the image-click detail card.
- Verified at 1440 and 390: 8 product cards, `.cm-product .product-tag` count 0, footer inner text only `☆ 心愿`, wishlist right edge equals image right edge (237.6px / 187px). Calling `__oeOpenProductDetail` with `星空画集` still opens the detail with visible tag `画集`; no tag was removed from the detail card.

## Deployment log — 2026-12-30 template 03 ticket left border
- Commit `b9106335` deployed as Worker `7.28.25` / Studio `8.54.25+ed4bc754cd64`; Worker version `8243e518-fc16-4c69-962a-e8b52dad7152`, rollback `34f4614f-fff1-4561-8a06-d0e16aaf10bf`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_171142.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending. The release wrapper hit Wrangler Windows assertions; after confirming schema and rollback metadata, the built Worker was deployed directly with `wrangler deploy --config wrangler.jsonc`, then `deploy.ps1 -Step Verify` passed after asset propagation.
- Template 03 `.cm-site .cm-ticket` had `border-left:4px solid var(--cm-accent)`. Removed that declaration, leaving the normal `1px solid var(--cm-line)` border on all four sides; radius and padding unchanged.
- Verified at 1440 and 390: both ticket cards report border widths `1px / 1px / 1px / 1px` with left/top colors both `rgb(227, 229, 231)` and `border-radius:10px`; 1440 screenshot confirms the blue left stripe is gone. Console errors 0.

## Deployment log — 2026-12-30 template 03 mobile empty avatar plus
- Commit `baa96a68` deployed as Worker `7.28.26` / Studio `8.54.26+4c30490699f4`; Worker version `5d04830a-d8c4-4b0a-933b-289e5cd0531c`, rollback `8243e518-fc16-4c69-962a-e8b52dad7152`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_171447.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending. The release wrapper hit a Wrangler Windows assertion; after confirming schema and rollback metadata, the built Worker was deployed directly with `wrangler deploy --config wrangler.jsonc`, then `deploy.ps1 -Step Verify` passed.
- Desktop had no placeholder icon, but template 03 `mobileAuditStyle.css` under `@media(max-width:720px)` added `.cm-social-avatar:not(:has(img)){font-size:0}` and `::after{content:"＋";font-size:20px;line-height:1}`. Both rules were removed; the 44×44 empty rounded avatar frame remains.
- Verified at 1440, 721, 720 and 390 after the change: both avatars report `::after` computed content `none`, no inner text, 44×44px, border-radius 10px; 390 screenshot shows both empty avatars as plain light-blue rounded squares with no plus. Console errors 0.

## Deployment log — 2026-12-30 template 03 compact three-column mobile sponsor cards
- Commit `20b4ba74` deployed as Worker `7.28.27` / Studio `8.54.27+eaf9b0f07329`; Worker version `e6280341-54b0-49eb-bad0-e973826ea73b`, rollback `5d04830a-d8c4-4b0a-933b-289e5cd0531c`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_172135.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending. After transient Cloudflare fetch and Wrangler gate failures, the built Worker was deployed directly with `wrangler deploy --config wrangler.jsonc`; final `deploy.ps1 -Step Verify` passed.
- At 390px the auto-fill `minmax(132px,1fr)` grid gave two 175px columns for three sponsors. Added a ≤480px rule forcing `repeat(3,minmax(0,1fr))`, reduced grid gap to 10px and card padding to 10px. The shared `.sponsor-logo img` cap `max-height:140px` was also limiting the image at widths 414–430; template 03 now sets `max-height:none` alongside width/height100% and `object-fit:cover`.
- Verified with three uploaded wide test logos: at 390 grid is `114.656px / 114.672px / 114.656px` (3 columns, rows 161px instead of 460px for 2+1), card 114.7×160.7, logo 92.7×92.7, img 90.7×90.7 (inside 1px border). At 430: card 128×174, logo 106×106, img 104×104; at 480: card 144.7×190.7, logo 122.7×122.7; at 360: card 104.7×150.7, logo 82.7×82.7. All img boxes equal their square logo interior, with `max-height:none`, `object-fit:cover`, no white top/bottom bands. 1440 and 600 layouts unchanged; console errors 0.

## Deployment log — 2026-12-30 template 03 hero shows only uploaded banner
- Commit `e7416b62` deployed as Worker `7.28.28` / Studio `8.54.28+a523786806a3`; Worker version `864a2e61-bfb8-48ea-bfa5-d7d0dd9586b6`, rollback `e6280341-54b0-49eb-bad0-e973826ea73b`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_184002.sql` (121 INSERT rows, 98 KB); schema 20, 3 applied, 0 pending; release wrapper and all live checks passed first try.
- `heroCarouselItems(state)` appended every booth logo and every product image after the hero banner, which produced the unexpected `3 / 5` counter and auto-play for template 03. It now returns only the uploaded banner src (`heroImage || mobileHeroImage`, fallback to the mobile banner only when no desktop banner exists), so `mountHeroCarousel` receives one slide and does not render the controls/counter (`nodes.length > 1` guard).
- Verified at 1440 and 390 with a custom hero banner plus three distinct booth logos and product images: `data-hero-slides=1`, `.cm-hero-slide` count 1, `.cm-hero-controls` count 0, no count text; the only slide background is the banner and contains no booth-logo or product image URL. Console errors 0.

## Deployment log — 2026-12-30 template 04 collectible-bookplate admission tickets
- Commit `04945551` deployed as Worker `7.28.29` / Studio `8.54.29+fb15bc50a2d4`; Worker version `9a7617d7-be89-4c78-a7e6-bf9f6a95bfde`, rollback `864a2e61-bfb8-48ea-bfa5-d7d0dd9586b6`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_195119.sql` (131 INSERT rows, 113 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Replaced the template 04 ticket page styling with the approved mockup: brick-red `ADMISSION` eyebrow and underline accent, `No.01`/`No.02` serial and `ADMIT ONE`, warm `#fffbf3` paper on both sides of the dashed perforation (no circles), 2px ink border with 11px radius and paper shadow, 30px serif title with red dash, star gift lines, ruled note, framed/rotated ticket art with tape when an image exists, and a red-outlined `ADMIT ONE / 凭票入场` stamp when it does not. The page CTA is a dark pill with red offset shadow. Ticket page accent is scoped to `--cb-ticket-accent:#c54830` because template 04's `--primary` is not set in the paper theme.
- Ticket markup keeps the original `data-oe-field` fields (name/gift/note/price), `data-oe-image`, and `data-product-lightbox` attributes. Ticket pagination changed from four to two per page because the new cards are taller; numbering now uses `gi*2+k+1`.
- Verified at 1440 with an uploaded ticket image: both ticket cards are 183.7px high and fill the 722px page (`scrollHeight===clientHeight`), brick-red accent computed `rgb(197,72,48)`, ticket and stub backgrounds both `rgb(255,251,243)`, seal text fits one line, all 8 editable fields kept. At 390: both cards 158px, page 509/509 with no overflow, image frame 75.1×88.6 rotated, seal 84px, no text clipping. A 4-ticket fixture splits into two 2-ticket ticket pages numbered 01–04 with no overflow; console errors 0.

## Deployment log — 2026-12-30 template 04 canvas selection routing
- Commit `f09c65ce` deployed as Worker `7.28.30` / Studio `8.54.30+775251850f28`; Worker version `d796e1d1-2c14-4637-be69-c3a9aef315cc`, rollback `9a7617d7-be89-4c78-a7e6-bf9f6a95bfde`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_200309.sql` (131 INSERT rows, 113 KB); schema 20, 3 applied, 0 pending; release wrapper passed. `/health` took a few edge-cache samples to show 7.28.30, while `/studio/version.js` immediately reported 8.54.30+775251850f28; final `deploy.ps1 -Step Verify` passed.
- Root cause: template 04 hides the standalone `booths` and `guide` pages because those collections live in the home catalogue. `collectionStudioPageFor` only remapped inline home collections for templates 05/06, while `studio-canvas-selection` hard-coded `[/^booths\\./, 'booths', 'booths']` and `studio-canvas-actions.onProduct` hard-coded `navigate('booths')`. Clicking a `.cb-cut` circle in the editor therefore sent `OE_SELECT_ITEM(booths)` and switched the editor to the hidden `booths` page: title became `摊位内容`, activePage was empty, and `#pageContentNav` showed only `摊位 | 3 | 制品 | 8`. On mobile the partial content list could appear after this transition.
- Fixed by passing the active template into `collectionStudioPageFor`, returning `home` when the mapped page is hidden in `studioPages.hidden` and also exists in `editor.homeContent`; canvas booth field mapping and product selection now use that helper instead of hard-coded `'booths'`. Checked map results: 04 booths/products/guide → home; 01 booths → booths unchanged; template 04 without the template context → booths unchanged.
- Verified by clicking a real `.cb-cut` in the 1440 editor: content title is `首页内容`, canvas breadcrumb `首页`, active page `home`, active content `参展社团与制品 3`, full 12-entry home content nav kept, and the panel shows the 3-booth list. Clicking a `.cb-work` also stays on `首页内容` with the products manager and no page switch. At 393, after entering 首页内容 and clicking a booth from the circles spread, the bottom sheet remains on the full `首页内容` list (all home items present) with no overflow; console errors 0.

## Deployment log — 2026-12-30 template 04 products entry in home content
- Commit `a91b9de5` deployed as Worker `7.28.31` / Studio `8.54.31+09fc319184ed`; Worker version `394659cc-0cc2-4640-a22d-10b3af7dadc1`, rollback `d796e1d1-2c14-4637-be69-c3a9aef315cc`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_201518.sql` (131 INSERT rows, 113 KB); schema 20, 3 applied, 0 pending; release wrapper and final live verification passed.
- After the routing fix, the hidden booths page's tab `制品` was no longer reachable; the home content list only had the `参展社团与制品` entry which opens the booth list. Restored product management by adding `{collection:'products',label:'制品'}` directly after the booths entry in `studio/templates/04-creator-catalogue/editor.js`.
- Verified at 1440: home content list shows both `参展社团与制品 3` and `制品 8`; clicking `制品` keeps the page title `首页内容`, full home nav intact, and opens the shared products manager (booth selector + 3 products for the selected booth). At 414: after opening 首页 → contents, the `制品 8` tile is visible and tapping it opens the mobile `制品` screen with product add/import and list. Console errors 0.

## Deployment log — 2026-12-30 template 04 works grid cap and label cleanup
- Commit `775bd95e` deployed as Worker `7.28.32` / Studio `8.54.32+c85b0bb36554`; Worker version `84f12e1e-57a5-435f-8106-9deb5bbbd596`, rollback `394659cc-0cc2-4640-a22d-10b3af7dadc1`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_202544.sql` (131 INSERT rows, 113 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- `catalogue-book.js` built works pages with `chunk(data.works,16)` and each `.cb-work` emitted tag, note and price below the name. Changed to `chunk(data.works,12)` and removed the `.cb-work-tag`, `.cb-work-note`, `.cb-work-price` output from the grid; grid cards now show only name and `Axx · 社团名` (plus the existing art/`NEW` tile). The shared `openDetail` still reads `tag`, `note` and `price` from the full `data.works` model for the click-to-open card.
- Verified with a 16-product fixture at 1440: first works page has 12 cards in 4 columns × 3 rows, second has the remaining 4 cards in one row; page heights stay 722/722 with no overflow and no tag/note/price nodes inside grid cards. In real `embed=preview` visitor mode, clicking the first work opens the detail card with title `星空画集`, meta `A01 · 浮光工房`, price `¥45`, tag `画集`, and note fallback `暂无说明` (non-empty note still comes from data). Console errors 0.
- Figure 2 had one remaining naming issue: the first entry was still `参展社团与制品` while only managing booths, and products now had a separate `制品 8` entry. Renamed the booths home-content label to `参展社团`; mobile contents now lists `参展社团 3` and `制品 8` as separate entries.

## Deployment log — 2026-12-30 template 04 works row spacing
- Commit `51d9f6d6` deployed as Worker `7.28.33` / Studio `8.54.33+2f03b44e0bd6`; Worker version `87e8a1f0-7d0b-4c9d-b9b3-924cbb2be410`, rollback `84f12e1e-57a5-435f-8106-9deb5bbbd596`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_204419.sql` (135 INSERT rows, 115 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- The 04 works grid `.cc-site .cb-works` used a uniform `gap:8px`, leaving only 8px between a row's club line and the next row's artwork. Changed it to `gap:20px 8px` (20px row gap, 8px column gap unchanged).
- Verified with the 12-card fixture: at 1440 the row tops are 350/524/698 with 153.8px row height and computed `gap:20px 8px`; at 390 the rows are 105.25px high with the same 20px gap. Both pages stay within their fixed height (`scrollHeight===clientHeight`: 722 at 1440 and 509 at 390) with no overflow; the 4-column grid and simplified name/club-only cards are unchanged, console errors 0.

## Deployment log — 2026-12-30 traffic route image inspector refresh
- Commit `b3237d29` deployed as Worker `7.28.34` / Studio `8.54.34+66ad5d705d5d`; Worker version `62344ed1-3d2f-42a9-9d9f-15dc0e4d049a`, rollback `87e8a1f0-7d0b-4c9d-b9b3-924cbb2be410`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_205252.sql` (137 INSERT rows, 116 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Not a template-04-only design choice: the shared cropper had post-upload refresh branches for `venueMap.image`, hero, entry animation, recap, and item/product images, but none for `venueMap.transitImage`. The state and catalogue page updated, while the currently open traffic inspector kept its earlier blank `＋ 上传` markup. Passed `openTrafficInspector` through `createCropperController` → `createImageCropper` and call it after a `venueMap.transitImage` crop applies, alongside the existing `venueMap.image` branch. This uses the shared cropper for all templates.
- Verified a real file-chooser upload in the 1440 editor: before upload the inspector had 1 `[data-traffic-image]` button, 0 inspector images and no `[data-traffic-image-remove]`; after crop apply, `venueMap.transitImage` is a `data:image/webp` value (20355 chars), the upload button count is 0, inspector image count is 1, and the remove button count is 1 (heading now shows 交通路线图 + 移除). Console errors 0.

## Deployment log — 2026-12-30 template 04 community three-column layout
- Commit `452c05c1` deployed as Worker `7.28.35` / Studio `8.54.35+16e4f9901872`; Worker version `f9a9c416-376b-47a2-85b8-fd68eb21771c`, rollback `62344ed1-3d2f-42a9-9d9f-15dc0e4d049a`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_205925.sql` (137 INSERT rows, 116 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Shared `.cb-socials` was 2 columns on desktop and 2 on ≤760px, so the community cards were half-page large. Added the template-04 presentation override `.cc-site .cb-socials{grid-template-columns:repeat(3,minmax(0,1fr))}` in `fullBookStyle.css`; 12px gap unchanged, grid chunk/maximum unchanged.
- Verified the default two social cards: at 1440 three equal tracks are 149.594/149.609/149.609px (cards 150×200), page 722/722; at 390 tracks are 102.188/102.203/102.188px (cards 102×170), page 509/509. With a 3-card fixture all three cards share one row (desktop x=614/775/937, y=350; mobile x=30/144/258, y=133), no card bottom exceeds the page, console errors 0.

## Deployment log — 2026-12-30 template 04 full-size centered back cover
- Commit `c15de0e3` deployed as Worker `7.28.36` / Studio `8.54.36+c16de1d80605`; Worker version `596d49b8-a787-4bdb-8b1f-5ce3f66d3269`, rollback `f9a9c416-376b-47a2-85b8-fd68eb21771c`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_210425.sql` (137 INSERT rows, 116 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- The end-state already intended a centered single-page back cover (`fullBookStyle.css` set `.cb-book.is-end` to one column, width `--cc-page-w`, aspect-ratio .72) and hid the blank page. Two older/later rules defeated it: `paperStyle.css` still applied `.is-end .cb-page.left{transform:translateX(50%)}` so the cover sat on the right half; and the later `.cb-stage .cb-book{aspect-ratio:1.44}` tied specificity and overrode the end-state aspect, shrinking the back cover to half height. Removed the stale transforms and excluded `.is-end` from the normal-spread aspect rule; the end book now gets `height:calc(var(--cc-page-w)*1.3889)` with `min-height:0`.
- Verified in real `embed=preview` at 1440 and 390: before the fix the desktop back cover measured x=590, 520×361 (cover 520×722); after the fix both cover and back cover are 520×722 with the back cover at x=330 (same horizontal centre), stage 1040×722. At 390 both cover and back cover are 367×509 at x=12, no overflow, Console error 0. Page count still ends at `封底 / 12` on desktop and `12 / 12` on mobile.

## Deployment log — 2026-12-30 mobile edit mode catalogue pager
- Commit `619e0ba3` deployed as Worker `7.28.37` / Studio `8.54.37+74c9d0f0fc6f`; Worker version `543b6092-8b7d-4cb8-b5e9-b8a6ba4981d1`, rollback `596d49b8-a787-4bdb-8b1f-5ce3f66d3269`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_213224.sql` (139 INSERT rows, 117 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Shared `studio/renderer/runtime-style/catalogue-book-style.css` still had `@media(max-width:760px){.is-editing .cb-controls{display:none}}`, which hid the whole pager exactly in the phone editor. Removed that obsolete hiding rule so the existing prev/next, page counter and page-number input render there unchanged; regenerated `cascade-defaults.js` and `visitor-runtime.generated.js`.
- Verified at 390 in the mobile editor: controls now compute `display:flex`, rect x33 y504 w324 h56 inside the 390×574 preview (bottom sheet begins y574). Counter `3 / 12`; tapping next changes to `4 / 12`; the page-number input is visible at 64×44. Typing `12` + Enter moves to `12 / 12` (back cover). At 1440 the controls still show `2-3 / 12` before jump and `封底 / 12` after jumping to 12; Console error 0 in both widths.

## Deployment log — 2026-12-30 mobile edit ticket-platform CTA
- Commit `7ccd944f` deployed as Worker `7.28.38` / Studio `8.54.38+af9aa257f401`; Worker version `667d32ea-1248-46d9-92f9-e4385e786beb`, rollback `543b6092-8b7d-4cb8-b5e9-b8a6ba4981d1`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_215440.sql` (141 INSERT rows, 118 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Template 04's ticket page already emits the `设置购票链接 ↗` button (`cb-buy cb-buy-empty`) in edit mode, but the shared catalogue CSS only exposed it through `@media(min-width:821px){html.oe-edit .cb-buy-empty{display:inline-block}}`. Changed that to an unconditional `html.oe-edit .cb-buy-empty{display:inline-block}` so it also appears in the 390px editor. This is still edit-only; the visitor state is unchanged.
- Making it visible initially pushed the CTA to y485–529 while the pager overlays from y504, and the ticket page overflowed (`scrollHeight 555 > 509`). Compacted the mobile ticket-page spacing only at ≤560px: top/bottom padding 8/50 (from 18/64), page gap 8 (from 14), ticket gap 12 (from 16), CTA margin 0 and padding 8px 17px. Final 390 measurements: CTA x234 y455 w126 h44 (bottom 499), pager top 504 (5.1px clearance), page scroll 509/509 with no overflow. Desktop 1440 remains 520×722 with the CTA at 40px high and no scroll. A fixture with `ticketUrl` set renders the real `前往官方售票平台 ↗` anchor with the same layout. Console errors 0.

## Deployment log — 2026-12-30 template 04 sponsor logo shape
- Commit `59bfe51f` deployed as Worker `7.28.39` / Studio `8.54.39+dd3101434662`; Worker version `c3a5ecbe-93a3-4175-82a8-eaf44f55d3af`, rollback `667d32ea-1248-46d9-92f9-e4385e786beb`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_220009.sql` (141 INSERT rows, 118 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Before: `.cb-sponsor-logo` was 30×30 with 0 radius and its image used `object-fit:contain / max-height:30px`; the sponsor card itself got `border-radius:3px` from the paperStyle override group. With a real image fixture at 390 the logo measured 30×30 inside a 96×98 card.
- Changed template-04 presentation: logo is 64×64 with `border-radius:16px` and `object-fit:cover;max-height:none` (square fill, center crop for landscape logos); `.cb-thanks` gap is 8px; the card radius is now 16px (removed `.cb-sponsor` from the 3px paperStyle group and set 16px at the component rule in `bookPagesStyle.css`).
- Verified with a real image fixture: at 390 the card is 96×132, logo 64×64, both radii 16px, page 509/509; at 1440 the card is 96×132 and page 722/722. The 8-sponsor stress fixture still fits desktop (4 per row, two rows, 722/722); at 390 it lays out 3 per row and the page scrolls internally (571/509, overflow auto) without horizontal overflow. Console errors 0.

## Deployment log — 2026-12-30 template 04 sponsor four-column grid
- Commit `fc1f4247` deployed as Worker `7.28.40` / Studio `8.54.40+55caf62edc00`; Worker version `b1ebf75e-0f72-450f-8265-cd0c9ff3dc25`, rollback `c3a5ecbe-93a3-4175-82a8-eaf44f55d3af`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_220353.sql` (141 INSERT rows, 118 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Replaced the wrapping flex partner list (96px cards with 8px gap, which left a blank right side on desktop and only fit 3 cards per row on 390) with `.cb-thanks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}` in `bookPagesStyle.css`. At ≤560px the sponsor card uses `padding:8px 0` so the 64px logo still fits inside the 75px-wide column.
- Verified with 5- and 8-card fixtures using a real image. At 1440: 4 equal 110.703px columns, 10px gaps, cards 110.7×132, 5th card starts the second row; 8 cards make two rows and the page stays 722/722. At 390: 4 equal ~75.14px columns, 10px gaps, cards 75.1×132, logo 64×64 fully inside, 4 per row and 8 cards fit in two rows with page 509/509, no overflow. Console errors 0.

## Deployment log — 2026-12-30 template 04 sponsor logo crop aspect
- Commit `67f3760e` deployed as Worker `7.28.41` / Studio `8.54.41+31dbd04a3551`; Worker version `666055b5-d0c0-4bdb-a923-deb78192f33b`, rollback `b1ebf75e-0f72-450f-8265-cd0c9ff3dc25`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_221134.sql` (155 INSERT rows, 134 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- The shared sponsor-logo crop config (`imageSlotConfig`) is fixed 9:5 (`width:1080,height:600`), so `sponsors.N.logo` stores the 9:5 crop the organizer previewed. The previous square 64×64 container + `object-fit:cover` re-cropped it to a square, losing the edges of the crop preview. Changed `.cb-sponsor-logo` to fill the column width with `aspect-ratio:9/5`, `height:auto`, radius 12px, and the image to `object-fit:contain;max-height:none`.
- Verified with a real 9:5 (567×315) crop fixture at both widths and 5/8-card fixtures: 1440 logo 78.7×43.7 in a 110.7×111.7 card; 390 logo 71.1×39.5 in a 75.1×107.5 card; four equal columns with 10px gaps are kept, all 8 cards fit in two rows (page 722/722 and 509/509), logo aspect computed `9 / 5`, object-fit `contain`, Console errors 0.

## Deployment log — 2026-12-30 template 05 running-order text contrast
- Commit `d089e4bd` deployed as Worker `7.28.42` / Studio `8.54.42+7d1cb622076a`; Worker version `c72c244d-bfb4-4940-a15e-6c50ed31709b`, rollback `666055b5-d0c0-4bdb-a923-deb78192f33b`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_221606.sql` (161 INSERT rows, 136 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- The warmStage palette made the template 05 activities page light while `.live-running-order` still had `color:#fff` and `.live-running-no` still used `#ffffff55`; start times (`time strong`), schedule titles (`b`), and guest chips (which inherit via `.ls-site a{color:inherit}`) were therefore invisible on the light section. Changed the running-order color to `var(--ls-soft)` and the row number to `var(--ls-soft)` + `opacity:.35`; the same variables also keep the dark base theme readable.
- Verified at 1169, 1440 and 390 on the rendered schedule: before, 23 visible white text leaves per width (start times, titles, guest links and numbers); after, only the active `节目表` tab remains white on its `rgb(200,64,42)` red background. Row color is now `rgb(58,43,34)`; start time/title/guest link = same dark; number dark at .35 opacity. Console/page errors 0.

## Deployment log — 2026-12-30 05 programme tab mount fix
- Commit `a4872a7e` deployed as Worker `7.28.43` / Studio `8.54.43+87758420213c`; Worker version `81ca2b5b-3e26-43ba-86cf-103ef0d3d412`, rollback `c72c244d-bfb4-4940-a15e-6c50ed31709b`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_222135.sql` (161 INSERT rows, 136 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- The empty `企划详情 / 特别企划` tab is in the template 05 live-poster activities page, not template 04. Template 04 was moved to the page-flip catalogue at `037730ca` (2026-10-26), its old `supportedModules` had no schedule/activities module, and current 04 hides its activities page; 04 has no `节目表`/`企划详情` UI.
- In 05, `programmeSection` on the home page and the `activity-projects` fallback inside `#activities` both compete for the same name. `participation.js` used `document.querySelector('[data-oe-mount="activity-projects"]')`, so it filled only the home `现场活动` list and left the 企划详情 panel empty even though `state.participation` had 3 records. It now uses `#activities .activity-project-list` as the primary mount and copies into all matching programme mounts; mirror copies drop duplicate `id` attributes and the click bindings are attached to every copy.
- Verified at 1440 and 390: after clicking `企划详情`, the panel shows all 3 items (舞台表演 17:40, 嘉宾签售 19:40, 乐队演出 20:30) and home `#participation` still has 3; duplicate IDs 0, Console/page errors 0. 01 and all 8 template smoke checks: 05 detail 3, 01 detail 2, other lists unchanged; duplicate IDs 0 in all.

## Deployment log — 2026-12-30 correction: ticket artwork ratio and sponsor revert
- Commit `7080cf08` deployed as Worker `7.28.44` / Studio `8.54.44+f05ed4d1c0e7`; Worker version `6092754c-2dcb-432c-924c-bb4eb59178fa`, rollback `81ca2b5b-3e26-43ba-86cf-103ef0d3d412`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-30\d1-2026-12-30_222424.sql` (161 INSERT rows, 136 KB); schema 20, 3 applied, 0 pending; release wrapper and live verification passed.
- Correction to the previous misunderstanding: the `比例对不上` report referred to template 04's **ticket image**, not the sponsor logo. Reverted the erroneous sponsor presentation back to the 7.28.40 state: `.cb-sponsor-logo` is 64×64, radius 16px, image `object-fit:cover`; the four-column grid with 10px gaps is unchanged (verified logo 64×64 and card 110.7×132 at 1440, 75.1×132 at 390).
- Ticket config `tickets.N.image` crops at 1:1 (900×900), but the ticket card frame was 90×106 desktop / 72×86 mobile with `object-fit:cover`, so the square crop preview was cropped again to a portrait box. Changed `.cb-ticket-art` to 90×90 (mobile 72×72) and the image to `object-fit:contain`.
- Verified with a real 567×567 crop fixture at 1440 and 390: natural image 567×567, computed CSS art box 90×90 / 72×72, image fit `contain`; ticket cards remain 183.7px / 158px high, page 722/722 and 509/509, and the mobile ticket CTA keeps its 5.1px clearance above the pager. Console errors 0.

## Deployment log — 2026-12-31 correction: 05 ticket artwork ratio and 04 revert
- Commit `1d1113bf` deployed as Worker `7.28.45` / Studio `8.54.45+57b9b99f576b`; Worker version `aa10f372-da5c-41cb-a0bf-d104c8350f06`, rollback `6092754c-2dcb-432c-924c-bb4eb59178fa`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_084532.sql` (161 INSERT rows, 136 KB). The wrapper hit a Wrangler Windows `UV_HANDLE_CLOSING` / fetch failure after the backup, so the tested Worker was uploaded directly with `wrangler deploy --config wrangler.jsonc`; `/health` reported 7.28.45, schema 20 ready, and `deploy.ps1 -Step Verify` passed. No migration changed schema.
- Final correction: the `比例对不上` report was for template **05** ticket artwork, not 04 and not sponsors. Restored 04 ticket artwork to its previous 90×106 desktop / 72×86 mobile portrait frame with `object-fit:cover`; the sponsor square 64×64 (7.28.40 state) remains in place.
- 05 ticket art crop is 1:1 (`tickets.N.image`, 900×900). Its old `.live-pass .ticket-gift-image img` rule forced 120×90 (4:3, object-fit cover); at ≤620px it used width 100% / height 96px inside an 84px content box, also not square. Changed desktop to 120×120 (plus 120px wrapper) and mobile to width 100% / height auto / aspect-ratio 1:1 (84×84 rendered inside 96×96 wrapper), both `object-fit:contain`. The shared `liveStageTail.css` 05 rule was split from 06 so 06 stays on its original 120×90 rule.
- Verified with a 567×567 crop fixture: 05 at 1440 box/image 120×120 (`aspect-ratio:1/1`, fit contain), ticket row still 129.4px high; at 390 image 84×84 inside 96×96 box, ticket row 125.4px. 04 ticket art is back to 90×106 / 72×86 with cover and pages 722/722 and 509/509; sponsor still 64×64 cover. Console errors 0.

## Deployment log — 2026-12-31 05 企划详情 no-artwork cards full width
- Commit `ff4552ee` deployed as Worker `7.28.46` / Studio `8.54.46+7e1bef6d2c1e`; Worker version `aa905d29-8bd5-4428-9bf1-221d343b8ffb`, rollback `aa10f372-da5c-41cb-a0bf-d104c8350f06`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_145232.sql` (164 INSERT rows, 137 KB). The wrapper hit its Wrangler Windows assertion during `inspect-migrations` after the backup; the already-tested Worker was uploaded directly with `wrangler deploy` once Cloudflare API connectivity returned. Schema stayed 20 ready and `deploy.ps1 -Step Verify` passed.
- In 05's activities detail, `.live-activity` is a two-column grid (184px + 1fr). Cards with a visual put the copy in the 618px second column; cards without a visual hide `.live-activity-visual:empty` and the lone copy falls into the 184px first column. The collapse rule was scoped only to `.ls-programme-list` (the home list) and did not match `#activities .activity-project-list`. Changed the selector to `.ls-site .live-activity:has(.live-activity-visual:empty){grid-template-columns:minmax(0,1fr)}` so detail-page no-image cards use the whole row too.
- Verified 1440 with first participation having a 567×567 image and the other two having none: first card grid 184px + 618px, copy 618px, 1-line setlist; second/third cards now one 820px column with copy 820px and 1-line setlist (previously 184px copy and wrapped lines). At 390 the no-image cards use one 324px copy column (previously 184px). No-image card heights drop to 152px on desktop; Console errors 0.

## Deployment log — 2026-12-31 remove 05 schedule 企划详情 tab and duplicate block
- Commit `bd46df4f` deployed as Worker `7.28.47` / Studio `8.54.47+ac4f098c64ed`; Worker version `552eedf4-524b-4a42-b8d4-425af42e7173`, rollback `aa905d29-8bd5-4428-9bf1-221d343b8ffb`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_150319.sql` (164 INSERT rows, 137 KB); schema 20 ready; wrapper deploy and live verification passed.
- The 05 节目表 page duplicated the homepage 现场活动 content in a second tab. In `05-live-poster/body.js`, the `activitySection` output is post-processed to remove the `.activity-view-tabs` button group and the `data-activity-panel="programs"` 特别企划 panel. The schedule-only view is now the only panel (`.activity-switch-row` stays for multi-day filters and is hidden by `:has(.activity-day-tabs[hidden])` when there is only one day).
- Related-activity links (`data-activity-plan-id`) previously forced `setActivityView('programs')`. The editor and visitor handlers now take that legacy branch only when a programmes panel exists; in 05 the home links (`data-target-mode="home"`, `href="#participation"`) use the generic home-section scroll, landing on the existing `#participation` card. Verified by clicking a guest related link in embed preview: current page home, #participation at scroll top, target `participation-pa2` exists.
- Verified at 1440 and 390: `#activities [data-activity-view]` count 0, `[data-activity-panel="programs"]` count 0, only `RUNNING ORDER 当天节目` subhead remains, timeline visible, switch row display none; homepage 现场活动 still has 3 cards and their ids are restored. Console errors 0.

## Deployment log — 2026-12-31 05 mobile venue map white bands
- Commit `dfe1504c` deployed as Worker `7.28.48` / Studio `8.54.48+fcf48bcea3dc`; Worker version `843eebe3-295c-433c-acee-760f571ff006`, rollback `552eedf4-524b-4a42-b8d4-425af42e7173` (the wrapper could not read the prior live version at precheck time; rollback value was restored in `last-deploy.json` after live verification).
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_151820.sql` (164 INSERT rows, 137 KB); schema 20 ready; live verification passed.
- With a wide 553×305 map in the 390px layout, `.map-image-view`/img were 356×196.3 but `.ls-map-box` kept `min-height:220px`; the flex-centered image left 11.85px above and below. At 1440 the image height was 469.9 (>220), so the white bands only appeared on mobile.
- Changed the 05 base rule to remove `min-height` from `.ls-map-box` and apply it only to `.ls-map-box:not(.has-map)` (empty placeholder). Verified with the wide fixture: at 390 frame/box/view/img heights are 198.3/196.3/196.3/196.3 with no extra bands; at 553 and 1440 image boxes are unchanged; a synthetic empty `.ls-map-box` still measures 220px. Console errors 0.

## Deployment log — 2026-12-31 admin create-project local-storage quota recovery
- Commit `6586414b` deployed as Worker `7.28.49` / Studio `8.54.49+d17e75557dba`; Worker version `ca0e0fbf-6cdd-4a2a-8243-ff3a96d4a03d`, rollback `843eebe3-295c-433c-acee-760f571ff006`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_153235.sql` (170 INSERT rows, 147 KB). The wrapper hit its Wrangler Windows assertion during `inspect-db`; schema remained 20 ready and the tested Worker was uploaded directly with `wrangler deploy`. Final live verification passed.
- Root reproduced locally by filling localStorage with distinct keys until `QuotaExceededError`: submitting the create dialog then threw on `localStorage.setItem('onlyevent-admin-projects-v1', ...)` and the dialog stayed at `使用此模板创建` with no feedback. A clean incognito profile had no such state.
- `admin/app.js createProject` now catches storage quota errors, moves existing project/trash drafts from localStorage to the already-supported IndexedDB large-state store with `idbWrite` after verifying the read, removes only those migrated localStorage copies, and retries writing the project index; it uses the pre-attempt project list to avoid duplicating the new project when the first write fails. The submit button shows `正在创建…` while busy and is restored on failure. If space still cannot be freed, it shows an explicit Chinese alert that the data was not deleted and to export a backup / clear site storage before retrying instead of hanging silently.
- Verified normal template creation still navigates to studio. Verified the quota path with a fake 4MB old draft plus localStorage filled to 1-byte granularity: after submit, the old draft moved to IndexedDB (4,000,000 chars intact), its localStorage copy was gone, the project index contains the old project and exactly one new project, and the browser navigated to the new studio project. Verified the unrecoverable case (dummy storage, no project draft to move): alert appears with the clear message, dialog remains, button re-enabled. Console errors 0 in the recovery path.

## Deployment log — 2026-12-31 IndexedDB-primary project drafts
- Commit `dd733cab` deployed as Worker `7.28.50` / Studio `8.54.50+fae75df5304b`; Worker version `5379b2f1-ffa0-419e-b698-e4ba396c4b42`, rollback `ca0e0fbf-6cdd-4a2a-8243-ff3a96d4a03d`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_154557.sql` (170 INSERT rows, 147 KB); schema 20 ready; wrapper deploy and live verification passed.
- Applied the researched offline-first pattern: `writeProjectState` now writes project state to IndexedDB first (`idbWrite`) and removes the legacy localStorage state copy after a successful IDB transaction; localStorage is only a fallback if IndexedDB itself fails. `studio-save.js` uses the plain `已保存` status instead of the old local-storage-specific wording. Admin boot now runs `spillProjectDraftsToIdb()` for existing projects/trash, moving old localStorage drafts into IndexedDB without overwriting an existing newer IDB value; the previous quota-recovery path remains as a safety net and still preserves data.
- Verified: new project draft has no localStorage state key and has the matching IndexedDB state; editing `eventName` to `第二版活动名` wrote IDB, removed local state, and survived a reload with the new title. Verified legacy migration with a fake local draft plus `:dirty`/`:baseVersion` markers: local state removed, full state in IDB, pending version preserved. Console errors 0. Synced caches stay in IndexedDB for offline/recovery rather than being deleted.

## Deployment log — 2026-12-31 template 06 activity artwork placement
- Commit `1cb06440` deployed as Worker `7.28.51` / Studio `8.54.51+bb67482802d3`; Worker version `8b545e78-b403-446e-a2c1-afb4ff249dda`, rollback `5379b2f1-ffa0-419e-b698-e4ba396c4b42`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_155713.sql` (188 INSERT rows, 155 KB); schema 20 ready; wrapper deploy and live verification passed.
- Template 06 `.bl-activity-body` used `grid-template-columns:200px minmax(0,1fr)` with the visual first, so cards with artwork placed it on the left. Changed the desktop grid to `minmax(0,1fr) 200px` and assigned `.bl-activity-copy` to column 1 / `.bl-activity-visual` to column 2. The existing `:has(.bl-activity-visual:empty){grid-template-columns:1fr}` rule still makes no-image cards use one full-width text column. At `≤820px`, column/row assignments are reset to auto so the card keeps its original mobile order (image above text).
- Verified with a real participation image at 1440: image card grid `441px 200px` with copy x467 w441 and visual x926 w200; the two no-image cards remain single `659px` columns with copy 659px. At 390 the image card stacks at y58 before copy at y258 (unchanged order) and no-image cards use 314px columns. Console errors 0.

## Deployment log — 2026-12-31 template 06 mobile hero overlap/white-space fix
- Commit `cd4557f5` deployed as Worker `7.28.52` / Studio `8.54.52`; Worker version `ffc3555a-43a5-4c41-937b-a61000da05e8`, rollback `8b545e78-b403-446e-a2c1-afb4ff249dda`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_160330.sql` (188 INSERT rows, 155 KB); schema 20 ready; wrapper deploy and live verification passed.
- Root cause: the 06 `bandPalettes` rule for `.bl-bill .hero-art` capped the parent at `max-height:calc(100vh - 440px)` while the absolutely positioned `.kv` child keeps a 4:5 height from the parent's width. In a 390px mobile editor preview (frame viewport height 574), the parent became 240×134 while `.kv` stayed 240×300 and overflowed into `.hero-copy`, covering TODAY'S EVENT / LIVE HOUSE; the shrunken hero also left a large empty white band.
- Removed only `max-height:calc(100vh - 440px)` from that rule; kept the width clamp `min(100%,max(240px,calc(80vh - 352px)))`, `height:auto` and centering margins. Verified at 390: art and kv now both 247.3×305.8 (rect incl. rotation; CSS width 240), art bottom 328.9 / copy top 419.6, no overlap; copy bottom 703.1 / hero bottom 733.1 leaves only the existing 30px bottom padding. At 390 the copy previously started at 291.6 while kv extended to 328.9. At 1440 desktop unchanged (art 363.7×449.7). Also checked 582/768/820; Console error and pageerror 0.

## Deployment log — 2026-12-31 template 06 ticker desktop/mobile corner consistency
- Commit `4ee23693` deployed as Worker `7.28.53` / Studio `8.54.53`; Worker version `c0e41a92-93f7-4ffe-ac91-4e3ea4d365b9`, rollback `ffc3555a-43a5-4c41-937b-a61000da05e8`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_161001.sql` (188 INSERT rows, 155 KB); schema stayed 20 ready. The wrapper hit the Windows Wrangler UV_HANDLE_CLOSING assertion during inspect-db; uploaded directly with wrangler after confirming schema, then standard verify passed and the live Studio version updated to 8.54.53.
- Root cause was not the ticker CSS: both viewports computed `.ribbon` border-radius `0px`. On desktop editing below 1001px the outer `.canvas:not(.mobile)` has rounded top corners and `overflow:hidden`; the ticker starts at the top of `.bl-sheet`, so its top-right corner was clipped into a curve. Mobile rendered in a square-corner canvas, so both ends stayed square.
- `syncStudioIdentity` now mirrors the active template id onto the outer `<html data-studio-template>`; `studio/styles.css` adds a general top-level rule that removes only the canvas top-right radius for `06-band-live`. No ticker CSS was changed. Verified 06 desktop: top-right radius `0px` at 821/900/1000 (18px canvas)/1001/1440 (22px canvas), ticker `0px` in all; mobile 390 canvas remains `canvas mobile` radius `0px`; template 05 desktop canvas still full `22px` radius. Before the fix 06 desktop at 1440 had canvas radius 22px clipping the ticker top-right. Screenshot and console error 0 verified.

## Deployment log — 2026-12-31 template 06 desktop activity horizontal image layout
- Commit `4a80bc7a` deployed as Worker `7.28.54` / Studio `8.54.54+2e9f005e2014`; Worker version `7894ba8c-cb62-4d36-8497-6e20b321ec2a`, rollback `c0e41a92-93f7-4ffe-ac91-4e3ea4d365b9`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_161543.sql` (188 INSERT rows, 155 KB). Wrapper hit the Windows Wrangler UV_HANDLE_CLOSING assertion; schema was checked 20 ready and the tested Worker was uploaded directly. The first verification pass caught transient edge propagation (Worker reported 7.28.53 and robots check failed); re-read health showed 7.28.54 and the re-run of the standard verification passed.
- Previous layout put the screenshot column at right; the shared `.activity-feature-media` desktop rule gave the 200px column a fixed 300px image height (portrait), while mobile used one column with a 16:9 image. Changed 06 `.bl-activity-body` to one full-width column at all widths and removed the explicit column/row placements (DOM order is visual then copy); removed the now-redundant mobile column overrides. Scoped `#activities .activity-feature-media` / `img` 06 overrides set `height:auto`, `min-height:0`, `max-height:none`, `border:0`, `border-radius:0`, `aspect-ratio:16/9`, `object-fit:cover` so desktop mirrors mobile.
- Verified with a real participation image: at 1440 first card grid `659px`, visual/button/img all `659×370.7px`, image 16/9, copy below at y678.2 (image ends 660.2, 18px gap); at 390 first card `314px`, visual/button/img all `314×176.6px`, copy y619.6. No-image cards stay full width (`659px` desktop / `314px` mobile). Console error and pageerror 0.

## Deployment log — 2026-12-31 template 06 mobile single hero tape
- Commit `954bb69d` deployed as Worker `7.28.55` / Studio `8.54.55+0f036a3bb2b4`; Worker version `bd02a32c-a4de-4475-9ebd-71c2bd4e6f5d`, rollback `7894ba8c-cb62-4d36-8497-6e20b321ec2a`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_161936.sql` (188 INSERT rows, 155 KB); wrapper deploy and live verification passed.
- `runtimeTail.css` hid `.hero-art::before` only inside `@media(min-width:761px)`, so desktop showed only the top-right `::after` tape while phone showed both `::before` and `::after`. Moved the `::before{display:none}` rule outside that media block so it applies to all widths; no other tape/hero rule changed.
- Verified at 390: pseudo `::before` display `none`, `::after` display `block` top `-12px` right `-16px` 110×30 with the same rotation as desktop; 1440 unchanged. Screenshot confirms one top-right tape on both; pageerror and console error 0.

## Deployment log — 2026-12-31 template 07 true circular activity crop
- Commit `fcf5d16a` deployed as Worker `7.28.56` / Studio `8.54.56+57f32793a406`; Worker version `372a091a-438f-4696-bab2-18e95b22d31d`, rollback `bd02a32c-a4de-4475-9ebd-71c2bd4e6f5d`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_163120.sql` (196 INSERT rows, 166 KB); wrapper deploy succeeded. Its immediate verify briefly still read Worker 7.28.55 during propagation; after waiting, health 7.28.56 / Studio 8.54.56 and the repeated standard verification all passed.
- Root: `activityImageFormat('07-tea-party', false, 1440)` still returned a 4:5 crop while `imageShape` returned `circle`; the crop dialog set `data-crop-shape=circle` and masked a 4:5 with `border-radius:50%`, producing the oval "最终展示效果". In addition, appended 07 button rules were overridden by the shared ID selector `#activities .activity-feature-media` (fixed 300px height), measured button 240×300 instead of the intended 240×240.
- Fixed `editor-policy.activityImageFormat` so 07 desktop/mobile activity images are both `ratio:1`, width/height 1000, 1:1 label. Replaced the ineffective class-only overrides with scoped `#activities` selectors so the activity media button and img are truly 240×240, img `object-fit:cover`, button circular; removed the duplicated generic `.activity-feature-media` overrides. Existing featured-activity circles unchanged.
- Verified 1440 and 390: visual/button/img all 240×240, button border-radius 50%, img aspect 1/1; policy `activityImageFormat` desktop/mobile/featured all ratio1. Opened the actual crop dialog with an uploaded fixture: `data-crop-shape=circle`, label `裁剪框可移动 · 比例 1:1`, preview canvas 420×420 (CSS aspect 420/420, border-radius 50%), screenshot confirms a true circle. Console error and pageerror 0.

## Deployment log — 2026-12-31 template 07 real activity list and hidden featured cleanup
- Commit `3ebb58ba` deployed as Worker `7.28.57` / Studio `8.54.57+975a308faa3e`; Worker version `53587500-88f2-409c-b2ce-c31301db0e41`, rollback `372a091a-438f-4696-bab2-18e95b22d31d`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_164113.sql` (198 INSERT rows, 167 KB); wrapper deploy and live verification passed.
- Root: 07 had four real participation activities but its home “今天玩什么” rendered through a separate three-slot `featuredActivities` map. Clicking a home card in edit mode selected that hidden map (sidebar `活动精选`), not the matching `今天玩什么` entry. In the visitor handler a plan-card click called `resetActivityFilters()` but never `setView('programs')`, so it could stay on `日程` and fail to reveal the requested detail.
- Fixed 07 renderer to render all four `participation` entries directly with `data-oe-item="participation"` and real indices; removed the 07 `featuredActivities` starter data and normalize migration moves any legacy featured `image` onto the matching participation image (legacy cover preferred) then deletes `featuredActivities`; boot persists the migration to IndexedDB. Set 07 hiddenContent to include `featuredActivities`.
- Hidden featured lists in templates 03–06 were unused (home featured cards 0) yet each kept three default entries. Normalizer now removes `featuredActivities` for templates whose `hiddenContent` includes it, and boot persists that removal (verified for an existing 06 draft). 01/02/08 keep their active three-slot lists. Counts before: every template had 3 featured entries (07: 3 of 4 activities; 01/02/03/04: 2 activities; 05/06: 3; 08: 4). After: 07 and 03–06 have none; 01/02/08 still 3 each. 07 now shows all 4.
- Verified 07 fresh: state has no `featuredActivities`; four home cards in order 自由茶话/角色猜猜看/小卡交换/签名小卡抽选, each `data-oe-item=participation` with matching index/id; clicking the second opens sidebar 活动详情4 and inspector `活动 · 角色猜猜看`. Existing draft migration: legacy images map to p0/p1/p2 (legacy cover preferred over existing p0; existing p1 kept), stored featured removed. Visitor preview: after clicking second card active tab became 活动详情, programs panel hidden=false, page activities, target `#participation-pa2` reached; editor pageerror/console error 0.

## Deployment log — 2026-12-31 hidden module/data cleanup
- Commit `02ca3070` deployed as Worker `7.28.58` / Studio `8.54.58+ac0110419154`; Worker version `a5570026-d4ce-42b9-a5aa-54447b918e8d`, rollback `53587500-88f2-409c-b2ce-c31301db0e41`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_165646.sql` (198 INSERT rows, 167 KB); D1 schema stayed 20 ready. Wrapper's inspect-db failed; direct upload first hit an unreachable Cloudflare token-refresh endpoint, then after a short wait authentication recovered and the already-tested Worker uploaded directly. Live version check and the repeated standard verification passed.
- `ip-only-defaults` no longer defines `freewalk`/`itasha` data or module flags; normalizer deletes both legacy data objects and module flags from existing states across all templates, and removes `ribbonItems` when `modules.ribbon===false`. Boot detects these legacy fields and persists the cleanup into IndexedDB once (including existing drafts). Result: ribbonItems absent on 02/03/04/05/07/08 and retained as 4 on active 01/06; freewalk/itasha absent across all 8; verified by injecting legacy fields into an existing 03 draft and seeing all three removed after reload while `guests` stayed length 4.
- For 03/04, `guests` was removed from `studioPages.hidden` and `editor.removePageRows:['guests']` permanently removes the page row instead of hiding it; desktop and mobile both show no guest row. `state.guests` remains 4 entries and the disabled module guard remains false. No guest data was edited or deleted.
- Verified fresh and migrated states, all eight templates load with console error and pageerror 0. Other hidden page data that is still rendered inline (e.g. 05/06/07 participation/schedule) was left untouched.

## Deployment log — 2026-12-31 template 03/04 activity data removal
- Commit `0ec0fa91` deployed as Worker `7.28.59` / Studio `8.54.59`; Worker version `75a81a77-be79-4a9c-9bd9-f4dbeca6749b`, rollback `a5570026-d4ce-42b9-a5aa-54447b918e8d`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_170427.sql` (198 INSERT rows, 166 KB); wrapper deploy and live verification passed.
- 03/04 no longer carry guest/activity/schedule data: their starters delete the inherited `guests`, `participation`, `schedule` default arrays and delete the `modules.guests` / `modules.activities` flags; normalizer deletes the same legacy fields (plus both module flags) after the later normalization stages, so existing drafts lose them too. Boot detects these legacy fields and persists the deletion into IndexedDB. Removed `'activities'` from both templates' `studioPages.hidden` and added it with `'guests'` to `editor.removePageRows`, so both page rows are fully gone on desktop and mobile. Guest page data previously preserved is now intentionally deleted as approved.
- Verified fresh 03/04 state: `hasGuests/hasParticipation/hasSchedule/hasModGuests/hasModActivities` all false, zero guests/activities/schedule entries, no guest/activities page rows, console error and pageerror 0; 01/02/05/06/07/08 keep their data and page rows. Existing 03 draft injection with old arrays: after reload all three arrays and both module flags absent from IndexedDB; `booths` remained 3.

## Deployment log — 2026-12-31 template 07 home-context activity/guest selection
- Commit `274a384d` deployed as Worker `7.28.60` / Studio `8.54.60+a893846aeaf9`; Worker version `bd198bfc-c7bd-4c69-8396-66c8523fba26`, rollback `75a81a77-be79-4a9c-9bd9-f4dbeca6749b`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_202855.sql` (198 INSERT rows, 166 KB); wrapper deploy and live verification passed.
- Same `participation` data powers 07 home `今天玩什么` and the 活动 page's `活动详情`; same `guests` data powers home `同席的人` and the 嘉宾 page. They are two views, not duplicated stores. Root: `collectionStudioPageFor` mapped `participation` to `activities` and `guests` to `guests` regardless of current page, so clicking a home card navigated away from home. Staff `syncCanvasSelection` also used a guestHome-only fallback.
- When `currentPage==='home'`, `collectionStudioPageFor` now returns home for `participation`/`guests` when the template's homeContent includes that collection; `guestsPage` now uses the same `collectionStudioPageFor('guests')` decision. Explicit guestHome and existing 05/06 inline handling remain. This is scoped to the two home collections, so guide and other collections are unchanged.
- Verified 07: initial sidebar is 首页/基本信息; click the second home activity card → canvas title 首页, page nav home, active content `今天玩什么4`, inspector `活动 · 角色猜猜看`. Home guest card → canvas title 首页, page nav home, active content `同席的人2`, inspector `嘉宾 · 小夏`. From 活动 page, switching to 活动详情 and clicking an item keeps page title 活动 / active content 活动详情4; from 嘉宾 page clicking item keeps page title 嘉宾 / active content 嘉宾2. Console error and pageerror 0.

## Deployment log — 2026-12-31 template 07 venue map to standard 16:9
- Commit `09bcff66` deployed as Worker `7.28.61` / Studio `8.54.61+bdd2d27c028e`; Worker version `35ecc045-6da2-4c40-93aa-f451e742994c`, rollback `bd198bfc-c7bd-4c69-8396-66c8523fba26`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_203531.sql` (209 INSERT rows, 171 KB); wrapper deploy and live verification passed.
- Root: `venueMapImageFormat` had a 07-only special branch using `860/220` on desktop and `(viewportWidth-68)/220` on mobile, so the crop and uploaded map were very wide. Removed that branch so 07 falls through to the shared 16:9 format (`1600×900` crop); changed 07 `.tp-map-box` from `min-height:220px` to `min-height:0;aspect-ratio:16/9` so display no longer depends on the map image's natural ratio.
- Verified with a square image fixture forced into the 16:9 frame at 1440 and 390: 1440 `.tp-map-box` / `.map-image-view` / img all 860×483.8 ratio 1.778; 390 all 322×181.1 ratio 1.778; computed aspect 16/9, object-fit cover, min-height 0. Policy returns ratio 16:9, 1600×900 at both 1440 and 390; 05 format unchanged. Console error and pageerror 0. Old already-cropped wide maps keep the old file until re-cropped/re-uploaded.

## Deployment log — 2026-12-31 template 07 mobile notice spacing
- Commit `ace2ab89` deployed as Worker `7.28.62` / Studio `8.54.62+92e66a3547e5`; Worker version `4cf8f6b9-d4c0-4af4-b592-4fc6a43cf99d`, rollback `35ecc045-6da2-4c40-93aa-f451e742994c`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_210928.sql` (211 INSERT rows, 171 KB); wrapper deploy and live verification passed.
- Root: 07 mobile `.updates-strip` padding was `30px 20px 6px` while its `.head` had `margin-bottom:28px`, producing a 28px gap above the notice pills but only 6px below the last pill. Added `.tp-menu .updates-strip{padding-bottom:28px}` inside the existing `≤820px` rule only; desktop remains 40px/10px.
- Verified 390 and 820: `.head` bottom → list top gap 28px and list bottom → section bottom 28px (padding 30px 20px 28px); at 1440 unchanged gapTop 28 / gapBottom 10. Console error and pageerror 0. Screenshot confirms equal whitespace above and below the two pills.

## Deployment log — 2026-12-31 template 07 view-all button centering
- Commit `b64d2117` deployed as Worker `7.28.63` / Studio `8.54.63+7ef31f722616`; Worker version `7433903a-d116-4e8d-b829-6214b73e4a07`, rollback `4cf8f6b9-d4c0-4af4-b592-4fc6a43cf99d`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_211242.sql` (211 INSERT rows, 171 KB); wrapper deploy and live verification passed.
- `.featured-all-link` is horizontally centered via auto margins; vertically it had 24px above from `margin-top` but section bottom padding was 6px mobile / 10px desktop, and the pill's 4px bottom shadow made the bottom look tighter. Added `.tp-menu #participation{padding-bottom:28px}` so visual whitespace (including the 4px shadow) is 24px above and 24px below on both layouts.
- Verified 390: button centerX 195 = section centerX 195; gapAbove 24, gapBelowBorder 28, gapBelowShadow 24; 1440: centerX 590 = section centerX 590; same gaps. Console error and pageerror 0.

## Deployment log — 2026-12-31 template 07 guide nav button spacing
- Commit `a059e989` deployed as Worker `7.28.64` / Studio `8.54.64+ac952006c58e`; Worker version `015656f9-36d6-4f3c-a63f-d2159cf098ae`, rollback `7433903a-d116-4e8d-b829-6214b73e4a07`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_211830.sql` (211 INSERT rows, 171 KB); wrapper deploy and live verification passed.
- In 07's 怎么过来 traffic guide, the image follows the text card; shared guide CSS zeroed the button bottom margin at mobile (gap to image 0) and left 4px desktop. Added scoped `html[data-oe-template="07-tea-party"] #guide .tp-rule-card .guide-venue-nav.btn{margin-bottom:12px}` so the button has breathing room above the image.
- Verified with guide image fixture at 390 and 1440: button bottom 593.2 / image top 605.2 on mobile and 541.5 / 553.5 desktop → 12px gap both; computed margin bottom 12px. Console error and pageerror 0.

## Deployment log — 2026-12-31 template 08 direct support-activity cards
- Commit `5327060c` deployed as Worker `7.28.65` / Studio `8.54.65+ed45a6a3d20f`; Worker version `88bb2495-2bc9-459e-b245-a28dd637b202`, rollback `015656f9-36d6-4f3c-a63f-d2159cf098ae`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_213848.sql` (215 INSERT rows, 173 KB); wrapper deploy and live verification passed.
- Root: 08 still rendered its home 应援内容 cards from `featuredActivities`, so cards carried `data-oe-item="featuredActivities"` and clicking them opened the hidden 活动精选 manager even after the home-context routing fix. 08 had `featuredLimit:12` and a 6-entry starter seed while the normalizer forced 3 entries, and its homeContent includes participation labelled 应援内容.
- Extended the 07 direct-list branch to 08: home cards render all 4 real participation entries with matching ids/indices, normalizer migrates legacy selected slot images into the matching participation image and deletes `featuredActivities`, boot persists that cleanup, starter no longer seeds featured, removed `featuredLimit:12` and `hideAddCollections:['featuredActivities']` from 08. 01/02 keep their active three-slot lists; 07 remains direct.
- Verified 08 fresh: state has no featuredActivities; four cards 主题布置「星空教室」/祝福留言墙/赠品领取/一起唱生日歌 with data-oe-item participation and indices 0-3. Clicking second gives canvas title 首页, page nav home, active content 应援内容4, inspector 活动 · 祝福留言墙; sidebar no 活动精选. Existing draft migration: legacy images map to participation images and featured removed. All eight templates load with console/page errors 0.

## Deployment log — 2026-12-31 template 08 activity detail image-above-text
- Commit `72082177` deployed as Worker `7.28.66` / Studio `8.54.66+68006a394220`; Worker version `53205b10-effd-4d05-8ffe-257ef6b33d68`, rollback `88bb2495-2bc9-459e-b245-a28dd637b202`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_214757.sql` (230 INSERT rows, 179 KB); wrapper deploy and live verification passed.
- Applied the same layout operation as 06 (Worker version `7894ba8c-cb62-4d36-8497-6e20b321ec2a`) to 08's activity detail in `#activities` → `应援内容`: `.bd-activity` now one column at all widths, visual first; `.activity-feature-media` full-width and `height:auto`, its img `aspect-ratio:16/9;object-fit:cover;height:auto` with max/min-height reset. Removed the desktop-only `1fr 240px` override and visual/copy order swap. Kept 08's rounded image corners and the no-image full-width text rule.
- Before: 1440 card grid 772px + 240px, copy order1 left, image side 240×300 right. After: single-column 1034px content column; image/button 1034×581.6 (16:9) from y439 to1020.6, copy y1042.6 (22px gap). 390 remains 298×167.6 (16:9) with image above copy; no-image cards stay single-column with full 1034px copy. 820/821 cards both single-column, no console/page errors (all measured 0).

## Deployment log — 2026-12-31 simplified share dialog
- Commit `51e89e11` deployed as Worker `7.28.67` / Studio `8.54.67+378c7f4d3cb8`; Worker version `200bc076-1794-4e0e-962d-784696722ec0`, rollback `53205b10-effd-4d05-8ffe-257ef6b33d68`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_215339.sql` (230 INSERT rows, 179 KB); wrapper deploy and live verification passed.
- Removed from `shareDialogHtml`: the top `网站地址` section (URL text, 复制链接, 打开网站) and the `别人转发时的样子` section's heading + `.share-card` social preview. Kept `.item-fields` for 分享标题/分享描述, 分享封面 upload, 发给朋友的话, 搜索引擎, and published-state QR/platform links. Relocated the kept fields into the existing `share-block` without a heading. Removed now-dead `.share-url`/`.share-card*` CSS rules and mobile overrides, URL copy/open listeners, and the preview text-update listener. No remaining consumer references.
- Verified at 1440 and 390: dialog open, body sections are settings block (no h3) / 发给朋友的话 / 搜索引擎; no `.share-url`, no `.share-card`, no 网站地址 or 别人转发时的样子 text. Share title field remains and writing 独立测试分享标题 persisted to IndexedDB seo.ogTitle; share description/cover upload still present. Console/page errors 0. With a synthetic published URL, QR + 各平台的宣传链接 still render, address/preview do not.

## Deployment log — 2026-12-31 first-round fixes R1-02 and R1-03
- Commit `6afc5196` deployed as Worker `7.28.68` / Studio `8.54.68+d5096f9771fb`; Worker version `511dfd72-654e-4651-a5fb-8b8b774a8772`. The wrapper could not read the current live version before deploy and wrote an empty `previousVersion`; rollback target from the previous deployment record is `200bc076-1794-4e0e-962d-784696722ec0`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_230150.sql` (230 INSERT rows, 179 KB); live `/health` reports 7.28.68 / schema ready and `/studio/version.js` reports 8.54.68.
- R1-02: added `syncItemIdentity` inside the item inspector. On each `[data-key]` input and cleaned blur, update the inspector header title and the active `#contentListPanel [data-open-item="<index>"]` row's title/subtitle/search data from the same `contentManagerMeta[collection].item` source. A targeted `oe-inspector-title-change` event keeps the mobile `[data-mn-title]` in sync without broadening the inspector MutationObserver (which caused an observer loop in a first attempt and was reverted).
- R1-03: added mobile header buttons before 预览/发布: `[data-mn-undo]` and `[data-mn-redo]`, aria-labels 撤销/重做, 30×30 circles, disabled styling via `.mn-actions button:disabled`. Their disabled state mirrors desktop `#undoBtn/#redoBtn` via MutationObserver; clicks delegate to the desktop buttons. Undo/redo from a simple text field now calls `openFieldInspector(path)` after state restore so the visible `#fieldInput` value refreshes; item fields already re-open through their selection.
- Verified 08 desktop: after changing title to 星光布置, inspector header is `活动 · 星光布置`, row is `星光布置 / 一楼展区`, iframe has 星光布置, input value unchanged. 07 guide: title changes header/row, text changes subtitle. 08 mobile 390: title input changes mobile header/list immediately; undo restores `活动 · 主题布置「星空教室」` + field value + row, redo restores 星光布置. 01 mobile eventName: undo restores field value BILIBILI ONLY and redo restores the marker, state follows. 390 header order is 撤销|重做|预览|发布 (x=210/246/282/334, 30×30 for history) and at 320 title still fits with no document overflow. All 8 templates at 1440 and 390 load with Console/page errors 0 and mobile header order correct.

## Deployment log — 2026-12-31 first-round terminology fix R1-01
- Commit `e0be2686` deployed as Worker `7.28.69` / Studio `8.54.69+ef9a5d4770e5`; Worker version `d6e23f09-1113-40c9-819f-98451cb920f6`, rollback `511dfd72-654e-4651-a5fb-8b8b774a8772`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_230929.sql` (230 INSERT rows, 179 KB); wrapper deploy and live verification passed.
- Changed only UI wording: `heroTitleInspectorHtml` (single `eventName` mode) now labels its field 活动名称 and the inspector title `活动名称、图片与裁切` (travel template: `活动名称与主图`); 01's `heroTitleMode:'three-line'` keeps 第一行/第二行/第三行 and its `标题与主图` heading. Both `collectionMeta.participation.title` and `participationInspectorFields.title`, plus `collectionMeta.schedule.title`, now label the per-item `title` field 活动标题. `eventName` and `title` data paths and values unchanged.
- Verified: 02/05/06/07/08 show heading/field “活动名称…/活动名称” and sync path `eventName`; 01 remains three-line with no 活动名称 field. 08 desktop `活动名称` input edits state.eventName and canvas reflects it; 08 activity item and schedule item labels are 活动标题; 08 mobile main visual label is 活动名称 and item label is 活动标题. 0 console/page errors. The attempted helper note was removed because `.inspector-note{display:none}` is the established editor policy.

## Deployment log — 2026-12-31 second-round observation fixes R2-01…R2-04
- Commit `2626056b` deployed as Worker `7.28.70` / Studio `8.54.70+0959394d5854`; Worker version `172efc51-689c-4c68-b909-099471d9dd02`, rollback `d6e23f09-1113-40c9-819f-98451cb920f6`; pre-deploy D1 backup `C:\Users\32224\Documents\OnlyEvent-backups\2026-12-31\d1-2026-12-31_234502.sql` (230 INSERT rows, 179 KB). Wrapper live verification passed.
- R2-01: in 07's final mobile nav layer add `.tp-site .nav .brand a{display:block;width:fit-content;max-width:100%;height:44px;line-height:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`. Long eventName now clips to `星屑通信ONLY2027…` at 390 with no horizontal page scroll; normal short brand text remains centered and fits.
- R2-02/R2-04: phone top actions now use visible two-character labels 撤销/重做 (same style as 预览/发布) instead of arrow-only icons; compact pad/gap yields 4 equal 40px-wide buttons. `.mn-title b` allows two lines at 15px/1.22. 390 `活动名称、图片与裁切` displays fully; `应援内容 · 主题布置「星空教室」` wraps to two lines and is visible, `应援内容 · 星光布置` one line. At 320 a long item title still clips after two lines, documented residual. Disabled opacity raised .32→.42. Undo/redo still functional after label change.
- R2-03: `contentManagerMeta.participation.title` is now a getter fed by `pageContentItems(...).find(participation).label` for the current page; home 08 list header is「应援内容」not「活动」, 08 item inspector header is `应援内容 · ...`; dynamic across pages (activities page uses 活动详情). Manager and item-inspector titles stay synchronized after edits.
- Verified all 8 templates at 1440 and 390: load success, Console/pageerror 0; mobile header order is 撤销|重做|预览|发布. Undo restores item title text, field, list and header; redo restores. 08 390 header title width154, two-line height36.6; actions each40×30. No visible `活动名称` truncation at390.

## Deployment log — 2027-01-01 S06 invalid-image upload fix
- Commit `fa0fe6ad` deployed as Worker `7.28.71` / Studio `8.54.71+02889cb12c0f`; Worker version `3fae55b7-3e60-4ab1-801c-9e492f438a2a`, rollback `172efc51-689c-4c68-b909-099471d9dd02`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_004847.sql` (230 INSERT rows, 179 KB); wrapper live verification passed.
- Before: uploading a corrupt PNG to 07 hero opened `#imageCropDialog`, emitted Cropper warnings (`EncodingError` / crop preview failed) and showed no toast; heroImage stayed empty. After: `open()` sets the real crop image and awaits `img.decode()` before assigning cropContext/showModal. On failure it warns `[OnlyEvent image decode]`, runs `toast('图片无法读取，请选择其他图片')`, clears the img src, revokes the owned object URL, and returns without opening the dialog.
- Verified 07 desktop: corrupt file → dialog false, toast exact message, heroImage unchanged, Console error/pageerror 0 (one console warning from our intentional decode log); then valid PNG → dialog true, 0 errors. No half-open crop state.

## Deployment log — 2027-01-01 pending-autosave unload guard
- Commit `9ac3c5c2` deployed as Worker `7.28.72` / Studio `8.54.72+1b66f3708df6`; Worker version `1b3474f4-5c4a-4c43-b0d4-72bad82d40b3`, rollback `3fae55b7-3e60-4ab1-801c-9e492f438a2a`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_005606.sql` (230 INSERT rows, 179 KB); wrapper live verification passed.
- Before: editing 07 eventName then reloading at 0/30/80ms lost the value at 1440 and 390; at 150ms desktop saved but mobile still lost; 250ms+ both saved. Save state was 保存中… during 180ms debounce; no unload protection.
- After: `createSaveController` registers `beforeunload`; when `save.isSaved()` is false it calls `preventDefault()` and sets `returnValue`. 1440/390 immediate reload now shows beforeunload; dismissing keeps the edited value and it saves; a later clean reload has no extra prompt. All 8 templates x1440/390 smoke: 0 errors, no overflow, initial save status 已保存.

## Deployment log — 2027-01-01 inspector double-click ghost-click guard
- Commit `17ebc591` deployed as Worker `7.28.73` / Studio `8.54.73+51c8a0d3d011`; Worker version `680fff5f-3ee9-4ac7-87f0-e5a036c99e3f`, rollback `1b3474f4-5c4a-4c43-b0d4-72bad82d40b3`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_010213.sql` (230 INSERT rows, 179 KB); wrapper live verification passed. The wrapper's immediate first health read briefly showed 7.28.72; a second read after propagation returned 7.28.73 and studio version matched `8.54.73+51c8a0d3d011`.
- Before: in 07 guests manager selecting 小夏 and real-double-clicking the inspector Delete button deleted only g1 (guests=[g2]) but the second click landed on newly rendered g2's `签名小卡抽选` checkbox and removed g2 from `participation[3].guestIds` (was ["g2"], became []). Reproduced twice; single click did not. Root cause: after deleting an item the inspector rerenders another item at the same pointer position, so the second click of a double-click activates the new below-content control.
- Fix: in app after grabbing `inspector`, a capturing click listener records last target; when `event.detail>1 && event.target!==lastInspectorClickTarget`, preventDefault + stopImmediatePropagation. Single clicks/keyboard and normal double-click on the same target are unaffected.
- After: real dblclick delete -> guests=[g2], participation[3].guestIds=["g2"], 0 errors; single-click deletion same. 8 templates x1440/390 smoke: 16/16 pass, no errors/overflow, initial status saved.

## Deployment log — 2027-01-01 undo/redo inspector display sync
- Commit `aee671fd` deployed as Worker `7.28.74` / Studio `8.54.74+7c14a2474685`; Worker version `6e15c057-9e0c-4b2c-8087-c64fc783e3f3`, rollback `680fff5f-3ee9-4ac7-87f0-e5a036c99e3f`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_012138.sql` (230 INSERT rows, 179 KB); wrapper first read still returned Worker 7.28.73 / Studio .73; after a few seconds confirmed /health 7.28.74 and /studio/version.js `8.54.74+7c14a2474685`.
- Found by blind test 05 mobile: editing 主视觉 activity name then clicking undo changed IndexedDB/state and canvas to BILIBILI ONLY but the inspector input still showed 舞台星夜2027; redo left input visually unchanged. R1-03 only refreshed `#fieldInput`; 05 uses regular `input[data-sync-path]`.
- Fix: in `studio-history-restore.js` after replace(next), sync every `#inspector [data-sync-path]` input to the new state (checkbox checked, other value string).
- Verified: 05 mobile undo → input/state/canvas all BILIBILI ONLY, redo → all 舞台星夜2027, 0 errors; 05 desktop hero inspector same; 08 mobile item `data-key=title` undo/redo still passes; 8 templates x1440/390 smoke 16/16, no errors/overflow.

## Deployment log — 2027-01-01 desktop undo/redo accessible names
- Commit `527ac208` deployed as Worker `7.28.75` / Studio `8.54.75+c3fd14347ebb`; Worker version `aaeea728-a7fa-44c7-888e-7ee9c07d8bda`, rollback `6e15c057-9e0c-4b2c-8087-c64fc783e3f3`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_014805.sql` (230 INSERT rows, 179 KB); wrapper live verification passed.
- Before: 07 desktop AX tree listed `undoBtn`/`redoBtn` accessible names as the arrow glyphs ↶/↷ (visible text beats title), not 撤销/重做.
- Fix: add explicit aria-label="撤销"/"重做" to `studio/index.html` desktop buttons; visual glyphs/layout unchanged.
- After: AX tree on all eight templates shows 撤销 for undo; zero interactive roles with empty accessible names across 50/49/41/41/41/42/47/47 nodes; zero console/page errors in prior smoke. This only checks names, not full screen-reader journey or contrast.

## Deployment log — 2027-01-01 usability slice 1 (keyboard focus + mobile touch/preview)
- Commits `97df481e` (image inspector keyboard focus), `7c430556` (mobile touch targets + in-page preview/edit toggle + hint), `c51fc797` (7.28.76/8.54.76 versions) deployed as Worker `7.28.76` / Studio `8.54.76+31d5ca9b3d9e`; Worker version `e4a1f22e-4cd3-4615-82ae-3a8d660b3351`, rollback `aaeea728-a7fa-44c7-888e-7ee9c07d8bda`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_075242.sql` (233 INSERT rows, 179 KB); wrapper verification passed.
- Keyboard: 07 hero opens focus in 活动名称 → Tab1 上传; 01 opens heroTitle1 → Tab3 上传; 03 横幅/04 封面 open focus directly on upload (0 Tab); Enter opens filechooser, Esc returns focus to upload. Image inspector paths focus replace/remove button.
- Mobile: 390 all8 head buttons min 44×44 (47 wide etc slight), gap8, no overflow, 0 errors. 07 preview toggle enters in-page preview, viewbar "返回编辑" returns to pages. Hints visible. Remaining product title/terms/temp-add/320/twin work not in this slice.
- Production test account `test` login succeeded (admin shows 0 projects); only read-only inspection, no production project created or modified.

## Deployment log — 2027-01-01 title ownership + terminology (.77)
- Commit `984a4158` (title fields, heroTitle inheritance/restore, projectName/brandName, unified editor labels), `709d4fc2` (version + generated visitor runtime) deployed as Worker `7.28.77` / Studio `8.54.77`; Worker version `f84d7f3d-8311-4278-b940-934fa3a71acb`, rollback `e4a1f22e-4cd3-4615-82ae-3a8d660b3351`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_080707.sql` (236 INSERT rows, 180 KB); wrapper schema/live verification passed.
- Verified in Chromium: 01 derivation BILI/BILI/ONLY, eventName rename → 星野通信/ONLY/2027, first-line custom hydration preserves other lines, rename does not overwrite, reset reverts to derived; 08 h1 custom/reset/brand independent; 05 canvas inline edit updates heroTitle only; projectName updates Studio identity across reload; all8 activity-name inherit display; 0 console errors. See `docs/acceptance-product-rules-077-078.md`.

## Deployment log — 2027-01-01 independent hero images + draft add + long title handling (.78)
- Commit `425508a6` (hero/mobile fields no longer auto-copy, restore-desktop UI, draft new-item forms, 02/05/07 mobile title wrapping, top-bar disclosure), `82f6275d` version bump deployed as Worker `7.28.78` / Studio `8.54.78+fb1f820f258d`; Worker version `02f13ab1-93db-42e5-9a9d-969df33b04ab`, rollback `f84d7f3d-8311-4278-b940-934fa3a71acb`.
- Pre-deploy D1 backup: `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_081911.sql` (236 INSERT rows, 180 KB); wrapper passed health/schema (20/ready)/admin/guest checks.
- Hero lifecycle on 08 real PNG uploads via filechooser + cropper: desktop A only hero; mobile B only mobile; distinct hashes; restore clears mobile → desktop fallback; desktop remove leaves mobile B; mobile remove clears mobile → desktop fallback. CSS vars showed desktop/mobile display values matched. 0 errors.
- Draft add: guests/participation/booths/products via real UI; empty submit error and unchanged counts; cancel dialog gone and counts unchanged; valid create only then adds, no placeholder stored; guest autosave continues; new booth products=[]; product added to selected booth. 0 errors.
- 320 visitor titles after CSS fixes: 02 200×32 two lines; 05 288×139 four lines; 07 156×115 four lines; document width 320 for all; other templates retained wrapping; mobile top title tap expands 36px column into 300px overlay, aria/title full; final all8 × 1440/390 smoke 16 cases 0 issues. Full account lifecycle/publish/export still unverified this round.

## Deployment log — 2027-01-01 remove mobile page edit hint (.79)
- User explicitly requested deletion of hint image3 "点按页面，展开可编辑内容". Commit `367cc634` deletes the `.mn-pages-hint` DOM insertion in `studio/mobile/mobile-native.js` and its CSS rule; no other consumers.
- Deployed as Worker `7.28.79` / Studio `8.54.79+962cb30d83c5`; Worker version `c59b8471-dc57-4fe3-abdb-2b68c15bfdeb`, rollback `02f13ab1-93db-42e5-9a9d-969df33b04ab`; pre-deploy D1 backup `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_085407.sql` (244 INSERT rows, 192 KB); wrapper checks passed.
- Verified local390 and production390 Chromium: hint element count0, hint text absent, `#mNativeApp` visible, top buttons ≥44, no horizontal overflow, 0 console/page errors.

## Deployment log — 2027-01-01 dock 08 mobile navigation under sticky header (.80)
- User feedback: 08 four-item nav (首页/安排/协力/须知) did not stick while scrolling; brand wordmark itself was sticky. Root cause: mobile-dock was after `<main>` static at page end for <=760, block at761–820.
- Commit `4d5f5cca` moves the single `.mobile-dock` into sticky `<header class="nav">` after `.wrap` in `studio/templates/08-birthday/body.js`; CSS uses <=820 flex four-way layout and >820 hides dock; template style generator updated `generated.js`.
- Deployed as Worker `7.28.80` / Studio `8.54.80+bf8db5cffc4c`; Worker version `046963b2-bd7a-4257-9246-133592e2245d`, rollback `c59b8471-dc57-4fe3-abdb-2b68c15bfdeb`; pre-deploy D1 backup `C:\Users\32224\Documents\OnlyEvent-backups\2027-01-01\d1-2027-01-01_090315.sql` (244 INSERT rows, 192 KB).
- Local + production390 preview at scrollY1353: header sticky top0 height134; wordmark wrap top16–74; dock parentHEADER top74–122 h48 w390; document scrollWidth390; no errors. 564/768/820 pass; 821/1440 dock display none, original desktop links visible. Local links clicked: home/activities/guests/guide route correctly; production click 安排 → page activities, activitiesTop194 > headerBottom134; zero console errors.

## Deployment log — 2027-01-01 cloud projectName persistence (.81/.82)
- Full-acceptance testing found server `persistConfig` named projects by `cfg.eventName`, overwriting independent projectName. Commit `aa00da41` changes Worker name priority to `cfg.projectName||cfg.eventName||p.name`, and duplicatePlan sets projectName=name. Deployed .81 as Worker version `6926ce36-aac3-4d20-bf13-1e84425b1149`; schema20.
- Node24.16.0 on Windows crashed with `Assertion failed !(handle->flags & UV_HANDLE_CLOSING)` during several wrapper child steps; bundled Node24.22.3 successfully ran read-only inspect and official `database.mjs release --config ./wrangler.jsonc --apply` (no migrations pending; Worker uploaded). Backups made by failed/retried wrappers: `d1-2027-01-01_102952.sql`, `_103026.sql`, `_103101.sql`, `_103210.sql`.
- Follow-up bug: client admin duplicate set copied state eventName but not projectName. Commit `c9218923` adds `projectName:name`; `.82` wrapper with bundled Node PATH passed and live verified Worker 7.28.82 / Studio 8.54.82; predeploy backup `d1-2027-01-01_103511.sql`.
- Production regression: original projectName changed via UI → PUT /api/config 200 → admin card shows independent projectName across fresh login. Duplicated cloud project `prj_e333…` via real card: eventName/projectName both “test验收-项目名独立验证 - 副本”, brandName retained source; change projectName only to `test验收-副本独立项目名` persisted and fresh-login server list reflected it while eventName unchanged. 0 errors.

## Deployment log — 2027-01-01 signup/question admin stale-response guard (.83)
- Full-acceptance UI testing found concurrent `loadSignups` calls after quick select/refresh: old response later rewrote root.innerHTML and erased rendered `.signup-detail`. Similar loadAsk race existed. Commit `960f3fc6` adds module-level serial guards; only latest awaited load may write DOM/message/checkbox; entry reloads only if current. Outer predicate named `isCurrent` to avoid rendering page-number `current`.
- Deployed as Worker `7.28.83` / Studio `8.54.83`; Worker version `96a89f30-5ba1-4685-8c05-37c350a36855`, rollback `d4e2843f-3845-43e0-bb1a-d9dfea006fa2`; pre-deploy D1 backup `d1-2027-01-01_105527.sql`.
- Deterministic regression: delay original-project signups request 4s, switch to no-form copy (new response shows empty); stale original response late does not alter copy selection/empty state. Natural paced select+view shows the1 entry; approve→已通过，summary1/0/1; CSV export BOM rows correct. 0 errors.

## Deployment log — 2027-01-01 image-bearing editable archive import fixes (.84–.86)
- `.84` commit `5c725857`: remove fuzzy `templateId/name/updatedAt` dedupe keys in `admin/project-list.js`; keep stable cloudProjectId/localProjectId/id only. Real archive import wrote8 then renderProjectList/writeProjects cut back to4 because restored copies shared metadata. Worker `7.28.84`, version `09344436-7312-49a9-9571-7eca618320a5`, D1 backup `d1-2027-01-01_114234.sql`.
- `.85` commit `5f840041`: pass `uploadImage: uploadCloudImage` into createProjectSync in `admin/app.js`, so imported inline data images are re-uploaded/replaced instead of saved as base64. Worker `7.28.85`, version `c7cc48bd-f187-40a7-896e-c5793ef3238c`, backup `d1-2027-01-01_114541.sql`.
- `.86` commit `cb08cf4b`: CSP blocked `fetch(data:image…)` in replaceInlineImages; add `inlineImageBlob` (atob/Uint8Array or decodeURIComponent) and stop network fetch. Worker `7.28.86`, version `a48e27d7-fe59-4f8f-a520-5185cfd81a22`, rollback c7cc48bd…, backup `d1-2027-01-01_120038.sql`.
- Final real regression on same79,610-byte ZIP: import4 restored+1 embedded image→8 local cards; reload→4 POST projects,1 POST upload,4 PUT config; image hero becomes https://onlyevent.cn/media/uploads/usr_e836…/342ac2ca….webp, GET200 image/webp3492 bytes with sha256 equal to archive embedded file; 0warning/pageerror. Cleaned new4 remote and local metadata, active original4 remains. Full record `docs/acceptance-image-archive-084-086.md`.

## Deployment log — 2027-01-01 undo-restored hero image inspector (.87)
- Real `.86` test upload→remove→undo: cloud state restored hero URL but inspector still showed 尚未设置主图/+上传 and no remove button; reopen Studio displayed correct image panel. Root cause: studio-history-restore.restore only synced `[data-sync-path]` inputs and reopened field/collection inspectors, not image panel.
- `.87` commit `c2079749`: after state restore, if `#inspector [data-hero-image]`, call existing `openFieldInspector('heroImage')` (handles bannerOnly/hero routing). Worker `7.28.87`/Studio `8.54.87`, Worker version `8b48380e-dc4e-4d8a-b8ef-f0576deaa8ff`, rollback `a48e27d7-fe59-4f8f-a520-5185cfd81a22`, backup `d1-2027-01-01_122612.sql`.
- `.87` return: upload new webp dc1c4fb8… → remove empties hero → undo restores same URL and inspector now shows remove control; remove again → hero empty, save云端已同步, 0 errors. Original public site never republished for this test so remains hero-less.

## Deployment log — 2027-01-01 undo-restored venue map inspector (.88)
- `.87` regression found same stale inspector on venue map: upload `oe-red.png`→ crop→cloud venueMap.image 39d95640… webp; remove→empty; undo→cloud URL restored but inspector still显示＋上传/#replaceImage with no #removeImage. `.87` only handled [data-hero-image]; map panel is `#addMoreMap` opened via openImageInspector('venueMap.image').
- `.88` commit `aa6dbfa1`: pass openImageInspector into bindHistoryRestore and if current inspector has #addMoreMap, reopen venueMap.image after state restore. Worker7.28.88/Studio8.54.88, version80fd4bf5-8434-4eb6-b2b1-116d0740d257, rollback8b48380e…, backup d1-2027-01-01_123552.sql.
- `.88` regression: remove→cloud empty; undo→same map URL restored and inspector shows removeImage/addMoreMap; remove again→empty, save云端已同步,0errors. Original map left empty, public site not republished for test.

## Deployment log — 2027-01-01 generic last-image inspector undo refresh (.89)
- `.89` commit `336ae130`: collect last open image path in createCollectionMediaActions.openImageInspector; pass getter to bindHistoryRestore. For current #replaceImage panels after undo, reopen via openImageInspector(currentImageInspectorPath()); keep hero data-hero-image branch. This replaces map-only special case with generic path handling for common image inspector.
- Worker7.28.89/Studio8.54.89, version e3eefc4e-dd78-4cdc-b86e-bb1e4308c0f4, rollback80fd4bf5…, backup d1-2027-01-01_123937.sql.
- Regression: map upload7c978a1c…→remove→undo restores URL and inspector shows #removeImage/#addMoreMap via tracked path; cleanup removes map back to empty, save synced,0errors. Other common image slot types not individually UI-tested.

## Deployment log — 2027-01-01 corrupt PNG decode error localization (.90)
- `.89` test broken.png (PNG signature + malformed IHDR) in open collect form: no upload request, but UI showed raw English `The source image could not be decoded.`. Source: createImageBitmap decode error passed through uploadPublicFormImage.
- `.90` commit `0546eced` in studio/shared/public-form-image.js catches only decode-ish messages and displays 图片已损坏或无法解码，请换一张图片; other validation errors unchanged. Worker7.28.90/Studio8.54.90, version07196940-13cb-4ec7-8a97-6458d87bbebd, rollback e3eefc4e…, backup d1-2027-01-01_133156.sql.
- Regression: broken PNG→Chinese message,0 requests/no console errors; valid oe-red.png still 201; collection restored closed entries3.

## Deployment log — 2027-01-01 direct image replace and failed-upload preservation (.91–.92)
- `.91` commit `0f75d5dc`: mediaFieldHtml now emits direct 更换图片 button for existing image (same upload attr/listeners + `.media-action-replace`), stripMediaActions allowlists it, CSS neutral pill. Worker `7.28.91` version `26a07937-c4b4-4474-8dc4-f3d45baec445`, D1 backup `d1-2027-01-01_163845.sql`. Real hero test: cancel picker/cancel crop keep original, green replace only desktop URL changes/mobile fixed, undo restores old desktop URL + thumb.
- `.91` failure regression found upload abort falls back to blobToDataUrl and replaces hero with 7,387-char data URL. `.92` commit `215c8d1c` rethrows upload error when cloudAvailable so cropper aborts before setDeep; toast "图片上传失败，原图未更改，请稍后重试" (apply-level message裁剪失败，请重试), original unchanged. Worker `7.28.92` version `8ba1f58c-43c9-499f-a5b0-a1227fbc1acd`, rollback `26a07937…`, backup `d1-2027-01-01_164350.sql`. First .92 deploy failed wrangler fetch, Worker stayed .91; retry succeeded.
- `.92` abort regression: hero desktop/mobile URLs and img thumb unchanged, no data URL, controls usable after cancel dialog, pageerror0. Test temporary red/blue hero images remain on original for next re-crop round; must clean before freeze.

## Deployment log — 2027-01-01 template 02 lightweight scroll cue (.93)
- Baseline pre-change edit preview 1180×1049: `.trip-hero` h1049=100svh, facts y1049; hero only full-bleed `.kv`, confirming deliberate design. `.93` commit `fd722e3b`: home.js native button `.trip-scroll-cue[data-trip-scroll-cue]`「向下浏览 ↓」(aria-label); qa-base.css template-prefixed override hero height `calc(100svh - clamp(24px,4svh,42px))` keeping min-height580 and unchanged full-bleed KV; neutral 99×44 pill bottom20, arrow bounce disabled under reduced-motion; visitor/entry.js adds click -> `.trip-event-facts`.scrollIntoView and window scroll>0 -> is-hidden, via addListener cleanup.
- Worker7.28.93/Studio8.54.93 version98749b16-29fb-4f50-bee9-771ebecf66c3, rollback8ba1f58c…, backup d1-2027-01-01_165700.sql. Note local Studio preview `/preview?...` 404 is B12 and deferred to round5; tested actual visitor via local `/studio/preview.html?template=02-scrapbook&project=default` where `__oePreviewRuntime` true.
- Real visitor preview after skipping loader: desktop1440 iframe848→hero814/facts814/cue99×44 at y750, click→scrollY814/facts y0/cue is-hidden opacity0, back top still hidden. Mobile390 iframe792→hero760.312/facts760/cue99×44 at y696, click→scrollY760/cue hidden, overflow0. 0pageerror. Template01 cue count0. Initial default preview debug uses edit-mode iframe that does not run visitor runtime (not a failure).

## Deployment log — 2027-01-01 schedule DAY display fallback (.94–.95)
- `.94` commit `28fd3ce1`: shared scheduleDayLabel(item,index) returns trimmed real day or DAY n without writing back; collections main schedule/timetable mirror, participation linked meta use it; normalize keeps missing/nonstring day as empty (not 'DAY 1'); item inspector schedule day placeholder passes collection/index. Worker7.28.94 version6cdbd372-a8d0-4683-b5f8-32e2c139a018, rollback98749b16…, backup d1-2027-01-01_170016.sql.
- Real production Studio on original (all four baseline days literal 'DAY 1'): clearing row0→cloud raw "" displayed DAY1; clearing row1→cloud"" displayed DAY2, tabs DAY1/DAY2; filling row0 5月1日 displayed date tabs; clearing back returned DAY1. Found `.94` stale placeholder "留空时自动显示 5月1日" after clearing date until reopen.
- `.95` commit `9d2420bc`: separate scheduleDayFallback(index) used by placeholder always "留空时自动显示 DAY n", never current value; regression placeholder immediate DAY1 after clearing May1. Worker7.28.95 version050ddd47-d122-4708-9608-9dd67e1e56ce, rollback6cdbd372…, backup d1-2027-01-01_170813.sql. First .95 deploy failed at read-only inspect-db without upload; retry after30s passed. Real UI pageerror0; state finally restored original four DAY1 via API then Studio PUT /api/sites200 card已发布.
- Not E2E exercised this round: 08-only timetable mirror and linked participation meta (no link in original); both use shared helper, syntax checked.

## Deployment log — 2027-01-01 zoomed laptop acceptance + Studio canvas collapse fix (.96)
- Acceptance at physical1366×768 native and CDP equivalent CSS viewport/DPR for125% (1092×614,dpr1.25) and150% (910×512,dpr1.5). Actual Chrome menu/keyboard zoom unavailable in automation (keyboard shortcuts no effect; temp tabs.setZoom extension not loaded), explicitly not claimed. Playwright page.screenshot reset raw CDP metrics and produced identical files; switched to CDP Page.captureScreenshot and verified distinct hashes/metrics retained.
- Admin final .96 passes all three: overflowX0,30 controls none horizontal offscreen, project card widths344/260/316 with responsive reflow,0pageerror. Public site: header73/hero720/controls19 none offscreen,0pageerror; raw body scrollWidth +80 from animated ribbon/orbit but root/body overflow-x clip and scrollTo(999) leaves scrollX0.
- Studio .95 defect: at1092 &910 widths `liveFrame` height0 (inline height1px scale.479661/.325424), canvas-stage0, canvas-wrap h42, inspector computed relative x-10 over blank middle. Cause: `.studio-shell>.inspector` specificity0,2 position:relative;height:100% beats @media max1180 `.inspector`fixed (0,1), leaving inspector in two-column grid and collapsing canvas. `.96` commit `d6d216ab` raises existing tablet rule to `.studio-shell>.inspector` (same specificity later wins); later coarse short-landscape rule also raised equally. Worker7.28.96 versiondd148d9c-6ce4-4419-bb0b-c631c8193685, rollback050ddd47…, backup d1-2027-01-01_172143.sql after transient inspect-db/backup network failures were retried safely.
- .96 production Studio original: 100 frame770×618/inspector x1056w310;125 frame566×464/inspector fixed x796w286h530;150 frame384×362/inspectorx614w286h428;overflowX0/pageerror0; raw screenshots inspected show nav+canvas+inspector intact. Test account cloud config version unchanged. Local fixed screenshot also shows full canvas at scale.479661/.325424.

## Deployment log — 2027-01-01 eight-template final smoke + inline guest navigation fix (.97)
- Waited visitor `.ready` before measuring8 templates desktop1366×768/mobile390×844. All 16 initial pages: templateId matches, docW=innerWidth, actual horizontal scroll attempt leaves scrollX0, visible imgs0/broken0,0pageerror. Only console404: first local preview tab `/favicon.ico` (console location/CDP/resource timing all same); not product. Mobile02 offscreen quick-cards sit in intentional overflow-x:auto scroll rail (clientWidth390/scrollWidth1232, scrollLeft0→842 after horizontal scroll), document not overflowing.
- Template04 catalogue loaded async after ready: rootLen1764, cover/12. Desktop click cover→"2-3 / 12" pages[1,2], NEWS/CONTENTS; ArrowRight→"4-5 / 12" pages[3,4] admission content. Mobile next control44×44→"1 / 12" to "2 / 12", class is-single. 0errors. 06 actual update link moves #activities top1154→0 while window.scrollY remains0 (internal scroller), not failure.
- Defect .96: template05/06 timetable guest name links `a[data-guest-id]` invoke `show("guests")` before inline navigation branch. Both inlineNavigation:true but guestHome unset; navigation.show only maps guests to home when guestHome true (only02 had true). Result page=guests, no visible home/back/close;05 controls only6 news/activity/external links,06 only3, Escape no effect. User trapped except browser back/reload.
- `.97` commit `68eaae2b`: in studio/visitor/entry.js guestJump only calls show("guests") when NOT inline capability; inline templates scroll nextFrame to existing `#guest-<id>` in home-guests without changing page. Did not enable guestHome because it also gates editor/export/home-motion. Other pre-inline branches audited: no explore/spotlight/boothJump/activityIndex on05/06;05 programs panel absent so activityPlan falls inline home section;06 activities in homeSections coerced to home. Worker7.28.97 version9e987e37-107c-4295-a4b0-06e34c2f4702, rollback dd148d9c…, backup d1-2027-01-01_173558.sql; first deploy passed.
- `.97` local:05 guest click y3404→2502,page stayshome,#guest-g4 top0;06 before target top2105→after0,pagehome(window y0 internal). Production `/preview`05 same home y2502 targettop0,06 targettop0,0pageerror. Other templates default have no visible data-guest-id links; code path gated to inline capability. Also verified08 local mirror:5 day values生日当天/placeholdersDAY1..5; clear first2 → mirror h3 DAY1,DAY2,生日当天 rows5, no pageerror.
