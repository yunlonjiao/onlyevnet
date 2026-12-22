# 28B media lifecycle audit (2026-12-23)

Scope: read-only review of existing media ownership, page references, history
references and cleanup tests. No new deletion rule or retention-time change was
added. Evidence is the cloud API suite (`cloud/scripts/api-test.mjs`), which
uses real SQL via `node:sqlite` and an in-memory R2 double; this is not a
production concurrency/load test.

## Scenario → existing regression evidence

| Review scenario | Existing regression(s) |
|---|---|
| One image referenced by multiple projects | `purging an unpublished project preserves media used by a second project`; `account deletion retains media referenced by another organizer until the last draft releases it`; `deleting a site releases draft media that was kept only for its archive` |
| One image referenced by multiple pages | `archived page media survives collection and rollback until site removal` (same image twice on a page, stage image); `published snapshot and collect entry references are indexed and retired independently` (shared snapshot/collect reference) |
| Delete project then restore | **Explicitly covered**: `trash then restore keeps a referenced draft image before any later purge` (trash retains, restore clears release, referenced object stays in project_media/storage) |
| Historical versions still use old images | `archived page media survives collection and rollback until site removal`; `history trimming releases only images from evicted pages` |
| Image reused while cleanup runs | `a media object referenced again while its storage delete runs is restored`; `document index rejects a stale scan and protects concurrent edits before reindexing` |
| Form upload abandoned after submission | **Explicitly covered**: `abandoned collect uploads are released after the grace period but submitted ones are kept` (orphan moves to release, submitted entry keeps object, grace expiry reclaims only orphan) |
| Project replaces image then republishes immediately | `archived page media survives collection and rollback until site removal`; `deleting a site releases draft media that was kept only for its archive` |
| Image delete concurrent with project save | `document index rejects a stale scan and protects concurrent edits before reindexing`; `published snapshot and collect entry references are indexed and retired independently`; storage-delete race test above |
| History trim only evicts references from evicted pages | `history trimming releases only images from evicted pages` |
| Account deletion shared-reference protection | `account deletion retains media referenced by another organizer until the last draft releases it`; `account deletion defers reclamation while a surviving site is not indexed` |

## Result

Correction after re-running the suite: the abandoned-upload matrix was already
explicitly covered by `abandoned collect uploads are released after the grace
period but submitted ones are kept`; a duplicate test attempt was removed.
The trash→restore matrix was added explicitly with `trash then restore keeps a
referenced draft image before any later purge`. All eight review scenarios now
have local suite evidence. This is local SQL/R2-double evidence, not proof of
production race behavior under real concurrency.
