# 架构美学专项 · 45A / 45B / 46A 审计与文档入口

## 45A 领域术语映射（内部规范，不改已存 DB/API）

| 业务概念 | 内部代码规范 | 现状 |
|---|---|---|
| 项目 | Project / project | `projectId` 等已统一；`templateId` 归属当前 presentation |
| 活动 | Event | 活动名称用 `eventName`；旅游/会场语义的 `venueMap`、`location` 保留 |
| 模板 | Template | `templateId`、`templates/` 已统一 |
| 嘉宾 | Guest | `guests[]`、Guest 对象契约已统一 |
| 社团 / 摊位 | Booth | 存储、API、visitor 均用 booth；`circle` 只用于视觉圆形裁剪、catalogue 的 CIRCLE LIST 标题等 UI copy，不再新增业务字段 Circle |
| 制品 | Product | `products[]`、Product 契约统一 |
| 街区 | Street | `streetOrder`、`streets[]`、`booth.street` 保留现有持久化名 |
| 报名 | Signup | `signup_forms`、`signup_entries`、`signupSubmit` |
| 征集 | Collection | `collect_forms`、`collect_entries`、`collectSubmit`；Submission 是通用提交记录概念，不替换现有 API 名 |
| 发布网站 | Site | `sites/`、`site.id` |
| 发布版本 | SiteVersion | 现有 history / publication 表与 API 保持兼容，不在本轮重命名 |
| 图片资源 | Media | `media/`、`project_media`、`media_release` |
| 项目快照 | ProjectSnapshot | `ProjectDocument`/presentation groups 保留既有 contract 名 |
| 游客快照 | VisitorSnapshot | `visitorSnapshot()` 为唯一公开入口 |

结论：`Booth` 与 `Circle` 没有内部数据字段混用；不进行大规模 rename，以免破坏兼容与测试。新代码应使用上表规范，现有 DB/API/持久化键保持。

## 45B 格式规范可行性

- 当前仓库没有 Prettier / ESLint 配置或依赖；代码主体存在历史紧凑写法（尤其 `studio/editor/`、渲染器 legacy 片段）。
- 直接全仓格式化会产生巨大 diff，并可能触碰模板 runtime string / exporter `toString()` 这类格式敏感代码；本轮不做机械格式化。
- 建议新建 `.editorconfig`/Prettier 配置仅覆盖后续修改文件；自动格式化前先排除 generated、模板 renderer 内嵌字符串、CSS baseline 相关纯文本。当前不安装新工具、不改 schema。
- 仍有价值的最小约定：新写/改写的业务模块使用 spaced blocks、早返回、具名 helper；不为了格式变化重写历史文件。

## 46A 文档入口整理

- 新增 `docs/README.md` 作为当前阅读入口，按“开始使用 / 架构与数据 / 质量验证 / 模板 / 部署 / 历史归档”分类链接。
- 现有根级 `README.md`、`ARCHITECTURE.md`、`CONTRIBUTING.md`、`DEPENDENCIES.md` 保留；历史长日志继续保留原文，不删除。
- 历史复审、旧评审、旧版本记录统一由 `docs/README.md` 的 History/Archive 区域索引；后续可再使用 `git mv` 渐进归入 `docs/archive/`，必须先确认没有外部引用。
