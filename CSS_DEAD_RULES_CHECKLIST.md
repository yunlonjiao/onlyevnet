# 死 CSS 删除清单（高置信度，分批）

> 生成于 2026-12-04，基于对 8 个模板预览页（390 / 1440）的选择器命中检查。
>
> **执行状态（2026-12-04）**：B1–B4 已执行，版本 8.53.54–8.53.58。
>
> ```text
> B1  ✔ 01 entry-* / stub-*       8.53.54
> B2  ✔ 运行时共享死规则            8.53.55
> B3  ✔ 02 手帐死规则              8.53.56
> B4  ✔ 03–08 模板死规则           8.53.57 / 8.53.58
> ```
>
> 例外：B2 中参与 JS 行为的 `.lineup-grid`、`.trip-ticket`、`.tp-reserve`、`.ls-titlebar`、`.ls-pills`、`.product-image` 未按死 CSS 删除，避免改变运行时逻辑。

## 判定标准

- 选择器在 8 个模板的预览页上没有匹配的元素；
- 且选择器里的某个类或 id，在 `v8/`、`cloud/src/`、`admin/` 里除了选择器形式外没有任何出现（没有标记、没有 classList、没有拼接前缀）。

## 已知局限

- **没覆盖编辑态**（`.oe-edit` 等），依赖运行时状态的 445 条选择器没有进清单。
- 只用默认演示内容测过，没测自定义页面、不同活动状态、入场动画开启状态。
- 很多模板样式是单行字符串，`line` 只能定位到行，请按选择器文字搜索。
- 一条规则只有在它的**所有**选择器都在死集合里时才可整条删除（下表"整条规则"）；否则只能从选择器列表里摘掉那一个（见"只能摘选择器"）。
- 整体体量很小：整条可删的规则合计约 12 KB，`!important` 声明上限 7 条，**对 `!important` 债几乎没有影响**。
- 另有 6 条带伪元素的选择器没能映射到源文件，没列入。

## 每批的执行步骤

1. 新开分支，只做这一批。
2. 按下表删除（先搜选择器文字确认位置）。
3. `cd quality && npm run css:ratchet`：数字只能降；若有降低，用 `node ../tools/check-important-baseline.mjs --write` 锁定。
4. 跑 `npx playwright test tests/visual-baseline.spec.mjs`（本地 Windows，基线是 `-win32`），确认 8 模板 × 390/1440 无差异。
5. 再跑 `npm run typecheck`、`npm run contract`、`npm run unit`。
6. 一批一个提交；任何一批失败就整批回退，不要逐条试。

## B1 01 IP ONLY 入场票卡旧样式（entry-* / stub-*）

整条规则 41 条，约 3694 B

### `v8/templates/01-ip-only/styles/base.js`

整条规则可删：

- [ ] L10 `.stub-accent-band` — 208 B
- [ ] L10 `.entry-airline` — 55 B
- [ ] L10 `.entry-airline i` — 235 B
- [ ] L10 `.entry-ticket-code` — 120 B
- [ ] L10 `.entry-watermark` — 227 B
- [ ] L10 `.entry-stamp` — 345 B
- [ ] L10 `.stub-notch` — 166 B
- [ ] L10 `.entry-anime-art` — 100 B
- [ ] L10 `.entry-stars` — 144 B
- [ ] L10 `.entry-main-title` — 166 B
- [ ] L10 `.entry-legend` — 162 B
- [ ] L10 `.entry-subtitle` — 151 B
- [ ] L10 `.entry-route` — 80 B
- [ ] L10 `.entry-route b` — 52 B
- [ ] L10 `.entry-route span` — 29 B
- [ ] L10 `.stub-top` — 24 B
- [ ] L10 `.stub-title` — 82 B
- [ ] L10 `.stub-event` — 60 B
- [ ] L10 `.stub-caption` — 104 B
- [ ] L10 `.stub-meta` — 62 B
- [ ] L10 `.stub-meta div` — 102 B
- [ ] L10 `.stub-meta span` — 95 B
- [ ] L10 `.stub-meta b` — 57 B
- [ ] L10 `.stub-accent-band` — 56 B
- [ ] L10 `.entry-main-title` — 63 B
- [ ] L10 `.entry-subtitle` — 65 B
- [ ] L10 `.entry-legend` — 42 B
- [ ] L10 `.entry-route` — 83 B
- [ ] L10 `.entry-route b` — 30 B
- [ ] L10 `.entry-route span` — 32 B
- [ ] L10 `.entry-anime-art` — 61 B
- [ ] L10 `.entry-stars` — 48 B
- [ ] L10 `.entry-watermark` — 51 B
- [ ] L10 `.entry-stamp` — 26 B
- [ ] L10 `.entry-ticket-code` — 49 B
- [ ] L10 `.entry-topline` — 29 B
- [ ] L10 `.entry-airline i` — 90 B
- [ ] L10 `.stub-top` — 45 B
- [ ] L10 `.stub-title` — 27 B
- [ ] L10 `.stub-event` — 43 B
- [ ] L10 `.stub-caption` — 28 B

