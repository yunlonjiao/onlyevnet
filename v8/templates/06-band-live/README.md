# 06 Band Live template

## Files

- `../06-band-live-preview.js` — small entry
- `body.js` — local body helpers and static markup
- `styles.js` — assembles style layers in source order
- `styles/` — one module per layer

## Rules

- Keep the style layer order in `styles.js`.
- Scope rules to `.bl-site` or
  `html[data-oe-template="06-band-live"]`.
- Shared core CSS and section builders come from `../shared-sections.js`.
- Keep markup hooks (`id`, `data-oe-field`, mount containers) unchanged.
