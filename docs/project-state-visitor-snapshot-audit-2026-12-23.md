# 21A–21B project state ownership and visitor snapshot audit

Date: 2026-12-23. Scope: project-state field ownership and the visitor public
data boundary only. No persistence format, template, CSS, deployment or cloud
schema change was made.

## 21A top-level field audit

The reproducible audit is `quality/scripts/audit-project-state-fields.mjs` and
its report is `tools/project-state-field-audit.json` (62 top-level fields).
Each row records owner, types found in template defaults, template usage,
local/cloud/visitor/history flags, and state read/write reference sites.

- 46 keys occur in the eight current template defaults.
- 37 keys are owned by `projectDocument`.
- 21 keys are owned by `presentation`.
- 4 known legacy aliases (`ribbon1`..`ribbon4`) are explicitly `legacy`, not
  extras; migration converts/deletes them before new saves.
- `extras` has zero current/default/unclassified keys.
- Real optional content fields `streets`, `streetOrder`, `highlights` were
  added to `projectDocument` after auditing their runtime reads.
- The four separate groups are still separate from the persisted flat object:
  `editorSession`, `syncState`, `publication`, `visitorState` are not produced
  by `splitProjectState(flatState)`. Filling those owned session/sync/publication
  objects is the next 21C step.
- Scope limitation: the audit is top-level field ownership. Nested collection
  records remain opaque domain records; their shapes are documented by the
  collection-specific contracts rather than flattened into the state audit.

## 21B visitor public boundary

`visitorSnapshot(state,eventStatus)` now calls `assembleVisitorState(groups)`.
Only `projectDocument + presentation` cross the visitor boundary. `legacy` and
`extras` remain available to project storage and `assembleProjectState`, but no
longer flow automatically into the preview/export runtime state.

Compatibility evidence:

- All 8 official template default objects produce an identical public snapshot
  key/value set before and after the change (tested in
  `quality/tests/visitor-snapshot.test.mjs`).
- Current default state has no extras, so no current template public content
  changed.
- A synthetic unknown top-level field and legacy ribbon fields stay out of the
  visitor snapshot while still round-tripping through the full project state.
- `socialLinks` filtering remains the single `communityLinks(state)` rule.

Review note: previously unknown fields (extras) flowed into visitor snapshots;
they now do not. This is an intentional public-boundary hardening for unknown
fields, not a change to any current known template content. Future fields that
should be public must be added to the explicit contract and reviewed; fields
staying private remain in extras/storage and are never deleted.

## Verification for this change

- unit: 207 passed
- targeted preview/export/template specs: 33 passed
- typecheck, architecture: passed
- cloud npm test: 71 passed
- full `quality: npm run check`: passed — unit 207, browser 418 (105/108/107/98), 16.1 min
