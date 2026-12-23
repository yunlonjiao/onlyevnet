# 29B animation verification inventory (2026-12-23)

Evidence is local Chromium. WebM file creation alone is not treated as proof
of visual correctness; frame probes also assert class/computed-style
transitions.

| Review concern | Current evidence / gap |
|---|---|
| Loader plays and ends normally (01) | `visitor-animation-frames.spec.mjs` per-rAF loader sequence playing → hide with opacity; `visitor-animation-video.spec.mjs` non-empty WebM |
| Template 02 home motion | same frame spec asserts `.trip-map-copy` reveals only on a later frame after scroll; WebM test for motion; reduced-motion test all 8 templates |
| Reduced-motion accessibility all templates | `visitor-reduced-motion-all.spec.mjs`: all 8 previews ready, reduce media true, no active CSS animation >100ms; fixed `.sticker` float leak |
| 03 hero carousel auto/manual | `template-03-carousel.spec.mjs`: manual prev/next state and exported visitor auto advance; `visitor-animation-video.spec.mjs` now records carousel advance as non-empty WebM (still no per-rAF curve) |
| 04 catalogue page turns / book | `template-04-catalogue.spec.mjs`: pages turn, contents jump, leaf count; `visitor-animation-video.spec.mjs` now records cover open as non-empty WebM (still no per-rAF flip curve) |
| Image loading / layout jump | `visual-baseline` stable screenshots + existing layout/overlap tests; dedicated CLS frame probe is **not yet present** |
| 05–08 own motion / update targets / live stage | `visitor-animation-other-templates.spec.mjs`: per-rAF active animation count for all 4 starts with heroKv/heroTitle|heroText and drops to 0 (excluding infinite ribbon); update/live/visual suites still cover behavior |
| Navigation shouldn't replay entry | mode-handoff/lifecycle and page-scroll regressions; dedicated all-template navigation replay probe is **not yet present** |

Conclusion: 29B is not complete. The loader/home-motion and reduced-motion
subsets have direct frame/recording evidence; 03/04 also have WebM recordings
plus interaction assertions; 05–08 hero entrance now has per-rAF start/finish
evidence; dedicated CLS/other feature-specific curve probes remain.

## Exploratory layout-shift measurement (390x844, default preview)

PerformanceObserver (`layout-shift`, buffered from navigation) was run locally:
01/02/04/05/07/08 were ~0; 06 ~0.0002; 03-creator-market recorded ~0.337 from
one early shift (~152ms) where the hero pills resized after font application
and the following updates/section moved. This is a real page-load layout-shift
candidate for the image/typography loading item, not yet an enforced test or
fixed behavior; do not remove the gap without deciding whether font fallback
styling is acceptable to change.

After the visitor runtime signals ready, a separate `visitor-animation-cls.spec.mjs`
resets the counter and asserts 1200ms of post-ready layout stability for all
8 templates (`<0.01`); all 8 pass. So the measured 03 shift is confined to the
initial font/readable-type paint boundary, not the ongoing animation/lifecycle.
