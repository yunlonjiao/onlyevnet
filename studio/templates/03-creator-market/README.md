# 03 Creator Market template

## Files

- `../03-creator-market-preview.js` — small entry
- `body.js` — body helpers and static markup
- `styles.js` — assembles style layers in source order
- `styles/` — one module per named layer:
  `marketStyle`, `referenceStyle`, `hotStyle`, `spaceStyle`, `phoneFix`,
  `splashStyle`, `layoutStyle`, `orderStyle`, `overrideStyle`,
  `mobileAuditStyle`, `carouselStyle`

## Rules

- Keep layer order in `styles.js`; the concatenation expression is the
  contract.
- Styles remain scoped under `.cm-site` or
  `html[data-oe-template="03-creator-market"]`.
- Shared core CSS is imported from the 01 template; do not copy it here.
- `body.js` owns the local `loader`, `head`, `pageHead` helpers and the
  static body. Dynamic collections are mounted by the renderer.
- Keep markup hooks (`id`, `data-oe-field`, mount containers) unchanged.
