# OnlyEvent architecture final review — 2026-12-23

This is the closing review for the third-stage work after the 89.3 review.
Details and commit history: `onlyevent-architecture-closing-2026-12-19.md`.
Current short index: `onlyevent-architecture-current-2026-12-23.md`.

## Landed in this stage

- 21A–C: 62 top-level fields audited; 46 defaults all owned; streets/streetOrder/highlights classified;
  ribbon1–4 separate legacy; VisitorSnapshot only public document+presentation; six runtime groups
  via explicit views; project store returns a deeply frozen view.
- 22A–B: named high-frequency business commands; named commands stay inside projectStore commits;
  string paths retained only where fields are dynamic/text-driven.
- 23A–B: export parity across editor home/guests/search/focus/inspector/mobile; fixed leaked page and
  search hidden state. Decision recorded: keep canonical DOM clone — it is state-independent after
  normalization and no evidence justifies a second renderer.
- 24A–B: visitor entry split into wishlist, entry-animation, activities, navigation, directory, media;
  timeout/rAF tasks tracked and cancelled by destroy; navigation scroll reset hardened with double-rAF
  after an intermittent full-suite failure.
- 25A–B: measured default mode switch ~0.1s each way, ~11.7KB handoff; 6.48M-char IndexedDB project
  originally timed out at sessionStorage QuotaExceeded; same-origin parent-memory fallback now switches
  in ~0.8s/0.6s. Decision: retain reload boundary; no evidenced benefit from in-place rewrite.
- 26A–B: 12 component registry lookups accept template-owned contributions; internal ninth template
  registration/lazy-load path exists; export/editor UI full-flow for ninth template remains unverified.
- 27A–B: 57 historical runtime fix rules audited, all relocated unchanged into template-owned layers;
  audit now 0 rules; unified check guards zero-rule state.
- 28A–C: post-commit history trim/cache purge failure returns committed success; media lifecycle
  8-scenario coverage including trash/restore and abandoned collect upload; sync conflict, offline
  reconnect and reconcile recovery unit tests; cloud 74 tests.
- 29A–B: all-template reduced-motion audit (fixed sticker float leak); post-ready CLS guard all 8;
  01/02/03/04 WebM recordings; 05–08 hero frame probes; navigation non-replay 01–04. Firefox/WebKit
  unavailable; template03 pre-ready ~0.337 font/readable-type layout shift recorded as open candidate.
- 30A: authoritative current index refreshed.

## Final evidence

- `quality: npm run check` exit 0: architecture, css ratchet, css baseline 16 snapshots/15 layers,
  patch audit 0/0/0, duplication 824 functions 0 dup, six typechecks, contract,
  unit **221**, browser **449** (115/112/110/112), 16.8 min including visual,
  WebM and both initial-load and ready-after CLS guards.
- `cloud: npm test`: **74 passed**, budgets/config/check OK.
- no push/deploy; branch working tree clean.

## Boundaries / not claimed

- No Firefox/WebKit or real Safari device run (install stalled; binaries absent).
- Cloud concurrency uses local node:sqlite + in-memory R2 double; no real production multi-device run.
- Internal ninth template boot → preview → export → reopen verified end-to-end; official switch-list
  integration and visual rendering of a contributed component in preview remain documented boundaries
  (component adapter output is unit-tested).
- 03/04 per-frame animation curve and template03 initial font/readable-type CLS candidate remain open;
  post-ready animation period has CLS guard.
- In-place same-document mode switch was not built/replaced; reload remains deliberate.
- No production deployment validation.
