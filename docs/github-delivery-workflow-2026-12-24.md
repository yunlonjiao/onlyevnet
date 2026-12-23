# GitHub delivery workflow (2026-12-24)

## Branch roles

- `feature/*`: active development and architecture work; push after every verified,
  explainable work unit. CI now runs for `feature/**` as well as `preview/**`,
  `main`, `redo/v8.40.1` (path-filtered).
- `preview/*`: shared preview/acceptance mirror. Current verified branch
  `feature/onlyevent-cn-hosting` is fast-forwarded to `preview/guide-sakura-access`.
- `main`: stable integrated branch (existing workflow).
- production deployment remains a separate explicit decision; this document does
  not authorize a deploy.

## Push record (2026-12-24)

- `origin/feature/onlyevent-cn-hosting` created and set as upstream at
  `424dce720482a988be9390e8a998834e8b86ce31`.
- `origin/preview/guide-sakura-access` fast-forwarded from `04d01652` to the same
  verified commit.
- Follow-up commits (workflow baseline/docs/tag) should also be pushed to the
  feature branch and preview after verification.

## Verification cadence

1. Local quality checks before commit.
2. Commit and push feature branch; let GitHub CI run.
3. For a preview/acceptance checkpoint, fast-forward preview only when ancestor
   check passes.
4. Tag checkpoint/release commits explicitly; do not deploy automatically.

## Safe push check

Before pushing preview, confirm `git merge-base --is-ancestor
origin/preview/guide-sakura-access HEAD`; prefer a fast-forward, never force-push
shared branches. Never commit environment secrets or production data.
