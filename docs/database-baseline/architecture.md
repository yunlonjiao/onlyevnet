# 正式架构目标

## 1. 身份认证：同源 HttpOnly Cookie 唯一

目标数据流：

登录/注册 → 服务端验证 → 写入 `__Host-onlyevent_session` HttpOnly/Secure/SameSite=Strict Cookie → 同一会话服务鉴权后台、Studio、项目 API、上传/下载和归档。

- 浏览器端的非敏感 `onlyevent-cloud-session-v1` 只保存用户名、userId、epoch 等 UI 提示；**不是凭证**、不存 token。
- 服务端只从 Cookie 读取会话；`Authorization: Bearer` 即使携带真实会话 token 也被忽略。
- 删除 `bearerToken` 认证回退、`/api/session/exchange`、`/api/session/retire-legacy`、客户端迁移/退役/双凭证分支、`COOKIE_SESSION_ONLY` 开关和生产/测试配置中的该变量。
- 保留会话过期、退出撤销、账号恢复、密码变更撤销、CSRF Origin 校验、权限与安全响应头；这些不是兼容包袱。
- 浏览器只调用本文件所在 origin 的 API（`PUBLISHER_ORIGIN = location.origin`）；旧 Pages 预览等跨站来源不再登录或写入，只能匿名只读或到正式后台操作。
- 测试允许重新登录，不再为了测试账号保留两套认证。测试夹具通过真实 Playwright Cookie/服务端 Set-Cookie 构造会话。

**已落地状态**：服务端、客户端、测试夹具和迁移测试已按上述目标改完；旧的 `session-cookie-migration.test.mjs` 和以 Bearer 迁移为主的浏览器用例已替换为 Cookie-only 与旧数据清理用例。旧浏览器里遗留的 localStorage token 会被忽略并删除，使用有效 Cookie 可恢复；没有有效 Cookie 就要求重新登录。

## 2. 数据库：正式 V1 基线 + 后续增量

### 目标目录

```text
cloud/db/migrations/0018_v1_baseline.sql      正式唯一基线，未来只读
cloud/db/migrations/0019_media_model_foundation.sql  统一媒体模型的 additively 基础表
cloud/db/legacy/v0/migrations/0001...0018      旧脚本原样归档，不再配置给可发布环境
cloud/db/legacy/v0/README.md + SHA256SUMS
```

### 版本规则

- 新库先应用 `0018_v1_baseline.sql`：此时 marker 为 **18**；再应用正式增量 `0019_media_model_foundation.sql` 后 marker 为 **19**，Worker 当前 `REQUIRED_SCHEMA_VERSION=19`。V1 是产品/数据库基线标签，不把内部版本降回 1。
- 基线内容来自现有最终结构：表、列、FK、CHECK、索引、触发器、视图、默认值；去掉只对旧库升级有意义的数据回填与 `IF NOT EXISTS`/`ON CONFLICT` 降级写入，`app_schema` 用普通初始插入。
- 旧 0001–0018 原样保留并计算摘要，永不编辑、改名后在新环境重放；新库不会把旧历史认作自己的前缀。
- 当前正式增量是 0019（仅新增全球对象登记与多值引用基础表，不切换回收）；以后修改继续新增 `0020+` 并同步升 Worker 要求版本；基线本身冻结，不能悄悄改。
- `schema.sql` 只是测试/最新结构镜像，不是可对旧库执行的迁移，也不能作为新库的唯一初始化证据。

### 发布门

- 正式 catalog 只接受从 `0018_v1_baseline.sql` 开始的严格有序迁移历史，并比较完整对象、触发器体、视图定义、列属性、marker。
- 旧库即使结构相同、marker=18，也归为 `legacy-v0`，永不自动升级或盖章成 managed-v1。
- `fresh` 只允许操作员显式 `bootstrap-v1` 到已确认的新隔离 D1；普通 release 不自动建库或初始化，不部署。
- `legacy-v0 / unmanaged-legacy / unknown-history / schema-drift / marker-mismatch` 全部阻断，不修表、不写 `d1_migrations`。
- 新目标声明独立 D1 ID、配置和迁移目录；旧 production/staging D1 ID 进入明确拒绝名单，未填真实新 ID 的占位配置拒绝任何远程动作。
- 备份目标必须随新库 ID 更新；不能“备份旧库、迁移新库”。发布后再次全量核对 schema，而不只看版本数字。

**状态**：离线部分已落地——旧 0001–0018 已归档到 `db/legacy/v0/migrations`，旧 production/staging 配置显式只指向该归档；`cloud/db/migrations/0018_v1_baseline.sql` 冻结并由 `db:schema:verify` 验证；`scripts/v1-database.mjs` 对新候选配置提供 V1 catalog、只读 inspect、显式 fresh-only bootstrap 和 managed-v1 post-apply 完整校验发布门，旧 ID/占位 ID/旧配置名被拒绝。**未创建新 D1、未导入数据、未修改远端、未部署；旧库仍由 v0 发布门服务。**

## 3. 图片资源：逻辑资产、派生表示、物理对象、使用引用、回收任务分开

### 长期模型

| 层 | 职责 |
|---|---|
| `assets` | 项目所有的逻辑原图身份、内容摘要、尺寸等编辑信息；项目内去重 |
| `asset_variants` | 不可变派生表示（如 w480 WebP）；ready 才能展示，失败/缺失回退原图 |
| 全局物理对象登记（建议 `media_objects`） | 以 `object_key` 唯一，记录原图/变体、摘要、大小、类型、存储状态；R2 删除必须按全局对象汇总所有引用 |
| V1 引用边（建议新表或代理键） | 草稿字段；在线真实 HTML 与 stages；历史版本 HTML 与历史 stages；投稿条目；未完成上传租约。边必须能表示同字段/同页多对象（occurrence/ordinal/media_key），不能再按 path 覆盖 |
| `media_release` | 可继续作为延迟回收工作队列：宽限、claim、删前复检、回收副本、可恢复；它不是“正在使用”的事实来源 |

