# Phase 47A · Inspector 属性编辑面板模块组迁移

## 选择依据

41A 审计发现 Inspector 相关模块界面面对 editor 内部边界清晰：主要是属性面板工厂、
HTML renderer、输入桥和两个动态 chunk entry。迁移收益是从 `studio/editor/` 的
124 个 `studio-` 前缀文件中清除 19 个重复前缀，并形成可辨认的模块目录。

## 迁移前后

| 指标 | 迁移前 | 迁移后 |
|---|---:|---:|
| studio/editor 顶层 JS | 135 files / 5202 lines | 115 files / 4396 lines |
| studio/editor/inspectors JS | — | 21 files / 816 lines（含 index/chunks） |
| studio/editor 总计 | 135 files | 136 files（新增公共 index） |
| `studio-` 前缀 | 124 | 105 |
| app.js | 271 lines / 68 imports | 264 lines / 61 imports |

迁移 20 个既有模块，新增 `inspectors/index.js` 公共 facade，不复制旧文件、不保留
逐文件 re-export。

## 目录与命名

移到 `studio/editor/inspectors/` 并去除重复前缀：

- `primitives.js`, `shell.js`, `state-input.js`, `field.js`, `field-html.js`
- `image.js`, `address-html.js`, `hero-title-html.js`, `ticket-html.js`, `lifecycle-html.js`
- `item.js`, `item-html.js`, `product.js`, `product-html.js`, `page.js`, `page-html.js`
- `extra.js`, `chunks.js`
- 动态 chunk 入口：`selection-entry.js`、`page-entry.js`

## 公开接口与内部实现

外部消费者从 `studio/editor/inspectors/index.js` 获取：

- inspector shell / field / image / state-input
- page banner / traffic inspector factories
- item HTML helpers / extra inspector HTML
- inspectorChunks / lazyInspector

内部实现：

- `field-html.js`, `hero-title-html.js` 等 HTML renderer 仅由同组工厂引用；
- `item.js` / `product.js` 仅由 `selection-entry.js` 动态 chunk 入口组装；
- `page-entry.js` 仅由 `chunks.js` 页面 chunk 声明引用；
- `primitives.js` 是其他 editor HTML builder 复用的真正基础 helper，可由跨组直接引用。

## 引用与兼容

- 更新了全部静态 import（app、editor HTML builders、tests、quality/cloud scripts）。
- 更新 `inspectors/chunks.js` 的两个 source 路径；dist 路径保持
  `/studio/dist/selection-inspectors.js`、`/studio/dist/page-inspectors.js`，避免构建产物/预加载缓存路径变化。
- `quality/scripts/module-graph.mjs` 对 chunk source 的路径对照更新为新路径。
- 没有外部/HTML/动态路径再引用旧文件名；因此没有保留旧的逐文件转发入口。
- 旧文件名在 docs/tools 的历史审计记录中可能有文字引用，历史记录不改写。

## 验证

- `npm run architecture`：OK，app.js 基线从 271/68 收紧到 **264/61**。
- `npm run check:editor-build`：三组 inspector bundle、八个 editor、preview/offline export 全部检查通过。
- Inspector chunk unit：3 passed。
- targeted browser：field-focus / custom-page-nav / visitor-mode-handoff **13 passed**。
- 完整质量门禁结果以收口日志为准。
