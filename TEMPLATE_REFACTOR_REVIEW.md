# Template layering review brief

## Scope

Templates 01–08 have been split from large single-file preview modules into
small entries plus body/style modules. Shared markup hooks and rendered output
must remain unchanged.

## Current shape

- `01-ip-only`: entry + body chunks + section helpers + base/home/pages/
  typography/responsive/entry styles.
- `02-scrapbook`: entry + body + nine style layers.
- `03-creator-market`: entry + body helpers + eleven style layers.
- `04-creator-catalogue`: entry + body + nine style layers.
- `05-live-poster`: entry + body helpers + five style layers.
- `06-band-live`: entry + body helpers + style layers.
- `07-tea-party`: entry + body helpers + style layers.
- `08-birthday`: entry + body helpers + style layers.

No rendered body or style string changed: each split was verified by comparing
the new exported strings with the pre-split values.

## Verification

- `quality` unit tests: 34/34, including one structure test per template.
- `cloud` `npm test`: 29/29.
- All eight templates load in the browser with no page errors.
- 01 has dedicated visual baselines at 390 and 1440, including standalone
  pages, and `npm run smoke:01` passes 2/2.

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

## Reference commits

- `722d5844` — split 02
- `dc237247` — split 03
- `0ef68a20` — split 04–08 and make shared-sections import Node-resolvable
- `75ddb421` — 01 entry-style extraction and maintainability baseline