### 必须保留的语义

- `/media/uploads/...`、`/media/variants/...`、`/media/collect/...` 等稳定 URL、配置 JSON 的 URL 格式、R2 现有 key 不改；否则已发布 HTML、历史、离线 ZIP、长期缓存全部受影响。
- 草稿、当前发布、阶段（含定时未公开）、历史主 HTML、历史 stages、项目副本、跨项目共享 key、投稿图片、回收站/恢复、账号删除、项目永久删除都必须有对应根与引用。
- 副本共享物理对象但各自有逻辑 Asset 行；按单项目资产“无引用”直接删 R2 会误删其他项目字节。
- 上传 R2 与 D1 非同一事务：需要租约、幂等登记、补偿/对账，不能把未知或未完成扫描当“无引用”。
- 多张图片由同一个 URL 或 HTML/CSS 字符串承载时，必须保留全部对象，而不是只记最后一条。

### 现有实现差距

- 当前旧清理仍只信 `page_media ∪ project_media ∪ document_media/pending`；`assets / asset_variants / asset_references` 不参与回收判定。
- `asset_references` 主键按 path 只存一个 Asset；历史页面 HTML 整页作为 `html` 字段会覆盖多图引用。
- `published` 引用来自项目配置而非真实发布 HTML；回滚不重建 published；stages 没有新 Asset 引用。
- 投稿上传尚未接入 Asset 链；变体写入既没有完整租约/补偿，又存在项目副本写入旧 `project_media` 后与共享对象不一致的问题。
- `ASSET_REGISTRY` 开关同时控制“写新引用”和“删新引用”，不是可随时翻转的安全灰度开关。

**状态**：已落地 additively 基础：0019 新增 `media_objects`（全局 object_key 物理登记）与 `media_object_references`（同字段/同页多 occurrence、按项目级联引用、对象删除 RESTRICT），Worker/schema 当前版本 19，并通过约束/迁移一致性测试。运行时已接入**影子元数据写入**：原始上传、变体上传、投稿上传登记 `media_objects`（同一 D1 batch 保留旧 project_media/asset 登记）；草稿保存与项目副本把新配置中已登记对象写成多 occurrence `draft` 引用，未知 key 跳过、旧引用替换、过期/失败审核请求不改赢家引用；新发布 HTML、被归档旧页面真实 HTML、回滚恢复的在线页面及回滚归档页面在同一 D1 batch 维护 `published`/`version` 引用，历史裁剪同步删除版本引用；当前阶段页面的实际 HTML 在发布、直接阶段更新、回滚中维护 `stage` 多值引用，归档版本引用的阶段 key 保留引用，直接替换和删站清理当前/全部相应引用，历史裁剪删除被裁阶段引用；投稿提交与条目引用同批写入 `collect` 多值引用，删除投稿会清理对应引用。旧数据回填、独立对账、旧清理删除后的状态同步、旧表停写和回收权威切换尚未做；当前仍保留旧链为唯一回收权威，`ASSET_REGISTRY` 默认关闭；不能宣称统一图片生命周期已完成。

只读影子对账工具 `cloud/scripts/media-v1-audit.mjs` 已提供：对导出的只读 SQLite 或测试 DB 比较旧保护集合（project_media/page_media/document_media/未索引 pending 文档）与新引用集合，报告 legacyProtectedButUnregistered、legacyProtectedButNotNewReferenced、newReferencedButNotLegacyProtected、registeredButNewUnreferenced、storageStateMissing 与释放队列；不写库、不删对象，不连接远端。当前尚未在真实导出快照运行。

## 4. 渲染：page-only 为新默认，完整 DOM 暂作回退

- `studio/renderer/directory-mode.js` 无显式输入时默认返回 page-only。
- 显式 `oeDirectoryPageOnly=0`、测试 global false、尚未 page-only 化的完整 DOM box 临时保留。
- 作用范围是使用共享 `#booths .booth-directory-rich` 的 01/02/03；04 专属画册与 05–08 不受该开关控制。
- Studio 新打开、新导出、新发布、定时阶段、新下载走 page-only；**已发布旧 HTML 内嵌自己的旧 runtime，不会自动改写**；需要重新发布或历史恢复。
- 回退分三层：源码/Worker 部署回退（D1 无迁移）、单次新会话 `?0`/global false（仅当 box 尚无 page-only attr）、已发布站点重新发布/版本回滚。不是一键热切换所有线上页面。
- 验收后先删 full-DOM 分支与测试，再决定是否删 opt-out；page-only 的 model/controller/export/visitor runtime 是主架构，不能误删。

**状态**：默认值和单元契约本轮已改；`sync-web` 需重建产物。现有 page-only 专项/通用浏览器回归、真实 staging、真机及无 JS/SEO 取舍尚需验收。性能数字是历史本地探针，不是生产 INP/成本证据。

## 5. 手机编辑器（后续）

逐步解除对桌面 DOM 结构、中文按钮文本和全局观察器的依赖，改为稳定语义接口/显式命令/局部订阅；保留现有视觉、布局、交互和云端/离线行为。属于 P1 结构整理，不与 Cookie、DB 或媒体回收切换混在一次发布中。