### `v8/templates/01-ip-only/styles/responsive.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.cm-tabs a`
- [ ] `.cm-tabs button`

## B2 共享运行时样式

整条规则 40 条，约 2842 B

### `v8/renderer/runtime-style.js`

整条规则可删：

- [ ] L6 `.map-home-side p` — 47 B
- [ ] L6 `.map-home-layout` — 43 B
- [ ] L6 `.product-image img` — 59 B
- [ ] L6 `.product-card b` — 31 B
- [ ] L6 `.product-price` — 52 B
- [ ] L6 `.product-card small` — 34 B
- [ ] L6 `.activity-related>b` — 67 B
- [ ] L6 `.chip-row` — 46 B
- [ ] L6 `.product-edit-media img` (+1 个同组选择器) — 168 B
- [ ] L6 `.product-edit-media button` — 73 B — !important×2
- [ ] L6 `.product-edit-fields input` — 86 B — !important×2
- [ ] L6 `.product-remove` — 59 B — !important×1
- [ ] L6 `.product-grid` — 40 B
- [ ] L6 `.product-media-wrap` — 41 B
- [ ] L6 `.product-media-wrap .product-image` — 73 B
- [ ] L6 `.product-card` — 45 B
- [ ] L6 `.optional-page-body` — 46 B
- [ ] L6 `.head-side` — 19 B
- [ ] L6 `.activity-guest-line span` — 136 B
- [ ] L6 `.activity-detail-image img` — 98 B
- [ ] L6 `.activity-program-copy>span` — 73 B
- [ ] L6 `.activity-program-copy h3` — 59 B
- [ ] L6 `.activity-program-summary` — 69 B — !important×1
- [ ] L6 `.activity-program-body` — 44 B
- [ ] L6 `.activity-rules b` — 65 B
- [ ] L6 `.activity-rules p` — 48 B
- [ ] L6 `.timetable-stage` — 65 B
- [ ] L6 `.activity-detail-image img` — 58 B
- [ ] L6 `.activity-filter-main>span` (+1 个同组选择器) — 98 B
- [ ] L6 `.activity-filter-chips button` — 157 B
- [ ] L6 `.activity-area-filter select` — 137 B
- [ ] L6 `.activity-program-meta>span` — 127 B
- [ ] L6 `.activity-program-meta .activity-category` — 75 B
- [ ] L6 `.activity-program-meta .activity-area` — 109 B
- [ ] L6 `.activity-filter-bar` — 47 B
- [ ] L6 `.activity-area-filter` — 34 B
- [ ] L6 `.activity-filter-count` — 42 B

### `v8/renderer/runtime-style/fixes06.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.bl-map-box img`

### `v8/renderer/activity-layout-fix.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.product-image`

### `v8/renderer/catalogue-book.js`

整条规则可删：

- [ ] L299 `.cb-bubble` — 58 B
- [ ] L300 `.cb-bubble p` — 110 B
- [ ] L301 `.cb-avatar` — 104 B

### `v8/renderer/main.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.lineup-grid`
- [ ] `.trip-ticket`

### `v8/renderer/fields.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.tp-reserve`

### `v8/renderer/custom-palette.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.ls-titlebar`

### `v8/renderer/export.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.ls-pills`

## B3 02 手帐

整条规则 19 条，约 2337 B

### `v8/templates/02-scrapbook/styles/layout.js`

整条规则可删：

- [ ] L16 `.trip-flight-info` — 175 B
- [ ] L17 `.trip-flight-info i` — 40 B
- [ ] L18 `.trip-nav` — 142 B
- [ ] L19 `.trip-nav a` — 271 B
- [ ] L20 `.trip-nav a:hover` — 83 B
- [ ] L21 `.trip-nav small` — 30 B
- [ ] L22 `.trip-ticket` — 199 B
- [ ] L28 `.trip-photo-caption` — 126 B
- [ ] L29 `.trip-hero-copy` — 255 B
- [ ] L31 `.trip-route` — 61 B
- [ ] L32 `.trip-hero-copy h1` — 148 B
- [ ] L33 `.trip-hero-copy h1 em` — 37 B
- [ ] L34 `.trip-hero-copy>p` — 107 B
- [ ] L35 `.trip-hero-meta` — 132 B
- [ ] L36 `.trip-hero-meta a` — 51 B
- [ ] L37 `.trip-weather-strip` — 224 B
- [ ] L38 `.trip-weather-strip span` — 44 B
- [ ] L39 `.trip-weather-strip strong` — 71 B

