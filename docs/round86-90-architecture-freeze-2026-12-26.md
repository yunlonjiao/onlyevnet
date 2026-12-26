# Round86–90 核心架构收尾记录（2026-12-26）

## Round86 生命周期兼容核对（只读）

新增 `cloud/src/media/lifecycle-audit.js#auditProjectAssetConsistency(env,projectId)`：

- 只读比较 `project_media` 与 `assets`/`asset_variants`/`asset_references`；
- 报告：legacy key 未登记、注册 key 缺 legacy 索引、变体 key 缺 legacy 索引、Asset 无引用、引用与项目不匹配计数；
- 明确 `readOnly:true, automaticAction:false`；**不写表、不建释放候选执行、不改变保留期限/自动删除**。
- 测试确认报告会显示 variant key 在 legacy index 的差异，且运行前后 media_release/asset_references/assets 数量不变。
- 本函数尚无真实数据 CLI/定时任务；没有完成从旧表到 Asset 引用的删除切换，旧 cleanup 仍只按 project_media/page_media/media_release/document 引用工作。auto 删除继续关闭，生命周期规则仍需产品决定。

## Round88 流式 ZIP64

`cloud/src/archive/zip-stream.js` 已扩展：

- 条目 local header 仍用已知 CRC/大小；中央目录字段超过4GiB或偏移超过时写 ZIP64 extra 字段，version=45；
- 条目数>65535、central directory 大小或偏移超过32位时写 ZIP64 EOCD record + locator + EOCD32 sentinel；
- 通过测试选项 `{forceZip64:true}` 验证 ZIP64 记录结构；生成的 forced ZIP64 被 Python zipfile 正确列出并 `testzip()` 返回 None；
- 普通小 ZIP 测试仍通过（经典 ZIP32 输出不变）。
- **限制**：单条目字节仍完整读入内存（一张超4GiB图片/文件不支持，会抛 `ZIP64_REQUIRED`）；真实 >4GiB 大归档、超65535条目压力、慢客户端/取消未在真实对象存储运行。预检 `findMissingMedia` 使用有界并发8；仍对每个 key 做 head/get 预检再流式 get（两次元数据/读取往返），无进度 UI、无异步任务。真实大活动性能待测。

## Round87 项目复制收尾状态

- 已具备：草稿引用范围筛选、批量读取源 assets/variants；**追加：Asset 与 Variant 的插入已改为一次 D1 batch，变体对象键的 project_media 写入同批，源项目无需逐条 repository 往返**；Asset 复制异常返回500并尽力回滚（前几条提交）。
- **追加幂等操作记录**：`0014_project_copy_operations.sql` 新增 `(user_id,request_key)` 操作表；`POST /api/projects/:id/duplicate` 支持可选 `Idempotency-Key`。完成请求重复同 key 返回200 `reused:true` 同一副本；处理中返回409 `DUPLICATE_IN_PROGRESS`；回滚失败保留 `rollback_failed` 并返回500 `DUPLICATE_ROLLBACK_FAILED`，之后同key返回409 `DUPLICATE_NEEDS_RECOVERY` 带 targetProjectId。无key旧调用行为保持。
- 仍未增加：进程崩溃后的自动续跑/取消任务、源项目版本快照、运维恢复界面；copying 行若崩溃会保持处理中状态需人工按 targetProjectId 检查。**追加客户端接入**：后台在线干净项目复制时生成 `copy-<localNewId>` 幂等键并调用云端 duplicate；待上传项目保存源 cloudId/key，由 project-sync 重试时复用同一 key；测试覆盖正常云端复制使用 helper/key/映射。部署前必须先应用 0014；**migration 0014 未应用真实/生产 D1**。

## Round89–90 错误/日志与开关评审

- 生命周期入口继续按 async batch 与查询拆分；旧 API 仍混用 `error`/`code` 文案；不要误称已完成统一日志。
- **追加请求定位**：`core/http.js#requestIdFor/withRequestId` 为所有 API 响应加 `x-request-id`（接受8–80位安全客户端值，否则 `req-<uuid>`）；entry.js 未捕获异常日志带 requestId，错误payload也带 requestId。**直接 return json 的业务错误目前只有响应头，不会自动写 requestId 字段**；统一错误信封/错误客户端显示仍需后续。
- **追加统一错误字段**：`withApiRequestId` 在 API 中间件层读取错误 JSON 并把 requestId 写入 `{ok:false,...}` payload；成功响应只加响应头。测试覆盖未知路由错误与抛出的 malformed JSON 错误。
- **追加结构化日志边界**：`core/log.js#structuredLog` 只输出白名单字段（level/module/operation/requestId/code/status/durationMs/path/method/stage/errorName），忽略密码/token/header/body/message/stack 等输入。入口未捕获异常改用 JSON 结构化 error 日志并带耗时/错误码；**追加：API 中间件对返回的 4xx/5xx 记录 safe warn/error 含 module=api/operation=request/requestId/status/durationMs/path/method**，成功请求仍不逐条打日志，业务模块 warn 仍未全部迁移，日志也尚无 code 字段（直接响应错误除外）。
- **追加日志路径归一化**：`normalizeLogPath` 去除 query，并将项目/站点/表单/条目/版本/征集/提问的路径参数改成 `:id/:formId/:entryId/:versionId/:slug` 模板；日志不再记录动态项目/报名ID。**追加业务错误码**：错误 JSON 的 code 同步写入内部响应头并进入 API 4xx/5xx 结构化日志（如 NOT_FOUND），测试验证请求日志带 code。业务模块自身 console.warn 仍未全迁。
- 开关现状：`OE_PAGE_ONLY_DEFAULT` 生产默认关闭；`ASSET_REGISTRY` 默认关闭（Asset/480变体正式能力均gated）；不新增开关。
- 退出计划：page-only 先 staging开启→真人验收→生产灰度→旧路径保留兼容；Asset Registry 先在隔离 staging 应用迁移、运行只读对照审计并处理差异→ staging启用→真实上传/发布/恢复验收→再评审生产。两者均**未授权实际开启/部署**。
- 兼容层：`project_media/page_media/media_release` 继续服务旧清理；新 Asset 引用未成为删除依据。先只读对照，禁止直接删除旧表/旧路径。

## 验证与边界

- Cloud `npm test`、`typecheck:cloud` 通过；全量 unit **288 passed**。
- 未改八套模板美术、动画、编辑能力；未部署生产/未改生产数据/R2；未增加资源配额/自动删除/休眠/收费。
- 本轮后建议暂停继续扩架构，先把真实 staging、恢复演练、旧数据只读审计差异和运营政策作为上线决策项，再进入产品体验阶段。
