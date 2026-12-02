# Template layering review brief

## Scope

Templates 01–08 have been split from large single-file preview modules into
small entries plus body/style modules. Shared markup hooks and rendered output
must remain unchanged. Templates are allowed to differ visually; editor-facing
contracts should be uniform.

## Current shape

- `01-ip-only`: entry + body chunks + section helpers + base/home/pages/
  typography/responsive/entry styles.
- `02-scrapbook`: entry + body + nine style layers.
- `03-creator-market`: entry + body helpers + eleven style layers; home editor
  navigation now comes from `template.editor.homeContent`.
- `04-creator-catalogue`: entry + body + nine style layers; home editor
  navigation now comes from `template.editor.homeContent`.
- `05-live-poster`: entry + body helpers + five style layers.
- `06-band-live`: entry + body helpers + style layers.
- `07-tea-party`: entry + body helpers + style layers.
- `08-birthday`: entry + body helpers + style layers.

No rendered body or style string changed: each split was verified by comparing
the new exported strings with the pre-split values.

Dead hidden rules whose target DOM never exists were removed from 03, 04, 05,
06 and 08. Runtime hiding for router state, edit mode, image fallback and
responsive behavior was intentionally kept.

## Verification

- `quality` unit tests: 39/39, including one structure test per template and
  editor contract tests that reject template-id branches in editor modules.
- `cloud` `npm test`: 29/29.
- All eight templates load in the browser with no page errors.
- 01 has dedicated visual baselines at 390 and 1440, including standalone
  pages, and `npm run smoke:01` passes 2/2.
- 02/03/04/05/06/07/08 body and style strings are byte-identical to their
  pre-split versions.

## Known gaps / not yet proven

- The full visual-baseline suite is stale for templates other than 01. Current
  observed snapshot diffs include 02 ticket sections and 03 community sections.
  These are not known to be caused by the split, because exported strings are
  identical, but they have not been refreshed or accepted.
- 02–08 do not yet have dedicated page-by-page visual baselines equivalent to
  01.
- Every editor customization now reads `template.editor`; there are no literal
  template-id branches left in `v8/editor`.
- Global `!important` debt outside 01 remains.
- No independent Claude review has been completed yet.

## Questions for review

1. Is the current split (entry / body / named style layers) the right boundary,
   or should style layers be grouped differently?
2. Are any of the small one-purpose style modules premature abstraction?
3. What is the safest next step for reducing the remaining global
   `!important` debt without changing accepted visuals?
4. Should templates 02–08 also get dedicated visual baselines, and at which
   page/width combinations?
5. Is there a better way to keep shared core styles in one source while
   preserving each template's source-order overrides?
6. Is the new `template.editor` contract the right shape, and are any fields
   better modeled as renderer behavior instead?

## Reference commits

- `722d5844` — split 02
- `dc237247` — split 03
- `0ef68a20` — split 04–08 and make shared-sections import Node-resolvable
- `75ddb421` — 01 entry-style extraction and maintainability baseline
- `95c7f1cf` — move 03/04 home navigation into template editor contracts
- `25598a69` — remove dead hidden rules from templates
- `b3986e19` — unify editor customization behind `template.editor`
