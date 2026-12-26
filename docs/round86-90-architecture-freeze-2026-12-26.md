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
- 本轮未增加：客户端幂等键/重复请求去重、进程崩溃恢复任务、源项目版本快照、删除失败登记表。若回滚本身失败仍只记录 warning，可能留下可识别但未清理的副本；需后续数据库级幂等/状态字段设计。当前自动删除关闭，不影响其他项目。

## Round89–90 错误/日志与开关评审

- 生命周期入口继续按 async batch 与查询拆分；旧 API 仍混用 `error`/`code` 文案；不要误称已完成统一日志。
- **追加请求定位**：`core/http.js#requestIdFor/withRequestId` 为所有 API 响应加 `x-request-id`（接受8–80位安全客户端值，否则 `req-<uuid>`）；entry.js 未捕获异常日志带 requestId，错误payload也带 requestId。**直接 return json 的业务错误目前只有响应头，不会自动写 requestId 字段**；统一错误信封/错误客户端显示仍需后续。
- 开关现状：`OE_PAGE_ONLY_DEFAULT` 生产默认关闭；`ASSET_REGISTRY` 默认关闭（Asset/480变体正式能力均gated）；不新增开关。
- 退出计划：page-only 先 staging开启→真人验收→生产灰度→旧路径保留兼容；Asset Registry 先在隔离 staging 应用迁移、运行只读对照审计并处理差异→ staging启用→真实上传/发布/恢复验收→再评审生产。两者均**未授权实际开启/部署**。
- 兼容层：`project_media/page_media/media_release` 继续服务旧清理；新 Asset 引用未成为删除依据。先只读对照，禁止直接删除旧表/旧路径。

## 验证与边界

- Cloud `npm test`、`typecheck:cloud` 通过；全量 unit **288 passed**。
- 未改八套模板美术、动画、编辑能力；未部署生产/未改生产数据/R2；未增加资源配额/自动删除/休眠/收费。
- 本轮后建议暂停继续扩架构，先把真实 staging、恢复演练、旧数据只读审计差异和运营政策作为上线决策项，再进入产品体验阶段。
