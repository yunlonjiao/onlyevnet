# OnlyEvent 分层测试策略（Round68）

目标：把有限验证资源放在改动风险最高的层，不为每个文档/小改动重复跑上千项浏览器用例；任何层都不得用自动重试掩盖失败。

| 层级 | 何时执行 | 命令/范围 |
|---|---|---|
| 提交级静态/单元 | 每次提交 | `cd quality && npm run boundary:check && npm run architecture && npm run typecheck && npm run contract && npm run unit` |
| 相关核心浏览器 | 每次改游客/目录/导出/图片回退 | `cd quality && npx playwright test --workers=1 --retries=0 ./tests/directory-render-mode-contract.spec.mjs ./tests/image-variants-round66.spec.mjs ./tests/visitor-export-resilience.spec.mjs ./tests/visitor-late-recovery-round67d.spec.mjs` |
| Chromium 全量 | 合并/发布候选/本轮最终 | `cd quality && npm run smoke:shards`（`--workers=1 --retries=0` 按片记录） |
| 双模式全量 | 渲染模式/导出/runtime相关提交及发布候选 | 默认关闭四片，再 `OE_PAGE_ONLY_DEFAULT=1` 四片；当前默认验收每片122/116/114/… 以实际为准 |
| Firefox/WebKit 核心 | 改游客运行时/渲染/导出时 | `npx playwright test --browser=firefox ...` / `--browser=webkit ...`；本地浏览器工具可用时执行，不代表真机 |
| 大型数据/性能 | 性能相关改动及定期 | `measure-page-only.mjs`、`measure-directory-export.mjs`、`measure-image-*`、`probe-catalogue-large.mjs`；保存环境、fixture和口径 |
| 弱网/跨引擎图片 | 图片链路相关 | `measure-weak-network.mjs`、`diagnose-image-decode.mjs`、`probe-thumbnail-engines.mjs` |
| 真机 | 重要版本发布前 | Android/iPhone/微信/QQ；没有设备时明确“未验证”，不替代为通过 |
| 云端 staging/恢复演练 | 重大部署前及定期 | 需单独授权独立 Cloudflare 资源；`staging-preflight.mjs` 先做只读隔离检查，再执行 `ST01–ST20`，未授权不部署 |

原则：

1. 测试结果按“命令、浏览器、模式、提交、重试次数、日志”记录；失败先修复或写入 `docs/flaky-test-ledger.md`，不自动增加 retry。
2. `experiments/` 原型和 `quality/scripts` 探针不计入生产覆盖；正式代码不得 import experiments，由 `npm run boundary:check` 守卫。
3. `npm run check` 是本地完整门禁，包含 boundary/architecture/CSS/typecheck/contract/unit/smoke shards；日常可跑上面的分层子集，但合并前以完整门禁为准。
4. 云端真实成本/恢复/并发必须 staging 执行，当前本地模拟和字节算术不能写成生产账单或恢复演练通过。
