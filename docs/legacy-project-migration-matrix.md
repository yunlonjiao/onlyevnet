# Legacy project migration matrix (20A)

Entry boundary: `studio/editor/history-compat.js`.
The tests in `quality/tests/project-state-migration.test.mjs` exercise the
boot-time migration with the real `GUIDE_OLD_PLACEHOLDER_TEXT` and
`CUSTOM_PAGE_LAYOUTS` constants.

| Legacy input | Normalized output | Preservation rule |
|---|---|---|
| `ribbon1..4` | `ribbonItems[{id,text}]` | non-empty legacy text wins over defaults; legacy keys deleted |
| `modules.stage` | `modules.activities` | old value preserved; `stage` key removed |
| `modules.passport` | removed obsolete module flag | other module flags unchanged |
| old guide placeholder text | template default guide text per preset | only before `guideSeedVersion`; user-edited text is kept |
| `customPages[].preset` old presets (e.g. `photoStudio`) | mapped preset (`custom`) | page id/title/items and user content retained |
| extra blank lines in custom page/item text | normalized text | leading/trailing blank lines collapsed, content kept |
| `guests[].socialUrl/socialLabel` | `socialLinks[{id,url}]` | URL becomes a link; legacy keys deleted |
| `participation[].meta` area prefix | `area` + remaining `meta` | area/type inferred without dropping supplied values |
| legacy `venueMap.links` targets (`participation`, etc.) | canonical page targets | unknown labels fall back to activities; retired `COS区` links filtered |
| unknown / future top-level fields | copied through unchanged | no auto-delete of unknown user fields |

Re-running the migration on already-normalized state must be a no-op for
ribbon items, guide text, custom page text, participation area/meta and guest
social links. Full project data is backed up before migration by the existing
storage/history-restore boundaries and is not upgraded destructively here.
