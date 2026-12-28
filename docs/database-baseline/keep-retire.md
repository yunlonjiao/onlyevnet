# 保留与淘汰清单

## 必须保留

| 类别 | 保留内容 |
|---|---|
| 产品资产 | 八套模板及设计、活动样例、有价值测试项目、上传图片、站点/历史/阶段、投稿/报名/反馈/统计等业务数据 |
| 备份 | 旧 production/staging D1 完整备份、R2 对象清单/必要备份、旧库历史迁移 0001–0018 原件及摘要、可恢复的空库验证 |
| 安全 | Cookie 会话、退出撤销、账号恢复、改密/换绑撤销、Origin 校验、权限边界、输入/上传校验、CSP/安全头、日志脱敏 |
| 数据库 | 当前线上旧库及旧 Worker 仍可运行；迁移记录不改不删；app_schema 与完整结构检查；发布门和只读 inspect |
| 媒体 | 旧 `project_media/page_media/document_media/media_documents/media_release` 直到新权威稳定；现有 R2 key/URL；延迟宽限、共享保护、claim/复检、恢复副本；ASSET_REGISTRY 数据先保留 |
| 渲染 | page-only model/query/controller/view/export/visitor runtime；旧 full-DOM 至少在 staging、真机、回退演练通过前保留 |
| 运维/测试 | 回滚说明、备份目标、真实浏览器/故障注入/并发与迁移一致性测试、实际 staging 验收记录 |
| 产品规则 | 7 天媒体宽限、30 天回收站、现有配额/休眠等已批准政策；本轮不新增限制 |

数据/备份可能含密码哈希、邮箱、私人活动内容，不能复制进仓库、提交日志或普通聊天记录。

## 已淘汰（已落地）

- `purgeSiteCache` 及发布/删站/回滚/回收站手动 purge 与失败分支、对应旧测试。
- `db:remote` / `db:local` 整份 schema 执行入口。
- 已无调用者的 `consumeEmailToken`、`tokenFromReq`。
- 旧 Bearer 认证、`/api/session/exchange`、`/api/session/retire-legacy`、双凭证 fallback、客户端迁移/退役/retire-pending 状态、`COOKIE_SESSION_ONLY` 开关（本轮）。
- 以旧 Bearer 迁移为主体的测试；改为 Cookie-only、真实 Cookie 夹具与“旧 localStorage token 被忽略并清除”测试。

## 待淘汰（需满足条件）

| 对象 | 淘汰前条件 | 处理方式 |
|---|---|---|
| 旧交付脚本/文档/重复入口 | 确认无调用者，保留唯一当前入口 | 删除或归档，不保留多套发布顺序 |
| 旧库模式 v0 迁移作为可执行目录 | 新库 V1 基线与全量验证完成；旧库不再由新代码访问 | 旧目录只读归档；旧 ID 拒绝名单；不修改旧记录 |
| v0→后续兼容/旧库接管代码 | 新产品库/旧库处置明确；无活跃旧库服务 | 先停用，再删；旧远程备份继续保留 |
| 旧媒体旧链（project_media/page_media/document_media/media_documents 等） | 新模型覆盖所有根、影子/双写/对账完成、新权威稳定且旧表只读观察一个完整保留周期 | 分入口停写；先停旧判定，后停旧写；最后另行批准 DROP，V1 不要求物理删表 |
| `ASSET_REGISTRY` 布尔开关 | 拆分写入/判定模式并完成迁移；或产品明确不做并先做数据/引用回滚方案 | 不直接删表或翻转；淘汰时保留历史数据直到批准 |
| 完整 DOM 目录分支 | page-only 经 staging、真机、回退演练及发布窗口验收 | 先删 else/全量卡片/DOM fallback 与对应旧断言；再决定 opt-out |
| `/v8/` 旧地址 | 确认无页面/书签/脚本/外部依赖（含归档、测试、部署） | 重定向过渡后移除；保留必要归档 |
| 旧模板别名 | 查真实历史项目/旧链接需求与访问数据 | 仅无需求者淘汰，不能机械删除 |
| 更老 `[data-booth-search]/.booth-rich` 选择器兼容 | 确认不保旧导出 HTML 的兼容窗口结束 | 从新源码清；已发布旧 HTML 自嵌 runtime 不受影响 |
| 实验功能、重复状态、微型无职责模块 | 全仓调用者、路由、迁移、测试、文档核查，无产品依赖 | 按模块删除，不设置文件/行数 KPI |

## 明确不做

- 不为“干净”清空旧库、删旧备份、删旧 R2 对象或重写已发布/历史 HTML。
- 不直接搬动/重命名媒体对象 key，不把历史 URL 改成新格式。
- 不把测试时期所有数据都视为垃圾；账号/项目/图片按用户确认与审计筛选。
- 不删 page-only 核心/回退测试后发现没有回滚手段；不拿安全测试换代码量。
