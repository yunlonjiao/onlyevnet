# Media lifecycle follow-up review (2026-12-23)

Scope: static review of `cloud/src/media/cleanup.js`, `media/documents.js`,
`forms/collect.js`, `sites/page-media.js`, and existing local SQL/R2-double
tests. No retention duration, deletion policy or schema was changed.

## Reference sources checked

- `project_media`: draft/upload ownership, including collect uploads created
  before a submission exists.
- `page_media`: published page snapshots.
- `document_media` + `pending_media`: parsed document references; pending
  payloads are conservatively substring-matched.
- `media_release`: candidates are only released when all reference structures
  (and current DB generations) still say unreferenced.

## Shared and historical references

- Multiple projects/pages: `project_media`/`page_media` checks are keyed by
  object key and not by a single owning project, so another project/page keeps
  the reference.
- Published history: history tests cover eviction releasing only images from
  evicted pages (`history trimming releases only images from evicted pages`).
- Old versions/replacement: `archived page media survives collection and
  rollback until site removal`; `a media object referenced again while its
  storage delete runs is restored`.
- Offline site: published snapshot images live in `page_media` until the site
  is removed/replaced; unpublish/purge release tests cover this.
- Submission adoption, withdrawal and account deletion: collect upload tests
  cover abandoned vs submitted; account deletion tests cover shared organizers.

## Failure ordering (R2 delete succeeds, DB release-row delete fails)

`deleteClaimedMedia` first copies the object to a temporary `recycle/<claim>/`
key, deletes the live object, then deletes the `media_release` row only if no
reference reappeared. If the DB delete fails after R2 delete, the catch logs
`[media] release failed` plus `[media] check recovery copy` and leaves the
recycle copy for recovery; retry sees the release row again. A concurrent
re-reference triggers restore from the recycle copy before cleanup. This is
logged recoverable behavior, not silent data loss, but it is unit/local-double
evidence only and is not a production concurrency guarantee.

## Remaining boundaries

- Real R2/D1 concurrency and multi-device operations remain unverified.
- Retention windows/automatic deletion policies were not changed.
- Existing local suite: 75 cloud tests after cache-error addition (including
  media lifecycle scenarios); no new media policy was introduced here.
