# OnlyEvent 文档入口

这里只保留当前有效文档。历史评审报告、阶段审计、截图与旧原型已移出仓库，保存在本地
`C:\Users\32224\Documents\OnlyEvent-archive\2026-12-28-docs-cleanup\`，其中 `manifest.json`
记录原始路径与 SHA-256；它们不再作为当前规范。

## 开始

- [项目 README](../README.md)
- [当前架构规范](../ARCHITECTURE.md)
- [开发约定](../CONTRIBUTING.md)
- [模块依赖约定](../DEPENDENCIES.md)
- [后端与前端模块边界](frontend-modules.md)
- [当前完整架构与阶段状态](v1-baseline/architecture.md)

## 当前文档

- [Cloudflare 部署与数据库发布说明](cloudflare-worker-deploy.md)
- [环境与开关状态](ENVIRONMENTS.md)
- [维护入口：边界、验证、数据、恢复](MAINTENANCE.md)
- [媒体与数据保留政策](media-policy.md)
- [媒体生命周期审计 CLI](media-lifecycle-audit-cli.md)
- [报名提交重试确认](signup-retry-confirmation.md)
- [游客运行时说明](visitor-runtime.md)
- [模板开发参考](template-references.md)
- [可编辑项目备份设计](editable-project-backup-design-2026-12-26.md)
- [内容治理与历史保留政策设计](content-governance-history-policy-design-2026-12-24.md)
- [测试策略](testing-strategy.md)
- [界面修复流程](UI-FIX-SOP.md)

## 正式 V1 基线

- [V1 说明与执行顺序](v1-baseline/README.md)
- [正式架构目标](v1-baseline/architecture.md)
- [保留与淘汰清单](v1-baseline/keep-retire.md)
- [数据迁移方案](v1-baseline/data-migration.md)
- [2026-12-28 对照审查与范围冻结](v1-baseline/targeted-review-2026-12-28.md)

## 仓库根目录的当前契约

- [渲染与内容契约](../content-rendering-contract.md)
- [IP-ONLY 模板功能契约](../ip-only-functional-contract.md)
- [模板 QA 清单](../template-qa-checklist.md)
- [动效资源](../motion-resources.md)
- [设计参考](../design-references.md)

旧架构/数据快照、Round 记录、安全与性能审计、阶段 UI 截图、离线原型不再保留在当前源码树中；需要查历史时使用仓库外归档清单。
