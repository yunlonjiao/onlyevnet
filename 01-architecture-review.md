# 01 Template / Shared Editor — Architecture Debt & Optimization Review

> 重点不是逐条 CSS，而是当前共享层、模板层、编辑器和启动链路的架构问题。
> 范围：01 实际运行路径 + 它暴露出的共享架构问题。

## 1. 当前结构

```text
v8/
  app.js                        编辑器入口与流程编排，约 500 行
  editor/                       编辑器组件/控制器（50+ 模块）
  renderer/
    main.js                     渲染器入口，负责挂载/状态/样式拼装
    runtime-style.js            共享 CSS 字符串聚合
    runtime-style/              CSS 字符串模块（非 .css 文件）
    collections.js              画廊/摊位/活动等渲染
    participation.js
    router.js
    export.js                   导出器（已按需）
  templates/
    01-ip-only/                 01 的样式/body/sections
    02..08/                     其他模板
    preview-registry.js         模板加载清单
  mobile/mobile-native.js       手机原生壳
```

### 01 的 CSS 实际拼装

```js
// main.js
const sharedCss = await templateSharedStyle(next.id);
const activityCss = await templateActivityStyle(next.id);
const templateCss = await templateRuntimeStyle(next.id);
runtimeStyle.textContent =
  currentPreview.style + sharedCss + runtimeGuestStyle + activityCss +
  runtimeTailStyle + templateCss + runtimeSuffixStyle +
  activityLayoutFixStyle + mapCarouselStyle + catalogueCss +
  mobileFixesStyle + mobileTemplateCss + setlistLayoutStyle +
  metaPillStyle + readableTypeStyle;
```

```js
// runtime-style.js
runtimeGuestStyle = guests;
runtimeTailStyle = late + responsive + fixMobile + hClip + scrollbars;

templateSharedStyle('01-ip-only') =
  dynamic import baseStripped + guideStripped + boothsStripped;

templateActivityStyle('01/02/03/04/07') =
  dynamic import common activitiesStripped;
templateActivityStyle('05/06/08') =
  dynamic import generated templates/<id>-activities;

runtimeSuffixStyle = hidden + lightbox + social;
```

通用的活动样式只有一份 common（stripped）；05/06/08 各自拥有生成的模板专属副本，存在真实视觉差异时才分叉。

## 2. 真正的屎山在哪里

### 2.1 CSS 是 JS 字符串，不是 CSS 文件（短期保留）

所有共享样式都是：

```js
export const chunk = "...minified css...";
```

后果：

- 无法被编辑器/格式化器/静态工具正常处理；
- 无法按页面拆分缓存；
- 样式顺序由 JS import/拼接顺序决定，而不是 CSS 级联边界；
- `stripped` 版本已集中到 `runtime-style/generated/`，有只读头，只由生成器写入；源与产物仍同仓，但入口已分离。

### 2.2 共享层没有级联边界

没有 `@layer`，没有明确的 base/components/templates/overrides 边界。

模板差异只能靠：

```text
更长的选择器
更高的 specificity
!important
加载顺序
```

这就是 70+ 个 `!important` 的结构性来源。

当前分布（71 次 / 29 条规则 / 3295 条声明，约 2.15%）：

```text
responsive    38 次 20 条   桌面/手机布局冲突
social        19 次  2 条   灯箱/固定层
fixMobile      6 次  2 条
scrollbars     5 次  2 条
mobile         1 次  1 条
hClip          1 次  1 条
hidden         1 次  1 条
```

不是“70 条单文件补丁”，但说明共享层缺少职责边界。

### 2.3 活动 CSS 双份加载（已修复）

修复前：

```js
runtimePrefixStyle = ... + activitiesStripped + ...;
templateActivityStyle(non01) = legacy activities;
```

02–08 会同时拿到 stripped 和 legacy 两份，约多 30KB。

现在：

```text
common stripped  → 01 / 02 / 03 / 04 / 07
专属 legacy 副本 → 05 / 06 / 08 各自一份 generated/templates/<id>-activities.js
```

