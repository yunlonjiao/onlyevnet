# 架构收口执行记录 · 2026-12-19

本文件记录四阶段「架构收口」的实际改动与验证边界。历史复审见
[onlyevent-post-refactor-audit-2026-12-17.md](onlyevent-post-refactor-audit-2026-12-17.md)；
本文件只把已经执行并有测试证据的部分计为完成。

## 0. 基线与提交

- 基线提交 `59c484aa`（工作区 659 个文件，含 studio 自 v8 的迁移）把此前未提交的实现固定下来；
  `f68f63d2` 补充忽略日志、截图目录、压缩包与本地归档。
- 全量浏览器回归（`OE_SKIP_VISUAL=1 OE_SHARDS=4 node quality/scripts/run-smoke-shards.mjs`）：
  shard 1/2/3/4 分别 98 / 109 / 90 / 82 项通过，合计 379 项，用时 20.7 分钟，0 失败。
  该轮在 Phase 1 改动之前执行。
- 当时 `node tools/check-architecture.mjs`、`check-duplication.mjs`、`check-important-baseline.mjs`、
  renderer 与 editor 两个 `tsc` 均通过。

## 1. 数据一致性边界

### 发布与回收站（B01）
- `cloud/src/projects/state.js` 增加 `ACTIVE_PROJECT_SQL`。
- `cloud/src/sites/publish.js`、`history.js`、`stages.js`：发布批次里归档历史、别名、站点、
  项目站点关系、阶段、发布地址、`project_publications`、`project_state.published_config_json`
  的每条写入都带上「项目未进入回收站」条件；最后一条读取用同一条件返回结果。
- 并发删除先落地时，发布返回 409 `PROJECT_STATE_CHANGED`，不再把站点改回 `active`，
  也不写入历史版本或发布时间。恢复项目后站点仍是暂停状态，需要再次发布。
- 测试：`api-test.mjs`「publishing cannot revive a project moved to the recycle bin mid-flight」。

### 上传文件与提交失败（B07）
- 发布前记录本次新上传的页面与阶段对象键。数据库批次失败或批次被拒绝时，通过
  `releasePages` 只删除**没有被任何表引用**的新对象；旧页面和旧阶段保持可读。
- `prepareStages` 在阶段上传中途失败时释放已上传的部分；`putSiteStages` 在批次失败、
  或项目已被删除时释放本阶段新上传的键。
- 测试：`a failed publish releases the page and stages uploaded for that attempt`，
  并发删除用例同时断言拒绝发布时对象集合回到操作前。

### 回收站与公开问答（B03）
- `cloud/src/forms/questions.js` 的 `askTarget` 通过 `project_state` 过滤掉回收站项目；
  报名与征集已按同一规则处理。恢复项目后问答设置保留。
- 测试：`moving a project to the recycle bin closes its public questions`。

### 图片引用（C02）
- `cloud/src/sites/manage.js` 的 `deleteSite` 在同一数据库批次里，把草稿已不引用的
  `project_media` 登记到 `media_release` 并移除登记；提交后调用 `scheduleMediaRelease`
  按同一引用计数启动 7 天等待。此前因为站点绑定而留下的草稿素材不再永久滞留。
- 测试：`deleting a site releases draft media that was kept only for its archive`。

### 图片清理竞态（C01）
- 迁移 `0007_media_claim.sql`：`media_release.deleting_at`；草稿重新引用时触发器同时清除
  `unreferenced_at` 和 `deleting_at`。`schema.sql` 同步。
- `cloud/src/media/cleanup.js`：先按条件领取（引用数重新计算）并标记 `deleting_at`；
  删除前再次核对领取；对象先暂存到 `recycle/<claim>/<key>`，删除原键，
  然后检查领取是否被引用写入收回；被收回时从暂存恢复原键和元数据。
- 测试：`a media object referenced again while its storage delete runs is restored`
  覆盖删除过程中重新引用后文件仍存在且可读、暂存清理、之后仍可正常回收。

### Phase 1 验证
- `node --test scripts/api-test.mjs scripts/migrations-test.mjs`：55 项通过（原 50 项 + 5 项新增）。
- `npm test`（cloud）：通过，包含 sync-web 构建、预算/配置检查、上述 55 项与 self-test。

### Phase 1 仍未覆盖
- 对象存储与 D1 无法同一事务：领取核对之后到实际 `SITES.delete` 之间仍有理论窗口，
  现有测试覆盖的是「删除执行期间被重新引用」的可复现路径，不代表彻底消除分布式竞态。
- C03（放弃投稿的暂存图片）、C04（注销账号与项目删除的素材口径）、C05（引用关系索引化）、
  C06（历史版本图片清单）仍保持原状；回滚发布的同类竞态尚未加守卫。
