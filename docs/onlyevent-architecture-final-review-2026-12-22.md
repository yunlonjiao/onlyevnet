# OnlyEvent architecture closing review (15C–20B)

Date: 2026-12-22. Branch: `feature/onlyevent-cn-hosting`. No deployment/push.

## Landed refactors

| Track | Outcome | Evidence |
|---|---|---|
| 15C–15D visitor lifecycle | Pure render-only preview DOM + Visitor Runtime; edit/preview handoff restores page, scroll, focus path and selection; ready/destroy and feature cleanup unified | `visitor-mode-handoff`, `visitor-runtime-lifecycle`, unit snapshot tests |
| 15E/F visitor evidence | Loader (01) and home motion (02) rAF frame probes; exported HTML has template-trimmed IIFE sources | `visitor-animation-frames`, `visitor-export-trims`; sizes in `tools/visitor-export-analysis.json` |
| 16A CSS baseline | 8 templates × 1440/390 computed-style baseline, 53 screenshot baselines, 15-layer order frozen | `tools/css-baseline.json`, `css-baseline.test.mjs`, `visual-baseline.spec.mjs` |
| 16B CSS source ownership | Runtime-style and 77 template/shared style modules now read canonical `.css` sources through generated JS wrappers; no inline static CSS strings remain in source JS | generator scripts + `template-style-sources.test.mjs`, `runtime-style-cascade.test.mjs` |
| 16C cleanup | template02 interpolation preserved (preview bundle 195,146→193,728B vs old); exact duplicate audit now 0 across 8 templates; `!important` baseline 13 | `tools/css-duplicate-report.json`, `css-duplicate-audit.mjs`, `css:ratchet` |
| 17A–17C data contracts | Field ownership split + six typedefs; unified VisitorSnapshot entry; command builders for state/UI/editor messages | `project-state-contract.js`, `visitor-snapshot.js`, `project-commands.js`, `editor-messages.js` |
| 18A/B editor assembly | Domain modules remain composition root; independent mobile bootstrap and desktop preview/device bootstrap; dependency-injected business callbacks | `editor-bootstrap-boundaries.test.mjs`, mobile/desktop browser specs |
| 19A/B template capabilities | Visitor capabilities + featured/booth/etc capabilities declared in presentationProfile; all 12 component adapters dispatch via frozen per-template registries; shared-code template-id literal baseline 0 | `template-capabilities.test.mjs`, `component-adapter-registry.test.mjs`, `template-boundary-baseline.json` |
| 20A compatibility | One `history-compat` import boundary; fixed loaded-project migration sequence; legacy migration matrix and idempotency tests; no auto-delete of unknown fields | `history-compat.test.mjs`, `project-state-migration.test.mjs`, `legacy-project-migration-matrix.md` |
| 20B architecture gates | `npm run check` now includes CSS baseline; architecture/ratchet/baseline/dup/typechecks/contract/unit/smoke all pass | final evidence below |

## Final validation (current tree, after WebM recording tests)

- `quality: npm run check` — exit 0
  - architecture: 0 shared template-id literals; app 271 lines / 68 imports
  - `css:ratchet` OK; `css:baseline:check` OK (16 snapshots, 15 layers)
  - duplication check 799 functions, 0 cross-file duplicates
  - all six typecheck projects OK; contract OK; unit **203 passed**
  - sharded browser smoke: **418 passed** (105 / 108 / 107 / 98), 16.0 min, includes visual-baseline and WebM recording tests
- `cloud: npm test` — 71 passed, build/test budgets OK (last run before the final quality-only run; no runtime source changed after it)
- Visitor export trim sizes: full 78,661B; 01/05–08 31,371B; 02 32,421B; 03 45,285B; 04 63,699B
- CSS `!important` baseline remains 13; exact duplicate rule report remains 0

## Boundaries kept explicit (not silently claimed as solved)

- WebM video recordings verify 01 loader and 02 home motion (non-empty EBML files); frame probes cover those two too, not every template animation.
- Existing persisted project JSON is still a flat compatibility shape; contracts/split views and typedefs exist, but storage migration to six physical groups was not performed.
- Template-level adapter registries remain one module per component with all template entries; shared renderer has no template-id prose branches.
- Some historical CSS fix layers remain because current visual baselines depend on them; only the one proven exact duplicate was removed.
- Desktop and mobile still share the business state/command core by design; their UI bootstrap/controller assembly is separated only where extracted.
- Visual evidence is Chromium local; no real-device Safari or production deployment verification.
