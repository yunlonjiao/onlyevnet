# 01 IP ONLY template

## Files

- `../01-ip-only-preview.js` — tiny entry, re-exports `previewStyle` and `previewBody`
- `styles.js` — assembles the style modules in source order
- `styles/base.js` — reset, tokens, loader, nav, hero
- `styles/home.js` — home module cards, ribbon, passport, zones
- `styles/pages.js` — page-specific and direct-edit overrides
- `styles/typography.js` — fluid type rules
- `styles/responsive.js` — readable-type floor, favorites, mobile tap targets
- `styles/entry.js` — memorial-ticket entry overrides, loaded last
- `body.js` — assembles the static body chunks in source order
- `body/entry.js` — loader and header
- `body/home.js` — hero and home modules
- `body/pages.js` — booths, activities, guests, guide
- `body/closing.js` — community, sponsors, footer
- `sections.js` — shared page/section header generators

## Page contract

Every standalone page uses:

```html
<section class="section oe-page-view" id="booths">
  <div class="wrap">
    <div class="head">
      <div><span class="ey">BOOTH DIRECTORY</span><h2>摊位详情</h2></div>
      <a class="section-back" href="#top" data-page-link="home">← 返回首页</a>
    </div>
    <!-- page body -->
  </div>
</section>
```

Keep the `.head` structure, heading level and back-link markup identical across
`booths`, `activities`, `guests` and `guide`.

## Style rules

- Scope new rules with `html[data-oe-template="01-ip-only"]` when they affect
  only this template.
- Use the root tokens: `--primary`, `--secondary`, `--accent`, `--ink`,
  `--paper`, `--panel`, `--radius`, `--gap`, `--section`.
- Prefer adding a rule next to its component instead of appending another
  generic override.
- Keep responsive rules in the same component area; do not hide desktop errors
  with another global `!important`.
- The custom palette is generated in `renderer/custom-palette.js`; do not add
  another palette preset list here.
- Mobile navigation is intentionally absent for this template.

## Mount points

Dynamic content uses these targets:

```text
#updates .updates-list
#tickets .ticket-grid
#map-home .map-explorer
#participation .featured-activity-grid
#booths .booth-directory-rich
#activities .activity-page-block
#guests .guest-grid
#guide .guide-grid
#community .community
#sponsors .sponsors
```

## Next refactor

Styles are split by responsibility and assembled in fixed source order. Keep
that order: later files intentionally override earlier ones.

Next safe steps:

1. Add semantic tokens aliases on top of the existing primitive tokens.
2. Add Playwright structure/screenshot checks for the five 01 pages.
3. Move remaining 01-specific global overrides into `styles/pages.js`.
4. Extend the Node structure test when adding a page or section.
