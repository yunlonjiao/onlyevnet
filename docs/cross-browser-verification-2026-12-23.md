# 29A cross-browser verification status (2026-12-23)

Current executable evidence remains local Chromium (desktop + 390x844 mobile
viewport); full `npm run check` passed 421 browser tests including visual and
WebM animation captures on that engine.

Playwright's Firefox and WebKit binaries are not installed on this machine:

- `firefox.executablePath()` missing
- `webkit.executablePath()` missing

Two attempts to install them from the Playwright CLI downloaded Firefox
(~104 MiB) but stalled without producing an executable; the stalled jobs were
cancelled. No Firefox/WebKit results are claimed. WebKit is not Safari on a
real iPhone, and Firefox/WebKit need their own core-flow and visual passes.

Next: provision those browser binaries in a network-capable environment, add
engine projects to the smoke runner, then run core organizer/visitor/export
flows and template visual baselines before claiming 29A complete.
