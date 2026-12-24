# 54A/54B Observability and running-cost static audit (2026-12-24)

Scope: source-level review only. No production metrics/logs were available and
no new logging or telemetry was added.

## Existing observability signals

- Studio version shown in editor (`STUDIO_VERSION=8.53.58`) and applied from
  `studio/version.js`.
- Worker version returned by `/health` and `/api/health` (`APP_VERSION=7.27.0`).
- `/admin/` responses set `x-onlyevent-version`; published site responses set
  `x-onlyevent-site`.
- Publication maintenance failures log specific warnings:
  `[publish] history trim failed after commit`,
  `[publish] cache purge failed after commit`.
- Unhandled Worker errors log `[unhandled]` with path/method/message/stack.
- Media cleanup logs `[media] release failed`, `[media] check recovery copy`,
  `[media] missing retained page`; tests commonly stub these warnings.

## Gaps

- No consistent request/correlation id attached to Worker logs or client
  reports; cannot trace one user action through Worker -> D1 -> R2.
- No deploy/build commit id exposed alongside app version; version is a manual
  string in `core/version.js` / `studio/version.js`.
- No structured per-request status/duration logs or persisted error reporting.
- No documented client error report bundle contents; current diagnosis still
  relies on reproduction/screenshots for many issues.
- Logs may include raw error objects/SQL failures; production PII/log redaction
  was not verified.

## Static request-cost observations (not measured billing)

- `/health`, `/api/health`: Worker compute only, no DB query.
- Unknown/non-cached published site request:
  1. `currentSite` D1 SELECT (includes active stage subquery)
  2. if no site: alias D1 SELECT then 404/301
  3. R2 `SITES.get` for current page (possibly a second GET for `stage_key`)
  4. `askTarget` D1 query via `renderPage` (errors are caught)
  5. D1 `UPDATE sites SET last_viewed_at` (via waitUntil when available)
  6. browser tracker may POST `/api/track`, causing additional D1 lookup/batch
- Published responses set `cache-control: public, max-age=0, s-maxage=15,
  stale-while-revalidate=15`; so edge cache can absorb repeated requests for
  15 seconds. Cache hit is not guaranteed and must be measured.
- `cleanupInactiveSites` can scan sites, sessions, rate limits, pending/document
  media, page backfill; cost depends on backlog and schedule.
- R2 image serving reads the object; storage cost includes published pages,
  site versions, media and recycle copies.

## Cost model questions requiring staging/production telemetry

- Requests per published page view including tracker and media.
- D1 rows read/written per page view, save, publish, stats query.
- R2 GET/PUT/delete counts and bytes per upload/publish/history trim.
- Cache hit ratio at 15s edge TTL and effect of `stale-while-revalidate`.
- Cost per event at 100 events x 10k views/day; no estimate is claimed here.
- Media retention/recycle-copy storage growth and history version growth.

## Recommended next steps (not applied)

1. Add a request id header/structured log in staging first and test redaction.
2. Expose build commit next to version, without leaking secrets.
3. Collect aggregate counters for Worker requests/D1 queries/R2 bytes in staging.
4. Review real logs for PII before turning on any client error reporting.
5. Do not add new retries/queues/limits without measured need.
