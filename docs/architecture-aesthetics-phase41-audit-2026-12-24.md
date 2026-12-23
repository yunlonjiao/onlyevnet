# 架构美学专项 · Phase 41A 目录/命名/依赖审计

生成器：`quality/scripts/audit-architecture-layout.mjs`
数据：`tools/architecture-layout-audit.json`
范围：`studio`、`cloud/src`、`quality/scripts`，排除 node_modules/generated；共 492 个 JS/MJS 文件。

本报告只审计，不移动文件。静态 import 统计不含 HTML 入口、动态字符串 import 与测试外部调用，因此 `zeroInbound` 只能作为核查线索，不能据此删除文件。

## 现状

- `studio/editor/`：135 files / 5202 lines。
- 其中 124/135 文件仍带 `studio-` 前缀（92%）。
- 33 个文件 ≤10 行，74 个 ≤25 行。
- 静态依赖入度为 0 的 4 个：`studio-entry.js`、`studio-custom-pages-entry.js`（HTML/dynamic 入口）、`studio-selection-inspectors.js`（疑似旧包装）、`studio-simple-inspectors.js`（需人工核动态引用）；不能直接判死代码。
- 4 个 export-only 文件：`studio-constants.js`、`studio-page-label.js`、`studio-publish-record.js`、`studio-selection-inspectors.js`；前三个均有 inbound，是转向/兼容 re-export，暂不删除。
- `studio/shared/` 12 files / 464 lines，职责较集中（数据契约、命令、快照、编辑器消息、社群等）。

## 建议归属（候选，未迁移）

| 当前示例 | 建议归属 |
|---|---|
| studio-entry.js / studio-boot.js / *-bootstrap.js | studio/bootstrap/ |
| studio-project-store.js / project-keys / history* | studio/project/ |
| studio-field-inspector*.js / studio-image-inspector*.js | studio/editor/inspectors/ |
| studio-item-*.js / studio-collection-*.js / studio-*-products*.js | studio/editor/collections/ |
| studio-desktop-*.js / desktop controls | studio/editor/desktop/ |
| studio-mobile-*.js | studio/editor/mobile/ |
| studio-storage.js / studio-cloud-sync.js | studio/storage/ or studio/sync/ |
| studio-publish*.js / studio-cloud-bootstrap.js | studio/publishing/ or bootstrap |

迁移前需要先处理：
1. 入口/预设动态加载路径与 generated 构建输入；
2. 测试与 arch 检查的 hard-coded 路径；
3. 一次只迁一个高内聚组，保留 re-export 过渡并由完整 455 browser 回归验证；
4. 不为纯搬迁而改动业务逻辑。

## 下一批审查输入

- 42A：33 个极薄文件逐一确认是真实可复用 helper、兼容 re-export，还是无意义包装；禁止仅按行数合并。
- 43A：检查空 catch、超时、默认值的来源，保留数据完整性/防丢失机制。
- 44A：从 app / projectStore / 命令 / save / send 建立一次修改的数据流图，检查重复保存/重复渲染。
