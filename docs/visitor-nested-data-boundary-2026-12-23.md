# 31A visitor nested-data boundary inventory (2026-12-23)

Inventory artifact: `tools/visitor-nested-field-audit.json` (198 paths from eight
official template defaults, plus known `templateAppearance` writer fields).

## Visibility classification (approved object contracts now applied)

- Public default fields: all defaults-derived nested paths are currently emitted
  to preview/export snapshots and are classified `public-default` in the audit.
  Main object examples:
  - guest: id, guestType, name, role, works, intro, image, socialLabel, socialUrl, appearance
  - booth: id, no, name, logo, type, intro, products[]
  - product: id, name, image, price, tag, note
  - participation: id, preset, activityType, title, meta, text, detail, participationMode,
    requirements, rules, target, url, guestIds, setlist, time
  - schedule: id, day, time, endTime, title, stage, category, detail, guestIds, registrationUrl
  - customPages[]: id, preset, layout, title, eyebrow, intro, ratio, items
    (item keys from writer: id,title,meta,text,image,url)
  - venueMap: image, links; guide: homeCount, items
  - ticket/update/social/etc: see JSON exact paths.
- Historical compatibility: `templateAppearance.<templateId>.{theme,paletteColor,heroTitleColor,heroTitleAccentColor,heroTitleSize}`
  is stored for template switching. It is marked `historical-appearance`; current
  visitorSnapshot still passes the complete map. Removing non-current template
  appearances would change serialized public output and therefore awaits review.
- Internal/unclassified nested fields: object-level filtering is now applied by
  `studio/shared/visitor-object-contracts.js` only inside `visitorSnapshot`.
  Probe with `guests[].testOnly` confirms nested unknown is excluded from the
  visitor snapshot; the original project object still keeps it untouched.
- Empty-array schema gap: sponsors/customPages empty defaults don't enumerate item
  keys automatically; customPages known keys were recorded from renderer/writer.

No persistence/DB shape changes and no source/project deletion. Current visitor
snapshot removes the editor-only `templateAppearance` map entirely: renderer
consumers use current top-level visual values, and switching-back restoration is
verified against the intact project map.
