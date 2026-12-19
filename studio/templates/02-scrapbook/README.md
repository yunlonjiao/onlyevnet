# 02 Scrapbook template

## Files

- `../02-scrapbook-preview.js` — small entry, re-exports style and body
- `body.js` — static travel/scrapbook markup
- `styles.js` — assembles style layers in source order
- `styles/base.js` — base shell and entry
- `styles/layout.js` — core restyle and travel art direction
- `styles/homepage.js` — homepage composition
- `styles/components.js` — content components and CMS mounts
- `styles/motion.js` — homepage motion and reveal choreography
- `styles/features.js` — feature rails and ticket geometry
- `styles/pages.js` — inner pages, guests, sponsors, custom pages
- `styles/entrance.js` — travel entrance and loader
- `styles/qa.js` — final layout and accessibility overrides

## Rules

- Keep the layer order in `styles.js`; later layers intentionally override
  earlier ones.
- Keep new rules scoped under `.scrap-*` / `.trip-*` or
  `html[data-oe-template="02-scrapbook"]`.
- Shared core styles come from `01-ip-only-preview.js`; do not copy them into
  this template.
- Visual copy and dynamic mounts are owned by the renderer; this folder owns
  only the template's static body and CSS.
- Verify with `quality` unit tests and the template visual baseline after
  changing structure.
