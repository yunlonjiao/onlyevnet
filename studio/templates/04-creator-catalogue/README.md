# 04 Creator Catalogue template

## Files

- `../04-creator-catalogue-preview.js` — small entry
- `body.js` — local body helpers and static markup
- `styles.js` — assembles the layers in source order
- `styles/` — one module per layer:
  `catalogueStyle`, `shapeStyle`, `heroStyle`, `referenceStyle`,
  `listStyle`, `bookPagesStyle`, `paperStyle`, `fullBookStyle`,
  `mobileAuditStyle`

## Rules

- Keep the concatenation order in `styles.js`.
- Keep rules scoped to `.cc-site` or
  `html[data-oe-template="04-creator-catalogue"]`.
- Shared core CSS comes from the 01 template; do not duplicate it here.
- Keep body hooks (`id`, `data-oe-field`, mount containers) unchanged.
