# OnlyEvent 文档入口

这是当前源码的阅读地图。历史重构日志保留用于追溯，不是上手必读。

## 开始

- [项目 README](../README.md)
- [当前架构规范](../ARCHITECTURE.md)
- [开发约定](../CONTRIBUTING.md)
- [模块依赖约定](../DEPENDENCIES.md)
- [当前架构索引](onlyevent-architecture-current-2026-12-23.md)

## 架构与数据

- [项目数据字段审计](project-state-visitor-snapshot-audit-2026-12-23.md)
- [游客嵌套数据边界](visitor-nested-data-boundary-2026-12-23.md)
- [媒体生命周期审计](media-lifecycle-audit-2026-12-23.md)
- [媒体生命周期后续复核](media-lifecycle-followup-2026-12-23.md)
- [报名与征集业务复审](registration-collection-business-review-2026-12-23.md)
- [架构美学 Phase 41A](architecture-aesthetics-phase41-audit-2026-12-24.md)
- [架构美学 Phase 42–44](architecture-aesthetics-phase42-44-audit-2026-12-24.md)
- [架构美学 Phase 45–46](architecture-aesthetics-phase45-46-audit-2026-12-24.md)

## 模板与视觉

- [模板开发参考](template-references.md)
- [动画审计](animation-audit-2026-12-23.md)
- [跨浏览器验证记录](cross-browser-verification-2026-12-23.md)

## 验证与工程

- [质量检查入口](../quality/package.json)
- [测试体系与构建记录](onlyevent-architecture-review-2026-12-23.md)
- [动画/CLS/对象契约验收索引](onlyevent-architecture-closing-2026-12-19.md)

## 部署

- [Cloudflare Worker 部署说明](cloudflare-worker-deploy.md)
- [GitHub delivery workflow](github-delivery-workflow-2026-12-24.md)
- [Recovery baseline checkpoint](release-baseline-2026-12-24.md)
- [Round68 工程质量与 staging 准备](round68-engineering-2026-12-26.md)
- [分层测试策略](testing-strategy.md)
- [维护入口（当前系统边界/验证/数据/恢复/决策）](MAINTENANCE.md)

## History / Archive

以下为历史评审/复盘资料，保留原文用于追溯，不是当前规范：

- [第三阶段收口日志](onlyevent-architecture-closing-2026-12-19.md)
- [第三阶段最终评审](onlyevent-architecture-review-2026-12-23.md)
- [早期最终评审](onlyevent-architecture-final-review-2026-12-22.md)
- [交接评审](onlyevent-handover-review.md)
- [历史报告归档索引](archive/README.md)：已迁入9份根目录早期评审/交接报告，以及2份被新实测取代的阶段性性能/验收报告；归档内容不是当前规范。