### `v8/templates/02-scrapbook/styles/base.js`

整条规则可删：

- [ ] L3 `.scrap-tape-meta` — 141 B

### `v8/templates/02-scrapbook/styles/components.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.trip-nav`
- [ ] `.trip-hero-copy`
- [ ] `.trip-hero-copy > p`

## B4 03–08 各模板的 reference/own/hot/catalogue 样式

整条规则 42 条，约 3598 B

### `v8/templates/06-band-live/styles/ownStyle.js`

整条规则可删：

- [ ] L5 `.bl-map-box img` — 55 B
- [ ] L11 `.bl-people img` (+1 个同组选择器) — 61 B

### `v8/templates/07-tea-party/styles/referenceStyle.js`

整条规则可删：

- [ ] L26 `.tp-reserve` — 293 B
- [ ] L28 `.tp-reserve b` — 84 B
- [ ] L29 `.tp-reserve small` — 51 B
- [ ] L33 `.tp-reserve` — 57 B
- [ ] L33 `.tp-reserve b` — 28 B
- [ ] L33 `.tp-reserve small` — 31 B
- [ ] L33 `.tp-reserve b` — 29 B

### `v8/templates/07-tea-party/styles/ownStyle.js`

整条规则可删：

- [ ] L5 `.tp-map-box img` — 55 B
- [ ] L8 `.tp-routes[hidden]` — 34 B
- [ ] L11 `.tp-people img` (+1 个同组选择器) — 61 B

### `v8/templates/08-birthday/styles/style.js`

整条规则可删：

- [ ] L139 `.bd-balloon` — 115 B
- [ ] L244 `.bd-balloon` — 27 B
- [ ] L271 `.bd-balloon` — 28 B

### `v8/templates/08-birthday/styles/ownStyle.js`

整条规则可删：

- [ ] L5 `.bd-map-box img` — 55 B
- [ ] L8 `.bd-routes[hidden]` — 34 B
- [ ] L11 `.bd-people img` (+1 个同组选择器) — 61 B

### `v8/templates/03-creator-market/styles/layoutStyle.js`

只能从选择器列表里摘掉（所在规则还有别的选择器在用）：

- [ ] `.cm-channels`
- [ ] `.cm-channels a`

### `v8/templates/03-creator-market/styles/referenceStyle.js`

整条规则可删：

- [ ] L21 `.cm-channels` — 121 B
- [ ] L23 `.cm-channels a` — 159 B
- [ ] L24 `.cm-channels a:hover` — 69 B

### `v8/templates/03-creator-market/styles/hotStyle.js`

整条规则可删：

- [ ] L2 `.cm-hot h3` — 123 B
- [ ] L2 `.cm-hot[hidden]` — 29 B

### `v8/templates/04-creator-catalogue/styles/catalogueStyle.js`

整条规则可删：

- [ ] L25 `.cc-kv-fallback` — 283 B
- [ ] L27 `.cc-sticker` — 197 B
- [ ] L38 `.cc-cta` — 206 B
- [ ] L93 `.cc-sticker` — 27 B

### `v8/templates/04-creator-catalogue/styles/referenceStyle.js`

整条规则可删：

- [ ] L11 `.cc-kv-fallback` — 64 B
- [ ] L18 `.cc-tabbar` — 63 B
- [ ] L20 `.cc-crumb` — 101 B
- [ ] L21 `.cc-crumb a` — 56 B
- [ ] L22 `.cc-crumb b` — 39 B
- [ ] L22 `.cc-crumb i` — 41 B
- [ ] L22 `.cc-tabs` — 46 B
- [ ] L23 `.cc-tabs a` — 157 B
- [ ] L24 `.cc-tabs a:hover` — 30 B

### `v8/templates/05-live-poster/styles/referenceStyle.js`

整条规则可删：

- [ ] L7 `.ls-titlebar` — 143 B
- [ ] L20 `.ls-pills` — 124 B
- [ ] L21 `.ls-pills a` — 199 B
- [ ] L22 `.ls-pills a:hover` — 46 B

### `v8/templates/05-live-poster/styles/ownStyle.js`

整条规则可删：

- [ ] L5 `.ls-map-box img` — 55 B
- [ ] L11 `.ls-people img` (+1 个同组选择器) — 61 B

## 合计

整条规则可删 142 条，约 12471 B。
