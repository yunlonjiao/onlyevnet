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
| 05–08 own motion / update targets / live stage | template capability, update-target, live-and-tea and visual-baseline suites exist; per-animation frame/record evidence is **not yet comprehensive** |
| Navigation shouldn't replay entry | mode-handoff/lifecycle and page-scroll regressions; dedicated all-template navigation replay probe is **not yet present** |

Conclusion: 29B is not complete. The loader/home-motion and reduced-motion
subsets have direct frame/recording evidence; 03/04 now also have WebM
recordings plus interaction assertions; 05–08 own motion and CLS probes remain.