先逐个模板验证了 common stripped：01、02、03、04、07 通过，05、06、08 回退。
因此 05/06/08 各生成一份自己的活动 CSS 副本（内容可以相同，但各有独立入口），不再共享一个 legacy 活动文件。

### 2.4 模板专属逻辑按模板 id 硬编码（部分收口）

原先 runtime-style 里有：

```js
if (templateId === '05-live-poster') ...
if (templateId === '06-band-live') ...
```

现在 05/06 的运行时修复已收进归属表：

```js
'05-live-poster': {runtimeFixes: ['fixes05']},
'06-band-live': {runtimeFixes: ['fixes05', 'fixes06']},
```

`runtime-style.js` 不再包含 templateId 分支。

`04` 的 catalogue、`07` 的 tea 手机 CSS、`01` 的 component adapters、`02` 的入场券默认值都已变成归属表配置。`renderer/main.js` 已没有 template id 分支。

### 2.5 编辑器 bundle 仍是单文件 + 少量懒加载

当前产物：

```text
editor.js                202,981 bytes
selection-inspectors.js   15,010
page-inspectors.js         9,046
custom-pages.js            9,685
```

懒加载已经拆出，但仍存在：

- 编辑器核心 200KB 单文件；
- 懒加载包与主包共享状态模块时有重复实例风险；已移除 hero HTML 对 lazy-registry 的依赖，并在 sync-web 加 metafile 门禁；
- `lazyChunk()` 用生产标记在 dist/source 之间切换，属于运行时兜底，不是显式构建入口。

### 2.6 启动链路有多个竞态兜底

```text
IndexedDB 读取 250ms 超时
云端项目列表 1s 超时（本地项目时后台化）
手机壳立即显示
iframe OE_READY 持续重发
canvas loading 父层统一
```

这些兜底解决了白屏，但也说明启动没有单一、可预测的“ready”状态机。

## 3. 目标架构

### 3.1 CSS 分层 + 模板清单

```css
@layer reset, tokens, base, components, templates, utilities;
```

```text
styles/
  tokens.css
  base.css
  components/
  templates/
    01-ip-only.css
    02-scrapbook.css
    ...
  utilities.css
```

模板 manifest：

```js
export const templates = {
  '01-ip-only': {
    css: ['base', 'components', 'templates/01-ip-only'],
    interactions: [],
  },
};
```

渲染器只加载 manifest 指定的 CSS，不再 `if (templateId === ...)` 拼字符串。

### 3.2 用层级和变量替代 !important

```text
共享组件样式 → @layer components
模板差异     → @layer templates（自然低于 utilities）
运行时状态   → @layer utilities / data 属性
```

优先消除“同属性互相覆盖”的规则，而不是按数量删除。

保留的少数例外应集中到：

```css
@layer utilities {
  .scroll-lock { overflow: hidden !important; }
  [hidden] { display: none !important; }
}
```

### 3.3 预构建每模板 CSS

构建时输出：

```text
v8/dist/templates/01-ip-only.css
v8/dist/templates/02-scrapbook.css
...
```

运行时只请求当前模板一份，不再在浏览器里拼 10+ 个 CSS 字符串。

### 3.4 编辑器显式功能入口

```text
editor-core.js
editor-selection.js
editor-page-tools.js
editor-custom-pages.js
editor-publish.js
```

每个入口一个构建产物；不要让懒加载包再引用 `lazy-registry`、`project-store` 这类有状态单例。

### 3.5 模板样式归属表

```js
// v8/renderer/template-style-plan.js
export const STYLE_OWNERSHIP = {
  shared: ['guests', 'late'],
  device: ['responsive', 'mobile-fixes'],
  runtime: ['shared'],
  templates: {
    '01-ip-only': {shared: ['baseStripped','guideStripped','boothsStripped'], activity: 'activitiesStripped', componentAdapters: false},
    '04-creator-catalogue': {shared: ['base','guide','booths'], activity: 'activitiesStripped', catalogue: true},
    '07-tea-party': {shared: ['base','guide','booths'], activity: 'activitiesStripped', mobileTemplate: true},
    '05-live-poster': {shared: ['base','guide','booths'], activity: 'activities05'},
    '06-band-live': {shared: ['base','guide','booths'], activity: 'activities06'},
    '08-birthday': {shared: ['base','guide','booths'], activity: 'activities08'},
  },
  fallback: {shared: ['base','guide','booths'], activity: 'activitiesStripped'},
};
```

