# 08 Birthday template

## Files

- `../08-birthday-preview.js` — small entry
- `body.js` — body helpers and static markup
- `styles.js` — assembles style layers in source order
- `styles/` — one module per layer

## Rules

- Keep the layer order in `styles.js`.
- Scope rules to `.bd-site` or
  `html[data-oe-template="08-birthday"]`.
- Shared core CSS and section builders come from `../shared-sections.js`.
- Keep markup hooks unchanged.
