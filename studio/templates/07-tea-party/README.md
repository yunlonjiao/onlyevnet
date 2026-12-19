# 07 Tea Party template

## Files

- `../07-tea-party-preview.js` — small entry
- `body.js` — body helpers and static markup
- `styles.js` — assembles style layers in source order
- `styles/` — one module per layer

## Rules

- Keep the layer order in `styles.js`.
- Scope rules to `.tp-site` or
  `html[data-oe-template="07-tea-party"]`.
- Shared core CSS and section builders come from `../shared-sections.js`.
- Keep markup hooks unchanged.