通用的活动样式走 `activitiesStripped`；05/06/08 各自使用生成的 `templates/<id>-activities.js`，内容可相同但入口独立。

### 3.6 启动状态机

```text
boot → state-ready → editor-ready → renderer-ready（iframe 异步挂载）
```

已落成可观测阶段：

```html
<html data-oe-boot="editor-ready">
```

以及 `oe-boot-state` 事件；新增 `boot-state.spec.mjs` 验证三个阶段都会出现。

每一步可观测，超时只作为保险，不作为主流程。

## 4. 建议迁移顺序

### P0（低风险，已部分完成）

- 01 专属 `!important` 清零；
- 05/06/07/08 专属 CSS 不进 01；
- 重复搜索框抽组件；
- 启动兜底、Console 门禁。

### P1（先修结构，不改视觉）

1. ✅ 已消除非 01 模板的 `activitiesStripped + legacy activities` 双份加载。
2. ✅ 已把 `runtimePrefixStyle` 拆成 `runtimeGuestStyle` / `runtimeTailStyle`。
3. ✅ 已新增 `template-style-plan.js`：共享/设备/运行时/模板归属集中在一张表。
4. 4 条重复规则已按 media-aware 保留最后一次出现的方式清理，01 公共产物当前 0 条重复。
5. ✅ stripped 文件已移入 `runtime-style/generated/`，带 AUTO-GENERATED 头，只由生成器写入。

### P2（01 试点）

1. 01 的 shared CSS 预构建成一个文件。
2. 用 `@layer base/components/templates/utilities` 包裹现有规则。
3. 每删一组 `!important`，只跑 01 视觉 + 对应断点。

### P3（全模板）

- 02–08 逐个迁移到 manifest + 预构建 CSS。
- 删除 `*-stripped.js` 生成物，改为构建产物。

### P4（编辑器）

- 200KB 核心按功能拆 3–4 个显式入口；
- 懒加载入口不打包状态单例；
- 启动打点进 CI 预算。

## 5. 风险

- 直接全量加 `@layer` 会让未分层旧样式优先，必须先迁移或显式 unlayered 包裹。
- 按数量删 `!important` 会破坏 01 手机/桌面基线；应按“属性 + 覆盖链”成组处理。
- 预构建每模板 CSS 会增加构建复杂度，但能消除运行时拼接和两份活动 CSS。
- 编辑器继续拆包可能增加请求数，必须用启动预算约束。

## 6. 评审问题

1. 对当前“共享层无 `@layer` + 模板 id 分支 + 运行时字符串拼接”的架构，你会先改哪一层？
2. 非 01 模板同时加载 stripped 和 legacy activities，应该先修这个双份加载，还是先做 01 的 CSS 预构建？
3. 在旧项目里引入 `@layer`，你会如何保证未分层旧样式不被意外压过？
4. 01 的 71 次 `!important` 里，哪些应该收敛到 `utilities` 例外层，哪些应该通过组件变量消除？
5. 200KB 编辑器核心，应该按功能入口拆，还是保持单包用 HTTP 缓存换请求数？

## 7. 当前验证状态

```text
01 专属 !important：0
01 运行共享层：71 次 / 29 条规则 / 3295 声明（2.15%）
重复规则：4 条
视觉基线：2/2 passed
content-stress：18/18 passed
01/02/03/04/07 资源实测：common activities-stripped
05/06/08 资源实测：各自 generated/templates/&lt;id&gt;-activities
运行时不再加载共享 legacy activities
typecheck / typecheck:editor / unit / build budgets：green
全量 E2E：存在环境性 flaky；失败项单独跑通过，不属于 01 CSS 回归
```
