# 01 Template — Shared CSS Audit

> Scope: what template `01-ip-only` actually loads at runtime. Generated from the current working tree.

## 1. Summary

- 01-specific CSS files: **0 `!important`**
- 01 runtime shared CSS: **71 `!important` occurrences** across **3295 declarations** (2.15%)
- Rules containing at least one `!important`: **29**
- Exact duplicate rules: **4** (identical selector + body + media context)
- Other-template CSS (05/06/07/08 fixes, tea mobile, catalogue, adapters) is not loaded by 01

| Part | Role | Declarations | !important occurrences | Rules with !important | Bytes |
|---|---|---:|---:|---:|---:|
| `base` | shared foundation | 1107 | 0 | 0 | 30701 |
| `guide` | guide/access | 682 | 0 | 0 | 24144 |
| `booths` | booth directory | 123 | 0 | 0 | 4418 |
| `guests` | guest cards | 129 | 0 | 0 | 3946 |
| `activities` | activity pages (stripped) | 910 | 0 | 0 | 29611 |
| `late` | late shared rules | 171 | 0 | 0 | 5681 |
| `responsive` | mobile/desktop overrides | 46 | 38 | 20 | 2505 |
| `mobile` | mobile global fixes | 1 | 1 | 1 | 257 |
| `fixMobile` | shared mobile patch | 6 | 6 | 2 | 539 |
| `hClip` | header clip | 2 | 1 | 1 | 66 |
| `scrollbars` | scrollbar styling | 5 | 5 | 2 | 148 |
| `hidden` | hidden helper | 1 | 1 | 1 | 32 |
| `lightbox` | lightbox shell | 93 | 0 | 0 | 1947 |
| `social` | social/lightbox overlay | 19 | 19 | 2 | 622 |

## 2. Runtime loading order

```js
// v8/renderer/main.js
const sharedCss = await templateSharedStyle(next.id);
const activityCss = await templateActivityStyle(next.id);
const templateCss = await templateRuntimeStyle(next.id);
runtimeStyle.textContent =
  currentPreview.style + sharedCss + runtimePrefixStyle + activityCss +
  templateCss + runtimeSuffixStyle +
  activityLayoutFixStyle + mapCarouselStyle +
  catalogueCss + mobileFixesStyle + mobileTemplateCss +
  setlistLayoutStyle + metaPillStyle + readableTypeStyle;
```

```js
// v8/renderer/runtime-style.js — 01 branch
return baseStripped + guideStripped + guestsChunk +
  boothsStripped + activitiesStrippedChunk + lateChunk +
  responsiveChunk + __fixMobile + __hClip + __scrollbars;
// suffix: __hiddenRule + __lightboxStyle + __socialShared
```

Templates 02–08 still load legacy `base.js`, `guide.js`, `booths.js`, `activities.js`. 01 uses generated `*-stripped.js` copies. `responsive` and `social` are intentionally not stripped.

## 3. All rules containing `!important`

### responsive — 20 rules / 38 occurrences

```css
/* @media(min-width:850px) */
#activities .activity-feature.no-media { grid-template-columns:1fr!important }

/* @media(min-width:850px) */
#activities .activity-feature.no-media .activity-feature-copy { grid-column:1!important;max-width:none!important }

/* @media(max-width:430px) */
.mobile-dock { overflow-x:auto!important;overscroll-behavior-x:contain }

/* @media(max-width:430px) */
#booths .booth-directory-tools { grid-template-columns:1fr!important;gap:7px!important;top:64px!important }

/* @media(max-width:430px) */
#booths .directory-tabs { grid-column:1!important;max-width:100%;overflow-x:auto;justify-self:start }

/* @media(max-width:430px) */
#booths .booth-search { grid-column:1!important;min-width:0!important;width:100% }

/* @media(max-width:430px) */
#booths .booth-directory-tools>[data-directory-saved] { grid-column:1!important;justify-self:start }

/* @media(max-width:430px) */
#booths .booth-directory-grid,#booths .product-directory-grid { grid-template-columns:1fr!important }

/* @media(max-width:430px) */
#activities .activity-switch-row { gap:10px!important }

/* @media(max-width:430px) */
#activities .activity-day-tabs { display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px!important }

/* @media(max-width:430px) */
#activities .activity-day-tabs button { width:100%!important }

/* @media(max-width:430px) */
.custom-page-grid,.custom-page-grid-cosplay { grid-template-columns:1fr!important }

.oe-entry-preview .loader { display:grid!important }

#guests .guest-copy>b:not(.guest-poster-name),#guests .guest-card>b:not(.guest-poster-name) { font-size:15px!important;font-weight:800!important;letter-spacing:-.01em!important;line-height:1.25 }

#guests .guest-note span { font-weight:800!important }

#guests .guest-poster-name { color:#17151b!important;font-weight:800!important }

#guests .guest-unified-meta b,#guests .guest-info-block b { color:#17151b!important;font-size:13px!important;font-weight:800!important;letter-spacing:-.01em!important }

#guests .guest-unified-meta span,#guests .guest-works-block span,#guests .guest-intro-block p { color:#8f8a8e!important;font-size:11px!important;font-weight:500!important;line-height:1.55!important }

#guests .guest-poster .guest-unified-meta span,#guests .guest-poster .guest-works-block span,#guests .guest-poster .guest-intro-block p { color:#726d71!important; font-size:10px!important; line-height:1.55!important; font-weight:500!important; letter-spacing:normal!important; }

#guests .guest-poster .guest-intro-block p { line-height:1.7!important }

```

