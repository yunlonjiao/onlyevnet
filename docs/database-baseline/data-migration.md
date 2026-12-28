# 数据迁移与切换方案

本方案不授权任何远端操作。涉及创建/删除 D1、R2 复制/删除、域名绑定、生产切换、不可逆导入时，必须由操作员在已授权环境显式确认。当前没有执行远端导出、创建或迁移。

## 一、新数据库与有价值项目

### 阶段 0：保留证据和备份

1. 对旧 production/staging D1 分别做完整、可验证的备份到仓库外受限目录并计算 SHA-256；本地空 SQLite 试恢复。`wrangler d1 export --remote` 可能让导出期数据库短暂不可用，不能当无扰动测试自动执行。
2. 另外导出 R2 key、大小、必要摘要和绑定关系清单；D1 导出不包含 R2 字节。旧库、旧桶、历史脚本继续原样保留。
3. 只读盘点旧库结构/记录/业务价值，给测试账号、项目、图片分类；不删除旧数据。

### 阶段 1：新建隔离候选库

- 操作员显式创建一个**新的 D1 ID**，先 staging 候选，不重用 production/staging 旧 ID，不覆盖旧库。
- 用正式冻结的 `0018_v1_baseline.sql` 由零初始化，再应用正式增量（当前 `0019_media_model_foundation.sql`）：新库最终 marker **19**，业务表为空，仅有 0019 新增的媒体元数据基础表结构。
- 验证全部表/索引/触发器/视图、marker、`foreign_key_check`、`integrity_check`；不能把 marker 数字当成新旧库谱系可互换。
- 正式基线与 V1 离线校验/候选配置发布门已按 [architecture.md](architecture.md) 第 2 节落地但仍未对真实库执行；旧库只会被 v1 工具归为 `legacy-v0`/拒绝，不要对旧库套新目录或自动初始化。

### 阶段 2：选择性导入价值数据

建议只导入显式允许的表和列，不整库 raw restore：

| 分组 | 建议 |
|---|---|
| 优先保留 | 经筛选的 `users`、`projects`、`project_members`、`project_state`、`project_publications`、`sites`、`project_sites`、`site_versions`、`site_version_stages`、`site_aliases`、`site_stages`、`signup_forms/entries`、`collect_forms/entries`、`questions`、`ask_settings`、`feedback` 等确有业务价值且有对应 R2 的内容 |
| 视需要保留 | `site_stats/site_channel_stats/site_device_stats/site_click_stats` 等分析数据；不是运行必需 |
| 媒体元数据 | `project_media/page_media/assets/asset_variants/asset_references` 仅当目标 R2 有对应对象且确定保留该功能时导入；只导行会断图，不能未授权绑定生产桶或复制生产私有资源到公开仓库 |
| 禁止原样导入 | `sessions/account_recovery/auth_email_tokens`（凭证时效/安全）、`rate_limits`（会锁人）、`project_copy_operations`（临时幂等状态）、`media_release`（可能触发实际删除）、`media_documents/document_media/indexed_pages/missing_pages`（可重建索引/派生队列）、`app_schema/d1_migrations/sqlite_*` |

- 外键先父后子；媒体相关只导确实可用的原图/变体元数据。不要关闭 FK 绕过顺序。
- 导入 `projects/project_state/collect_entries` 可触发重建 `media_documents`，因此派生表刻意不原样导入。
- 导入前在本地用基线+清洗数据重建验证；对候选 D1 只读比较每表行数/主键集合或规范化摘要、关键 JSON/时间戳/站点关系、marker 与触发器/视图；staging 登录、项目打开、发布、访客页、媒体读取逐项验收。

### 阶段 3：切换

- 读旧库的准备工作会让复制数据变旧；正式切换需维护/写冻结窗口，重新导出最终一致的数据，导入并核验，再由新配置指向新 D1、部署兼容的新 Worker。
- 保留旧库/R2/备份到明确退役批准。切后已有新写入，回滚旧 Worker+旧 D1 会丢窗口后的写入；不能宣称无损自动回滚。
- 旧库不转换为新谱系；若继续服务则继续使用旧配置/Worker，两套不混杂。

