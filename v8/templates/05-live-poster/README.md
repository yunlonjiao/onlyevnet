# 05 Live Poster template

## Files

- `../05-live-poster-preview.js` — small entry
- `body.js` — body helpers, local sections and static markup
- `styles.js` — assembles style layers in source order
- `styles/` — `style`, `referenceStyle`, `ownStyle`, `phoneFix`, `warmStage`

## Rules

- Keep the layer order in `styles.js`.
- Keep rules scoped to `.ls-site` or
  `html[data-oe-template="05-live-poster"]`.
- Shared core CSS and section builders come from `../shared-sections.js`.
- `body.js` owns the local loader, timetable and page-section helpers.
- Do not duplicate `coreStyle` inside this template.