### mobile — 1 rules / 1 occurrences

```css
/* @media(max-width:720px) */
#booths .booth-directory-grid,#booths .booth-grid,#booths .lineup-grid,#booths .product-directory-grid,.booth-directory-grid,.product-directory-grid,.lineup-grid,.sponsor-grid { grid-template-columns:repeat(2,minmax(0,1fr))!important }

```

### fixMobile — 2 rules / 6 occurrences

```css
/* @media(max-width:760px) */
html[data-oe-template="05-live-poster"] .hero-art .kv { background-image:var(--oe-hero-image-mobile,none),linear-gradient(150deg,#f3c68f,#e8a33d 55%,#d8452b)!important;background-size:cover!important;background-position:var(--oe-hero-focal-mobile,50% 50%)!important }

/* @media(max-width:760px) */
html[data-oe-template="06-band-live"] .hero-art .kv { background-image:var(--oe-hero-image-mobile,none),linear-gradient(150deg,#f2f2f2,#dcdcdc)!important;background-size:cover!important;background-position:var(--oe-hero-focal-mobile,50% 50%)!important }

```

### hClip — 1 rules / 1 occurrences

```css
html,body { overflow-x:clip!important;overscroll-behavior-y:contain }

```

### scrollbars — 2 rules / 5 occurrences

```css
* { scrollbar-width:none!important;-ms-overflow-style:none!important }

*::-webkit-scrollbar { display:none!important;width:0!important;height:0!important }

```

### hidden — 1 rules / 1 occurrences

```css
[hidden] { display:none!important }

```

### social — 2 rules / 19 occurrences

```css
[data-oe-item="socialLinks"] .social-image { display:block!important;width:var(--oe-social-image-size,100%)!important;height:var(--oe-social-image-size,100%)!important; min-width:0!important;max-width:none!important;min-height:0!important;max-height:none!important; padding:0!important;border:0!important;overflow:hidden!important;background:transparent!important }

[data-oe-item="socialLinks"] .social-image img { display:block!important;width:100%!important;height:100%!important; max-width:none!important;max-height:none!important;padding:0!important; object-fit:cover!important;object-position:center!important }

```

## 4. Duplicate rules

| First | Duplicate | Context | Selector |
|---|---|---|---|
| base | base | @media(max-width:760px) | `.timetable-row` |
| activities | activities | (top level) | `#activities .timetable-main:before` |
| activities | activities | @media(max-width:760px) | `#activities .timetable-main>p` |
| activities | activities | (top level) | `#activities .activity-program-detail:not(.has-image)` |

## 5. 01-specific styles

- `styles/base.js`: 0 !important
- `styles/entry.js`: 0 !important
- `styles/home.js`: 0 !important
- `styles/pages.js`: 0 !important
- `styles/responsive.js`: 0 !important
- `styles/typography.js`: 0 !important

## 6. Evaluation

- 01-specific layer: clean; 0 `!important`.
- Remaining shared rules are mostly functional exceptions: responsive (desktop/mobile conflicts), social (lightbox/overlay), small platform patches.
- Real debt: no explicit cascade boundary (`@layer`) or component-scoped tokens; template differences can become selector/load-order overrides.
- 2.2% of declarations is not extreme by count, but the override chain is the architectural concern.
- Bulk deletion is unsafe: removing responsive/social breaks 01 mobile/desktop baselines.

## 7. Questions for reviewers

1. Which rules are true override-chain artifacts versus intentional platform exceptions?
2. Is the 01-specific/stripped split the right boundary, or should 01 use one layered stylesheet with tokens?
3. Is `@layer` migration safe given unlayered legacy precedence? What incremental order would you use?
4. Which rules can become component-scoped variables without changing screenshots?
5. Is 2.2% a reasonable ratchet for this shared editor?

## 8. Verification

```text
visual-baseline: 2/2 passed
content-stress: 18/18 passed
typecheck, typecheck:editor, unit, build budgets: green
full suite: environmental flakiness; isolated failing tests pass; not an 01 CSS regression
```