## 二、图片资源统一迁移

### 目标边界

保持 `assets`（逻辑资产）、`asset_variants`（不可变派生）、全局物理 `object_key` 登记、统一多值引用边、`media_release`（延迟队列）职责分离；现有 URL/R2 key 不变。详细模型见 [architecture.md](architecture.md) 第 3 节。

### 阶段 A：冻结、清点

- 当前 `ASSET_REGISTRY` 保持关闭/冻结，不继续叠加新功能。先核实生产实际 Worker、D1 历史、cron/INACTIVE_DAYS 等运行状态（文档与配置存在不一致，不能假设旧 GC 没运行）。
- 对导出 D1 做只读审计并按 object_key 分类：仅旧登记/仅新登记/两者/跨项目共享/缺失 R2/无引用候选；R2 清单交叉核对。
- 不移动/重命名对象、不改历史 HTML；不在审计阶段删除对象。

### 阶段 B：additive 模型修正（仍不切换回收）

- 新增物理对象登记、V1 多值引用边、上传租约与幂等补偿；不要直接改已执行 migration 或旧 `asset_references` 主键。
- 修真实来源：草稿字段、在线实际 HTML、当前/历史 stages、version HTML、collect entries；回滚重建 published，裁剪/阶段更新同步；同字段/同页多图全部保留。
- 副本与删除在级联前以同事务候选/墓碑/outbox 记录对象级候选；共享 key 由全局可达性仲裁。
- `keys.js` 作为唯一遍历入口；限制单批语句/HTML 大小，重试和断点续跑；未知/未完成不当无引用。
- 先补专项测试：同字段多图、同页多图、过回滚、stage-only、共享副本、投稿废弃、删账号、故障重放。

### 阶段 C：回填 + 影子 + 双写

1. 用幂等分批回填把旧登记、真实根、R2 清单映射到新物理对象/变体/引用；同字节不同 key 保留别名，不能静默合并丢历史 URL；旧孤儿不自动删，独立报表。
2. 影子计算对比旧写入与新计划；再双写，新写入与对应业务 D1 修改同批/outbox 幂等重试。**此阶段旧清理仍是唯一删除权威，新表不驱动 R2 删除。**
3. 多轮对账：所有活跃根漏引用=0、未知/未完成=0、旧称在用而新称无引用=0、共享可解释；跨过一个完整媒体宽限/回收站周期并覆盖真实 staging 故障演练。

### 阶段 D：新权威渐进接替

- 先“保守双仲裁”：新模型和旧模型都认为不可达才进入宽限队列；任一不确定/称在用就保留。旧模型可能保守泄漏，但不应早删。
- 先处理等价候选，再单独审核旧模型泄漏的积压；不借切换顺手大清理。按项目/账号 canary，保留延迟、claim、删后再确认与恢复副本。
- 稳定后再停旧清理判定，然后按入口停旧写；`media_release` 可保留为新的延迟任务队列，但要区分旧/新候选来源。
- 旧表转只读审计镜像，观察完整周期后才评估 DROP；V1 不要求物理去表。

### 回退

- 影子/双写：关新写入/判定即可，回旧链，旧表一直完整。
- 已切新判定但旧双写仍在：判定退回旧链或双仲裁，宽限中候选可由旧保护恢复；已物理删除只能靠恢复副本/备份。
- 已停旧写后不能直接回旧 Worker；先暂停新 GC，用新引用重建旧索引或恢复切写前备份。因此停旧写是最后、不可即时降级的步骤。
- 每次 DDL/回填/切判定/停写前分别备份 D1 与 R2 清单，在隔离环境验证联合恢复；历史 ZIP 不等于数据库+R2 全量备份。
