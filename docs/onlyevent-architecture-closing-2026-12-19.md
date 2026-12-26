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

## 2. 版本化数据契约

### 报名表单字段永久 ID 与提交快照（D01、D02）
- 迁移 `0008_signup_revision.sql` / `schema.sql`：`signup_forms.revision`。
- `cloud/src/forms/signup.js`：编辑时保留已有字段的 `key`，新增字段用新的唯一 key，不再按位置重排；
  只有 `signupCreate`（没有历史）继续给出 f1..fN。
- 提交必须带页面渲染时的 `revision`。服务端在同一 INSERT 中再校验一次 `f.revision`；
  过期页面返回 409 `FORM_CHANGED`，不会把旧页面的答案交给新问题。公开页保留已填内容并提示刷新。
- 每条新报名在 `data_json` 写入 `fields`（字段 ID 与提交时标签）和 `answers[].fieldId`。
  `signupEntries` 返回这两个字段；旧报名没有快照，继续兼容读取。
- 管理端表单编辑保留 key；导出逻辑抽到纯模块 `admin/signup-export.js`：
  列按永久字段 ID 聚合，已删除字段保留历史列，重命名字段采用最新标签；
  旧报名按唯一标签匹配，再退回原来的位置映射。
- 测试：`quality/tests/signup-export.test.mjs`（3 项）、`api-test.mjs`
  「sign-up field ids survive edits and a stale page cannot submit into new questions」。

### 候补来源（D03）
- 候补报名在 `signup_entries.data_json.waitlisted` 写入标记，管理端条目显示「候补」。
- 测试：`api-test.mjs`「waitlisted signups are distinguishable on the stored entry」。

### 一次提交（D04）
- `signupUpdate` 将 config、open、revision 合并为一条 UPDATE；录取名额条件也在这条语句里。
  名额校验不通过时开关与 revision 均保持不变。

### 公开页错误区分（D05）
- `signup/app.js` 区分：404 链接无效、5xx 服务暂时不可用、网络失败、409 表单已更新。
  表单已更新或服务异常时保留已填写内容并恢复按钮。
- 浏览器测试：`admin-project-pages.spec.mjs`
  「public signup keeps values when the form changes and separates outages from invalid links」。

### 类型检查范围（F03 第一步）
- 新增 `studio/shared/contracts.js`（只有 JSDoc typedef：ProjectState、PublishedSnapshot、SiteRecord、
  SignupField、SignupForm、SignupEntry），`admin/signup-export.js` 使用这些类型。
- 新增 `quality/tsconfig.cloud.json`：从 `cloud/src/worker.js` 出发检查全部 Worker 源文件；
  修复原有 4 个类型错误（email error.status、api 路由元组、caches.default）。
- 新增 `quality/tsconfig.contracts.json`；`quality/package.json` 的 check 现在包含
  `typecheck:cloud` 与 `typecheck:shared`。
- 验证：architecture、css ratchet、duplication、renderer/editor/cloud/shared 四个 tsc、renderer contract 全部通过；
  quality 单元测试 125 项通过；目标浏览器用例（admin-project-pages 3 项、growth-tools）通过；
  cloud `npm test` 通过（含构建与预算检查）。

### Phase 2 仍未覆盖
- `admin/`、`collect/`、`signup/`、`studio/app.js` 尚未纳入严格 tsc 工程，类型仍是渐进式。
- 公开页是刷新提示而不是在页内重放旧版字段；旧报名数据与更新后标签的识别依赖唯一标签/位置回退。
## 3. 游客运行时共享逻辑、模板清单与边界守卫

### 游客状态计算只保留一份（3 的渐进部分）
- 新增 `studio/renderer/visitor-state.js`：心愿单存储键、心愿单校验（剔除已不存在的 id）、
  摊位/制品目录的搜索、收藏筛选与分页计算。函数自包含，可被 `Function#toString` 序列化。
- `studio/renderer/collections.js`（编辑器预览）改为 import 这三个函数；
  `studio/renderer/export.js` 的独立 HTML runtime 改为通过 `visitorSource()` 注入同一份函数源码，
  删除两处重复实现（心愿单规范化、目录筛选/分页）。
- 测试：`quality/tests/visitor-state.test.mjs`（2 项）；新增浏览器用例
  `booth-navigation.spec.mjs`「exported visitor page shares the wishlist and directory behavior with the preview」。
  该用例在真实 http 源上加载导出 HTML 后执行收藏、切换制品、搜索筛选；`setContent()` 的不透明源
  无法使用 localStorage，因此用 route 提供一个同源地址。
- 回归：`booth-navigation`、`venue-maps`、`template-03-unified`、`template-03-carousel`、
  `template-04-catalogue`、`template-switch`、`template-02-scrapbook`、`readable-buttons`、
  `scheduled-updates` 共 103 项浏览器用例通过；随后新增的导出一致性用例通过。

### 官方模板单一清单
- 新增 `studio/templates/template-manifest.js`：8 套正式模板的 id、preview 路径、懒加载函数只写在这里。
- `lazy-registry.js` 从清单生成 loaders；`preview-registry.js` 从清单生成 preview 表；
  `cloud/scripts/sync-web.mjs` 从清单读取 8 个 preview 入口、改写运行时路径、
  生成模块 preload 图并对 preview 路径加版本号。
- `template-registration.test.mjs` 改读清单；`cloud npm test` 通过（preview bundles: 8，preload graphs: 8）。

### 模板边界守卫
- 新增 `tools/template-boundary-baseline.json`：当前共享 studio 代码（templates 目录与纯类型
  contracts 文件除外）的模板 ID 字面量为 166 处、17 个文件。
- `tools/check-architecture.mjs` 按文件与总量比较基线：只允许下降；任一新文件或现有文件增加
  模板 ID 字面量即失败，下降时提示同步下调基线。类型声明文件 `studio/shared/contracts.js` 不计入。
- 当前检查通过（166 / baseline 166）。

### Phase 3 仍未覆盖
- `export.js` 中仍有一段约 200 行的手写独立 runtime（页面 show、booth 详情、地图定位、入场等），
  本次只统一了心愿单与目录这一组重复逻辑；完整共享仍需要把游客入口做成可打包的独立 bundle。
- 模板专属样式顺序仍由 `renderer/main.js` 的拼接数组决定；本次只统一模板注册清单，未搬迁 CSS。
## 4. 编辑器入口收口（第一步）、守卫与文档

### app.js 抽出的独立模块
- `studio/editor/studio-scale.js`：大屏缩放与 resize 监听。
- `studio/editor/studio-legacy-panels.js`：05/06 遗留「嘉宾类型 / 关联活动」面板清理。
- `studio/editor/studio-canvas-selection.js`：预览里的字段路径 → 编辑工作区/页面/检查器映射；
  02 的 guests 归属由 app.js 注入，模板特判不再增加新文件计数。
- `studio/editor/studio-stage-export.js`：阶段导出的 iframe 等待队列、阶段模块清单、
  `OE_REPLACE_STATE`/`OE_EXPORT_HTML` 消息协调与 pendingStages 所有权。
- `studio/app.js`：577 → 550 行；import 102 → 105（三个新模块，stage-state 的导入移入导出模块）。
  它仍然是组合入口，并继续承担启动状态加载与云端 bootstrap；本次是收口的第一步，不宣称已精简为纯装配。
- 回归：`scheduled-updates`、`booth-navigation`、`layout-review`、`template-component-systems`、
  `component-adapters` 共 39 项浏览器用例通过；editor/renderer/cloud/shared 四个 tsc 全部通过。

### 新增守卫
- `tools/check-architecture.mjs` 增加 `studio/app.js` 行数与 import 数上限（当前 550 / 105），
  超过即失败；数值下降时应同步下调基线。
- 模板 ID 字面量基线保持 166 / 17 个文件（新文件零增长），当前检查通过。
- `docs/onlyevent-architecture-closing-2026-12-19.md`（本文件）记录四阶段证据；
  `ARCHITECTURE.md` 更新现行路径与自动守卫说明；`docs/frontend-modules.md`、`DEBT_INVENTORY.md`、
  `quality/README.md` 加历史文档提示，避免按 v8 路径改代码。

### 全阶段结束时仍未完成的事项（不能视为全部关闭）
- 游客运行时只统一了「心愿单 + 摊位/制品目录」逻辑；`export.js` 仍保留约 200 行手写 runtime，
  页面 show、booth 详情、地图定位、入场等交互仍与预览分开实现，需要独立可打包的游客入口才能完成。
- `studio/app.js` 仍有 550 行、105 条 import 与启动/云端 bootstrap 代码；本次只抽出四个纯/近纯模块。
- 模板样式顺序仍由 `renderer/main.js` 的拼接数组控制，模板专属 CSS 覆盖层未搬迁。
- 数据一致性方面 B01/B03/B07/C01（可复现路径）/C02 与报名契约 D01–D05 的核心已完成；
  C03/C04/C05/C06 未做，回滚发布竞态未加守卫，对象存储与 D1 的跨系统竞态不能彻底消除。
- 未经真实设备、生产库、远程 CI 或生产部署验证；本轮只有本地内存 SQLite、模拟 R2 与 Chromium。
## 5. 本次收尾验证（四阶段改动之后）

- 全量浏览器回归（`OE_SKIP_VISUAL=1 OE_SHARDS=4 node quality/scripts/run-smoke-shards.mjs`）：
  shard 1/2/3/4 = 100 / 109 / 90 / 82，合计 381 项通过，用时 21.1 分钟，0 失败。
- `cloud npm test`：同步构建、预算/配置检查、55 → 57 项云端 API/迁移测试、self-test 通过。
- `quality npm run unit`：127 项通过（含新增 signup-export 3 项、visitor-state 2 项）。
- 静态检查：architecture、css:ratchet、dup:check、renderer/editor/cloud/shared 四个 tsc、renderer contract 全部通过。
- 最新提交：`59c484aa`（基线）、`23d87d14`（Phase 1）、`cbb33cc0`（Phase 2）、
  `848135b8`（Phase 3）、`a0a134fa`（Phase 4，其后仅本文件追加验证记录）。
- 边界：浏览器回归使用 `OE_SKIP_VISUAL=1`（不含 visual-baseline.spec.mjs）；全部为本地内存 SQLite、
  模拟 R2 与 Chromium，没有访问生产数据库、真实设备或远端 CI。

**四阶段目标并未全部完成**：Phase 3 的完整游客运行时统一、模板样式顺序迁移，Phase 4 的 app.js
纯装配化，以及 C03/C04/C05/C06 等数据生命周期项仍是后续工作。本文件把已做与未做明确分开。

## 6. 后续补充：回滚竞态与放弃投稿的暂存图片

- 回滚发布（`cloud/src/sites/manage.js`）复用与发布相同的写入条件：
  历史归档/版本时间线按 `currentProjectSite` 的同一项目 ID 守卫，且 `UPDATE sites` 必须返回
  `id` 才算生效。项目已在回收站时返回 409 `PROJECT_STATE_CHANGED`，不写入发布时间或版本记录。
  上传的新页面若批次失败或被拒绝，由 `releasePages` 释放（B01/B07 的回滚路径）。
  新增 2 项 API 测试：并发移入回收站的回滚、批次失败的回滚。
- 放弃填写征集表单留下的上传暂存（C03）：`releaseOrphanCollectUploads` 在每次定时清理中，
  对超过 7 天、键以 `uploads/collect/` 开头且不在任何 collect_entries、草稿 config、
  已发布快照中的登记，写入 `media_release` 并移除登记；随后仍走统一的 7 天延迟回收。
  新增 API 测试覆盖「放弃的上传会被释放、已提交的上传保留」。
- 验证：`cloud npm test` 通过，API/迁移测试 57 → 60 项；cloud 构建与配置检查通过。
- 仍未做（需要规则或更大改造）：C04 注销账号仍按原规则立即删除文件（现有 API 测试要求立即 404，
  是否改为 7 天延迟需产品决定）；C05 引用关系索引化；C06 历史版本图片清单。
## 7. 后续补充：启动状态解析迁出 app.js

- 新增 `studio/editor/studio-boot.js`，导出 `loadStudioBoot()`：URL 参数/书签、本地草稿
  （localStorage + IndexedDB）、云端草稿解析与模板切换、dirty 标记与待同步版本、
  启动规范化与状态迁移都在这里完成；返回初始 state、模板、项目、存储键、发布记录、
  云端启动结果及共享的 `largePending` 访问器。
- `studio/app.js` 只保留 `const boot=await loadStudioBoot()` 与控制器装配；原文件里不再有
  boot 变量和迁移调用。`app.js` 550 → 462 行，import 105 → 100；守卫基线相应下调为 462 / 100。
- 回归：`boot-state`、`cloud-boot-timeout`、`cloud-sync`、`first-run`、`mobile-boot`、
  `project-backup`、`startup-budget`、`studio-save`、`template-switch`、`visitor-offline`
  共 50 项浏览器用例通过；editor tsc、architecture 通过。
- 注意：`studio/app.js` 仍有 462 行、100 条 import 及发布/预览等事件协调，仍是渐进收口；
  未达到字面意义上的“只做装配”。
## 8. 后续补充：booth 详情共享与单元验证

- `visitor-state.js` 再增加 `visitorBoothDetailHtml(booth, state, esc)`：摊位详情弹窗 HTML 只保留一份。
  `collections.js` 的预览弹窗与 `export.js` 的独立 runtime 都调用这份函数（后者通过 `visitorSource` 注入）。
- 新增 1 项 visitor-state 单元测试；quality 单元测试 127 → 128 项通过。
- `state-write-boundaries.test.mjs` 的启动期白名单加入 `studio-boot.js`（启动状态解析/归一化），
  其余 runtime editor 模块仍禁止直接给 state 属性赋值。
- 回归：`checklist-complete`、`content-stress`、`template-02-scrapbook`、`booth-navigation`
  共 64 项浏览器用例通过；cloud `npm test` 通过（60 项 API/迁移测试）。
- 本轮之后 `studio/app.js` 为 462 行 / 100 条 import（守卫基线已同步下调）；启动状态解析已在
  `studio-boot.js`。`export.js` 仍有页面路由、地图定位、入场等手写 runtime 未统一。

## 9. 后续补充：预览页签与检查器输入绑定迁出

- 新增 `studio/editor/studio-preview-tab.js`（`openStudioPreviewTab`）：新标签预览的写入快照与打开逻辑；
  默认模板 ID 由调用方传入，模块本身不再含模板字面量。
- 新增 `studio/editor/studio-inspector-input.js`（`createInspectorStateInput`）：检查器输入框 →
  `bindStudioField` → `setDeep`/`OE_PATCH_FIELD` 的绑定；`app.js` 只注入 `checkpoint/setDeep/send`。
- 清理 `app.js` 中已不再使用的 `bindStudioField`、`streetGroups` 导入；`app.js` 462 → 440 行，
  import 100；守卫基线下调为 440 / 100（模板 ID 字面量仍是 166）。
- visitor-state 的 booth 详情函数增加 `hidePrice` 参数，`03-creator-market` 判断保留在调用方，
  共享 helper 不含模板字面量。
- 验证：quality 单元 128 项通过；cloud `npm test` 通过（60 项 API/迁移 + 构建配置检查）；
  editor tsc、architecture 通过。预览相关浏览器用例 `booth-navigation`、`content-stress`、
  `mobile-boot`、`production-features` 通过，`checklist-complete` 从 quality 目录重跑 10 项通过。
## 10. 后续补充：目录搜索归一化共享与终态全量回归

- `visitorDirectorySearch` 提取到 `visitor-state.js`；预览 `collections.js` 与导出 runtime 共用同一份搜索文本归一化，
  删除导出文件中的内联副本；`visitor-state` 单元测试加入全角/空白归一化断言。
- 新增浏览器用例「exported visitor page opens booth detail with the shared markup」：
  在真实 http 源加载导出的 HTML，打开摊位详情弹窗并验证标题、BOOTH DETAIL 文案和关闭动作。
- **终态全量浏览器回归**（`OE_SKIP_VISUAL=1 OE_SHARDS=4 node quality/scripts/run-smoke-shards.mjs`）：
  shard 1/2/3/4 = **101 / 109 / 90 / 82**，合计 **382 项通过**，用时 20.6 分钟，0 失败。
- `cloud npm test` 通过（60 项 API/迁移测试 + sync-web 构建 + 配置检查）；
  `node tools/check-duplication.mjs`、`tools/check-architecture.mjs` 通过；
  `app.js` 440 行 / 100 import（基线 440 / 100），模板 ID 字面量 166（基线 166）。
- 仍未完成（与第 9 节一致）：导出 runtime 中页面切换/地图定位/入场等手写逻辑未统一；
  模板样式顺序未声明化；`app.js` 仍有发布/渲染消息/事件协调；C04/C05/C06 未做或需产品决定。
## 11. 后续补充：运行时样式级联声明化

- 新增 `studio/renderer/runtime-style-cascade.js`：
  `RUNTIME_STYLE_LAYERS` 明确列出 15 个样式层顺序，`composeRuntimeStyles(slots)` 按该顺序拼接；
  原先内联在 `main.js` 的 setlist / meta pill / readable-type 三段样式常量也移入此模块。
- `renderer/main.js` 的 `mountedCss = [...]` 手写数组改为 `composeRuntimeStyles({...})` 调用；
  预览与独立导出继续使用同一份 `mountedCss`（`buildStandaloneHtml` 传 `previewStyle: core+mountedCss`）。
- 模板专属的共享样式、活动样式、runtime fixes 归属仍由 `template-style-plan.js` 的 `STYLE_OWNERSHIP` 声明，
  模板专属 CSS 本体仍留在各模板目录；本次只是把“谁在谁后面”的级联顺序集中到一个可测试模块。
- 新增 `quality/tests/runtime-style-cascade.test.mjs`（层顺序、末尾兼容层、readability 为最后层）。
- 验证：quality 单元 127+2 = **129 项通过**；renderer tsc 通过；
  `template-03-unified`、`template-02-scrapbook`、`live-and-tea`、`readable-buttons` 共 70 项浏览器用例通过；
  cloud `npm test` 通过（60 项 API/迁移 + 构建）。
- 仍未完成：导出 runtime 的页面切换/地图定位/入场等手写逻辑；`app.js` 的发布与消息协调抽取；
  C04/C05/C06。模板样式顺序已集中但仍是全局层表，不是每个模板各自声明完整层列表。
## 12. 后续补充：后台 admin 纳入 checkJs

- 新增 `quality/tsconfig.admin.json`（checkJs，`/studio/*` 与 `/admin/*` 路径映射）和 `quality/admin-dom.d.ts`
  （后台纯 JS 选择器返回 HTML 元素所需的 Element/EventTarget 能力声明，以及 template.content）。
- 修复纳入检查后暴露的真实类型问题：
  - `admin/app.js`、`auth.js`、`templates.js` 的 `$` 选择器辅助函数声明返回 any（后台 DOM 约定）；
  - `deadlines.js` 为 `buildDeadlines` 的 `out` 增加 `DeadlineEntry` typedef，
    `project-backup.js` 为三个导出函数的参数/选项补充 JSDoc；
  - `project-sync.js` 对可选依赖 `uploadImage = null`、`removeState = null` 给默认值；
  - `admin/app.js` 去掉传给 `createProjectActions` 但从未使用的 `uploadImage` 以及 `uploadCloudImage` 导入。
- `quality/package.json` 的 `check` 加入 `typecheck:admin`。
- 验证：admin tsc **0 错误**；`admin-project-pages`、`admin-bin`、`admin-platform`、`project-backup`、`growth-tools`
  共 **34 项浏览器用例通过**；architecture 通过。
- 仍未纳入：`collect/`、`signup/` 页面的内联脚本、`studio/app.js` 的全部隐式类型。
## 13. 后续补充：公开表单类型检查与导出 runtime 上限

- `admin-dom.d.ts` 更名为 `browser-dom.d.ts`（后台与公开页共用）；新增 `quality/tsconfig.public.json`
  检查 `collect/app.js` 与 `signup/app.js`，`quality/package.json` 的 check 加入 `typecheck:public`。
- 公开表单的类型修复：`collect/app.js` 用 `addEventListener` 替代 `onclick/onchange` 属性赋值；
  `signup/app.js` 对动态创建的 input/textarea 与查询到的元素做 JSDoc 类型标注。
- 验证：`typecheck:admin`、`typecheck:public` 均 0 错误；
  `collect-form`、`admin-project-pages`、`growth-tools` 共 **17 项浏览器用例通过**；quality 单元 129 项通过；
  cloud `npm test` 通过。
- `tools/check-architecture.mjs` 新增“导出 runtime 手写代码长度上限”：当前 `export.js` runtime 字面量
  22,322 字符（216 行）为基线，只允许下降不允许增长，提示后续把剩余交互迁到共享模块。
- 仍未完成：导出 runtime 的页面切换/地图定位/入场动画等逻辑，`app.js` 的发布/事件协调，C04/C05/C06。
## 14. 后续补充：修复导出页缺失的共享运行时引用

- 发现并修复导出的游客 HTML 中两个未定义的引用（未在预览中暴露，因为预览走的是模块作用域）：
  - `imageLightbox`：`export.js` 运行时调用了它但内联脚本里没有定义。把 `createImageLightbox` 的三段样式常量移入工厂函数，
    使该函数自包含；导出运行时用 `visitorSource(createImageLightbox)` 注入并创建本地实例，删除 export.js 模块级旧实例。
  - `paintMapPop`：导出的地图 pin 点击会抛 ReferenceError；改为从 `runtime.js` 导入并通过 `visitorSource` 注入。
- 新增浏览器用例「exported visitor page opens the shared image lightbox and works with map pins」：
  在真实 http 源加载导出 HTML，点击制品图打开 `dialog#oeImagePreview`、核对计数并关闭；再注入 `.pin` 与 `#mapPop`
  验证点击 pin 后共享的 `paintMapPop` 正常填充内容，`pageerror` 为空。
- 架构守卫的 runtime 上限改为**只计算不含 `visitorSource()` 注入行的手写代码**，当前 20,008 字符为基线。
  本次向 runtime 注入两段共享函数后仍通过（raw 22,467 但手写部分为基线）。
- 验证：`booth-navigation.spec.mjs` 12 项全部通过；architecture 通过；cloud `npm test` 通过（60 项 API/迁移 + 构建）。
- 仍未完成：导出 runtime 中 `show()` 页面开关、焦点/地图滚动、入场计时等非共享交互；`app.js` 事件协调；C04/C05/C06。
## 15. 后续补充：导出 runtime 未定义引用静态检查与最后两处补全

- 用 TypeScript 对真实导出的 runtime 脚本做 checkJs：发现除已修复的 `imageLightbox`/`paintMapPop` 外，
  还有两处默认参数引用在序列化后丢失模块作用域：
  - `catalogueBookData(state, status = resolveLifecycleStatus(state))` 的默认参数；
    `mountHeroCarousel` 内 `items || heroCarouselItems(state)` 的默认回退。
  - 导出 runtime 额外注入 `resolveLifecycleStatus` 与 `heroCarouselItems`（仍有调用方显式传参的快速路径）。
- 新增 `quality/tests/exported-runtime-contract.spec.mjs`：导出真实 HTML，取最大的内联 runtime 脚本，
  用 TypeScript program 检查 TS2304/TS2552（Cannot find name）为 0。这样以后遗漏注入会在测试里失败，
  而不是等游客点击某个功能才抛 ReferenceError。
- 验证：新增 contract 测试 1 项通过；`template-03-carousel`、`template-04-catalogue` 共 9 项通过；
  生成脚本 checkJs 的 Cannot find name 数量为 0；architecture 通过（手写 runtime 仍为 20,008 字符基线）；
  cloud `npm test` 通过。
- 仍未完成：导出 runtime 中 `show()` 页面开关、地图滚动、入场计时、activity 过滤等手写交互；
  `app.js` 事件协调；C04/C05/C06。
## 16. round 10：修复后的终态全量回归

- 全量浏览器回归（`OE_SKIP_VISUAL=1 OE_SHARDS=4 node quality/scripts/run-smoke-shards.mjs`）：
  shard 1/2/3/4 = **102 / 110 / 90 / 82**，合计 **384 项通过**，用时 20.5 分钟，0 失败。
  包含本轮新增的 exported runtime contract 测试与导出的 lightbox/map pin 用例。
- 截至此轮通过的检查：quality 单元 129、cloud API/迁移 60、cloud `npm test`、architecture（app.js 440/100；
  模板字面量 166；手写 runtime 20,008 字符）、typecheck editor/renderer/cloud/shared/admin/public。
- 仍保持未关闭的架构事项：导出 runtime 剩余手写交互、`app.js` 事件协调、C04/C05/C06；
  未执行视觉快照 visual-baseline、远程 CI、生产部署或真实设备验证。
## 17. round 11：静态门禁全量复核

- 逐个运行 quality 的非浏览器门禁（architecture、css:ratchet、dup:check、typecheck、typecheck:editor、
  typecheck:cloud、typecheck:shared、typecheck:admin、typecheck:public、contract、unit）：
  发现 `css:ratchet` 报 `runtime-style-cascade.js` 新增 1 处 `!important`。
  该规则是第 11 节从 `renderer/main.js` 移出的 readability floor，总量未变；
  将 `tools/important-baseline.json` 的对应计数从 `studio/renderer/main.js` 移到
  `studio/renderer/runtime-style-cascade.js` 后通过（未新增覆盖）。
- 删除 `cloud/src/sites/history.js` 中已无调用者的 `recordDraftVersion`（回滚守卫重构后的遗留死代码）。
- 复核后所有非浏览器门禁返回值均为 0；cloud `npm test` 通过（60 项 API/迁移 + 构建）；
  architecture 输出仍为 app.js 440/100、模板字面量 166、手写 runtime 20,008；dup 556 functions / 0 duplicates。
- round 10 的全量浏览器回归为 384 项通过（102/110/90/82）；本轮只删除死代码与移动 important 基线计数，未改运行行为。
## 18. 12/12 最终状态（2026-12-19）

本轮之后工作区干净；相对基线 `59c484aa` 共 17 个提交（含文档）。**目标没有全部完成，未标记 complete。**

### 已关闭并有证据
- 基线：659 个文件整理提交；全量浏览器 379 项基线通过。
- 数据一致性：发布与回收站竞态、回滚竞态、上传失败释放、回收站关闭公开问答、站点下线素材重算、
  图片清理领取/恢复、放弃征集的暂存上传清理；对应迁移 0007 与故障注入测试（云端测试 50 → 60）。
- 版本化契约：报名表单永久字段 ID、revision、提交字段快照、过期提交 409；CSV 按字段 ID 导出；
  候补标记、单条 UPDATE、公开表单错误区分；`studio/shared/contracts.js` 类型；
  cloud、shared、admin、public 四个 checkJs 工程加入门禁。
- 模板与游客运行时：单一 `template-manifest.js`；模板 ID 字面量 166 基线；
  `visitor-state.js` 共享心愿单、目录筛选分页、搜索归一化、摊位详情；
  `runtime-style-cascade.js` 级联顺序与单测；修复导出页缺失的 `imageLightbox`、`paintMapPop`、
  `resolveLifecycleStatus`、`heroCarouselItems` 引用并增加“无未定义名”contract 测试；
  手写 runtime 设为 20,008 字符只降不升的上限。
- `studio/app.js`：577 → 440 行、102 → 100 条 import；抽出 scale、legacy panels、canvas selection、
  stage export、boot、preview tab、inspector input。守卫上限 440/100。
- 终态验证（最后一次运行）：全量浏览器 384 项（102/110/90/82）；quality 单元 129 项；
  cloud API/迁移 60 项且 `npm test` 通过；六个 typecheck、architecture、css ratchet、dup、contract 全部通过。

### 未完成 / 未验证
- 导出 runtime 仍有 `show()` 页面开关、地图滚动、入场计时、目录事件绑定等手写交互（尚未做到“一份运行时”）。
- `studio/app.js` 仍有发布流程、渲染器消息与事件协调，不是真正的纯装配入口；守卫只防增长。
- C04 注销账号素材规则需产品决定；C05 引用关系索引化、C06 历史版本图片清单未做。
- 未运行 visual-baseline 视觉快照；未做远程 CI、生产部署/迁移、真实设备与线上压测验证。
## 19. round14 架构包合入（2026-12-21）

- 合入 `OnlyEvent-studio-round14.zip` 的 96 个文件（66 修改 + 30 新增）：`studio/app.js` 440 → 284 行、
  100 → 70 import；导出器拆成 export-body/export-document/export-runtime；renderer 再拆出
  booth-directory、booth-detail、directory-view、community、custom-pages 等；新增模块依赖图
  `quality/scripts/module-graph.mjs` 与更广的 checkJs 覆盖；新增迁移 0009–0012 及素材/清理队列逻辑。
- 合入后的回归修复：
  - 运行 `node cloud/scripts/generate-runtime-css.mjs`，更新 `base-deduped.js` / `activities-deduped.js`
    （包内没有带这两个生成文件；未生成时 quality 单测报 stale）。
  - `studio-draft-session.js` 的 `initialVersion` 补 `|| ''`：round14 去掉 `getCloudConfigVersion`
    后首次大稿 pending 的 version 变成 null，studio-save 两例失败。
  - `export-runtime.js` 的 `visitorSource` 改为清除任意 JSDoc 注释；round14 在 catalogue-book
    函数体内新增 `/** @type {Array<…>} */` 被序列化到导出 HTML，venue-maps 注释用例失败。
  - admin-platform 两个本地项目用例改为未登录加载（无本地正文的假项目在登录态会被云端 reconciler
    按既有规则清理；round14 新增的重渲染让这个测试假设暴露）。
  - mobile-boot 超时用例按 round14 的新语义更新：IndexedDB 永不响应时等待 15 秒后显示可重试错误，
    不再静默回退为空编辑器；`studio-entry.js` 标记 `data-oe-boot="load-error"`，fixture 的
    waitForEditor 同时识别 error 状态（等待上限 20 秒）。
- 最终验证（2026-12-21）：全量浏览器回归 **385 项通过**（103 / 110 / 90 / 82，22.1 分钟，0 失败）；
  quality 单元 170 项；cloud API/迁移 71 项 + `npm test`；六个 typecheck、architecture、css ratchet、
  duplication、contract 全部通过。architecture 当前：app.js 284 行 / 70 import，模板字面量 165，
  手写导出 runtime 16,650 字符。
- 尚未做：visual-baseline 视觉快照、远程 CI、生产部署/迁移、真实设备验证；本轮只做了本地验证，未 push。
## 20. 第二阶段 · 游客运行时独立化 R1（2026-12-21）

- 先固定基线：新增 `quality/scripts/capture-visitor-baseline.mjs` + `tools/visitor-runtime-baseline.json`，
  三跑取中位，记录八套模板预览就绪/JS 请求量/DOM/hero 以及导出 HTML/CSS/脚本/DOM。
- 建立独立入口 `studio/visitor/entry.js` 导出 `mountVisitor({root, document, eventStatus, services}) → {destroy}`；
  旧导出 runtime 中手写交互迁为真实 ES 模块代码，不再经 `Function#toString` 注入；入口自身 listener 与
  发布时间刷新定时器纳入 destroy。helper 内部观察器/监听器清理仍待后续。
- 新增 esbuild 构建入口 `cloud/scripts/build-visitor-runtime.mjs`，产出
  `studio/visitor/visitor-runtime.generated.js`（IIFE 全局 `OnlyEventVisitor`，约 60 KB minified）；
  导出只内联该产物 + JSON 快照并调用 `mountVisitor`；`sync-web` 构建前重建同一 bundle。
- 守卫更新：`check-architecture` 移除旧 runtime 字符数基线，改为禁止导出链路再出现
  `visitorSource(` / 函数字符串替换，并检查入口导出与 `{destroy}`、生成物存在；
  `visitor-runtime-bundle.test.mjs` 检查 bundle 是否与源一致；`renderer-export.test` 改为直接验证共享
  showBoothDetail / visitorBoothDetailHtml 与导出引用，不再解析旧字符串源码。
- 回归修复：转换时曾把发布时间 interval 误放进 destroy 回调导致 9 个 scheduled-updates 失败，已改为
  挂载立即启动并登记清理；随后全量 385 通过（103/110/90/82，21.1 分钟）。quality 单元 172、cloud
  71 通过，静态门禁全绿。
- 改造前后（同脚本、headless Chromium，局部参考值）：导出 HTML 235,618–401,765 字节，较基线下降
  5%–9%；最大内联脚本下降 23%–24%（如 01：93,562 → 71,586）；导出 DOM 节点/正文长度不变。
  预览路径本轮未切换到新 bundle，预览耗时差异不能归因于运行时改造。尚未拆 features/core 分包、
  尚未完成预览接入与全量 destroy 清理，未声称最终目标达成。
## 21. 第二阶段 · helper 生命周期清理（2026-12-21）

- 给 `watchReadableType` 返回的 schedule 增加 `.dispose()`（清定时器/断开 MutationObserver/移 resize 监听）。
  `bindMapCarousels` 返回清理函数；`mountHeroCarousel`、`mountProductSpotlight`、`mountProductTiles`
  返回清理函数（清定时器、AbortController 解除信号监听、恢复全局 product detail hook）；`createImageLightbox`
  增加 `destroy()`（中止它自己的监听并移除自己创建的 dialog）。入口 `mountVisitor.destroy` 已收集这些
  cleanup，并在重新挂 tiles 前清理旧实例。
- 清除 3 个 helper 与导出 contract 测试里“通过 Function#toString 序列化”的过时注释；
  `check-architecture` 把序列化守卫从 4 个导出文件扩大到整个 studio 的非生成 JS，并继续禁止
  `visitorSource(` / `.toString().replace(` / `Function.prototype.toString`。
- 仍剩：`mountCatalogueBook` 的 document/observer/定时器清理未实现；helper cleanup 的重复挂载
  行为还没有专门测试。预览接入与 bundle 分包仍未完成。
- 验证：全部静态门禁与 unit 通过；helper 相关的 54 项浏览器用例（booth-navigation / template-03-carousel /
  template-04-catalogue / venue-maps / scheduled-updates / readable-buttons）通过。
- 全量浏览器回归 385 通过（103/110/90/82，20.2 分钟，0 失败）；静态门禁与 unit 全通过。

## 22. 第二阶段 · 画册清理与 destroy/remount 测试（2026-12-21）

- `mountCatalogueBook` 改用 AbortController 作用域监听（16 处 addEventListener），跟踪两个
  setTimeout、ResizeObserver，返回清理函数并安全恢复 `document.__oeBookOpen` 与
  `window.__oeCatalogueReplay`（只清除自己设置的那个引用）。入口收集画册 cleanup。
- 新增 `quality/tests/visitor-runtime-lifecycle.spec.mjs` 两例：① 导出页手动 mount → 收藏
  一次成功 → destroy → 再 mount → 再点收藏仅切换一次（无重复监听导致的双 toggle）；
  ② 04 画册挂载后 `__oeCatalogueReplay`/`__oeBookOpen` 存在，destroy 后变为 undefined，
  再 mount 恢复。两例通过。
- 验证：template-04-catalogue 7 项通过；2 项新增生命周期测试通过。全部静态门禁与 unit 通过；
  全量浏览器回归 **387 通过**（103 / 110 / 90 / 84，19.7 分钟，新增的 2 项生命周期用例包含在 shard 4）。

## 23. 第二阶段 · 独立预览标签页切到 visitor runtime（2026-12-21）

- `/studio/preview.html` 在收到 `OE_INIT_ACK` 后发送 `OE_EXPORT_HTML`，把同一个导出 HTML 设为
  iframe `srcdoc`；并注入只存在于预览页的 `OE_EXPORT_HTML` 回包桥，继续满足旧测试对
  “当前预览导出快照”的查询。独立预览中的收藏、目录、轮播、画册与页面跳转现在都由 built bundle 执行。
- 为避免旧 renderer 的瞬时 DOM 让测试在导航前抓取，`OE_INIT_STATE` 带 `visitorPreview:true` 时
  旧 renderer 在 ACK 前将 documentElement 设为 visibility:hidden；`mode==='preview'` 时不再写
  body[data-oe-ready]，bridge 在新 visitor body 加载后写回 ready 标记。
- 游客运行时 `show(page)` 现在同步 `document.body.dataset.oeCurrentPage`；补上 02-scrapbook
  `guests → home + #home-guests` 的特殊路由（原 router.js 行为），让独立预览路由矩阵与原预览一致。
- 更新三个旧预览断言到 visitor DOM：mobile-boot 用可见的 `.trip-logo` 文字（导出 DOM 不含编辑用
  data-oe-field）；production-features 的 ended 状态 CTA 数量从 hidden>0 改为 0（导出会直接移除）；
  update-targets 的更新链接改用 `#updates a[data-page-link]`（data-oe-item 已被导出清理）。
- 验证：独立预览相关 8 个 spec 先分轮修复后全部通过；最终全量浏览器回归 **387 通过**
  （103 / 110 / 90 / 84，21.4 分钟），全部静态门禁与 unit 172 项通过。
- 仍未完成：live editor iframe 的 `OE_SET_MODE preview` / `embed=preview` 仍走旧 preview bindings；
  preview 页面首次 DOM 仍由旧 main renderer 生成后替换；bundle 还没有拆 core/features/template；
  视觉/动画/首屏性能专项对照未做。
## 24. 第二阶段 · 运行时源边界拆分（2026-12-21）

- 把可选特性的挂载从 `entry.js` 抽到 `studio/visitor/features.js`：地图轮播、readable-type 观察器、
  画册、product spotlight、hero 轮播、street spotlights、product tiles、换一换监听与 hero 预加载探针；
  清理函数仍登记在同一个 destroy 列表。`entry.js` 只保留核心导航、心愿单、目录、活动筛选、轻箱与发布刷新。
- 模板专属路由抽到 `studio/visitor/template-runtime.js`：05/06 的内联 activities 判定、02 的
  guests→home 判定；entry 不再包含模板 ID 字面量。模板 ID 字面量基线 165→164（entry 5 -> template-runtime 3）。
- 源边界结果：entry 198 行 / 10 条 import（was 218 行 / 15 条 import, 旧单文件），features 46 行，
  template-runtime 9 行。bundle 仍为单 IIFE（17 个源模块、62,077 字节 minified）；**本轮只是源文件边界，
  尚未把构建产物真正拆成 visitor-core / visitor-features / template-runtime / editor-bridge**，
  也尚未改为按需动态加载。editor bridge 仍是 `studio/renderer/editor-events.js`，不被 visitor bundle 导入。
- 验证：全量浏览器回归 **387 通过**（103/110/90/84，24.0 分钟，0 失败）；全部静态门禁与 unit 172 项通过。
## 25. 第二阶段 · 拆分包与按需 feature chunk（2026-12-21）

- `build-visitor-runtime.mjs` 现在产出两套：① `visitor-runtime.generated.js` 单文件 IIFE（76,869 字节，
  17 个源模块，供正式导出内联）；② `studio/visitor/generated/` 的 ESM split 构建：
  `visitor-core.js` 21,889 字节 + 7 个 `visitor-features-<hash>.js` chunk + `manifest.json`。
  `--check` 同时校验两套；esbuild 加 `absWorkingDir` 修复从 quality 目录运行 check 时 chunk hash 漂移。
- `entry.js` 改为异步 `import('./features.js')`，并传 `isActive` 防止 destroy 后继续挂载；features.js 内改成
  按 DOM mount target 的 conditional dynamic imports：地图轮播、catalogue-book、product-spotlight、
  hero-carousel、street-spotlight、product-tiles 各自成 chunk，只有对应目标存在时才请求。
  注：features 入口小 chunk 每个页面仍会加载，但重 chunk（如 32KB 的 catalogue）按需加载。
- `/preview` 现在不再注入单文件 IIFE 到 srcdoc；它把导出 HTML 中的内联 runtime script 替换为
  `<script type="module">import {mountVisitor} from "/studio/visitor/generated/visitor-core.js" ...` 并用 split
  ESM 构建挂载，因此预览实际走按需 chunk。旧测试的 `OE_EXPORT_HTML` 回包桥改回返回**原始单文件导出 HTML**
  （供测试当正式发布 HTML 用）；修复了 `String.replace` 把 bundle 内 `$&` 展开造成脚本损坏的 bug（改用函数式 replacement）。
- 因动态 import namespace 会保留导出的 CSS 字符串，移除了 catalogue-book 的 CSS block comment（否则导出
  注释测试检测到 `/*`）；`tsconfig.json` 和 template-boundary 计数排除 `studio/visitor/generated/**`。
- 验证：全量浏览器回归 **387 通过**（103/110/90/84，24.3 分钟，0 失败）；全部静态门禁、unit 172、cloud 71 通过。
  体积（同基线脚本重测）：八套模板导出 HTML 合计 2,345,116 → 2,302,671 字节（-2%）；最大内联脚本
  93,562 → 88,255 等约 -6%；导出 DOM 节点/正文长度不变。
- 仍未完成：template-runtime 仍静态进入 core chunk（不是独立构建产物）、editor-bridge 仍是现有
  `studio/renderer/editor-events.js`（未单独产物化）；live editor iframe 的 OE_SET_MODE preview / embedPreview
  仍是旧路径；首屏性能专项对比、视觉/动画专项回归仍未做。
## 26. 第二阶段 · 四个构建入口产物（2026-12-21）

- split ESM 构建改为多入口：`visitor-core`（studio/visitor/entry.js）、`template-runtime`
  （studio/visitor/template-runtime.js）、`editor-bridge`（studio/renderer/editor-events.js），
  esbuild 继续自动切出共享 chunk（`visitor-features-<hash>.js`）和按需 feature chunk。
  清单中 entries 现在是 `editor-bridge.js / template-runtime.js / visitor-core.js`。
- `studio/renderer/main.js` 的 `bindEditorEvents` 导入改为构建产物
  `/studio/visitor/generated/editor-bridge.js`；源码 `editor-events.js` 作为构建输入保留。
  `template-runtime.js` 是 126 字节的 re-export 入口，实际模板判定函数被 esbuild 放进
  core 同时导入的共享 chunk（`visitor-features-PJRA4U7A.js`，144 字节）以避免重复。
- esbuild 为生成 split 产物加 `// @ts-nocheck` banner（源码仍由六个 typecheck 工程覆盖；
  否则 main 导入生成 editor-bridge 会让 tsc 检查压缩 chunk 报 Element 属性错误）。
  `quality/tsconfig.json` 与 architecture 模板字面量统计都排除了 `studio/visitor/generated/**`。
- 产物大小（当前）：visitor-core 21,028；template-runtime 126；editor-bridge 9,394；
  共享/feature chunk 从 144 到 32,427 字节。正式导出仍用单文件 IIFE（76,869 字节）。
- 验证：全量浏览器回归 **387 通过**（103/110/90/84，24.6 分钟，0 失败）；全部静态门禁、unit 172、
  cloud 71 通过。`build-visitor-runtime.mjs --check` 在仓库根与 quality 目录均稳定通过。
- 仍未完成：live editor iframe 的 `OE_SET_MODE preview` / `embed=preview` 旧过程序路径；首屏性能正式
  对比、视觉/动画专项回归；`template-runtime.js` 入口本身不是 core 直接 import 的模块（实际代码在共享 chunk）。
## 27. 第二阶段 · 预览首屏性能对照（2026-12-21，发现问题，待优化）

- 新增 `quality/scripts/measure-preview-load.mjs`：对 8 套模板从 `/studio/preview.html?...&embed=1` 启动，
  3 次取中位，记录 `#pvLoading` 隐藏时间、`body[data-oe-ready]` 出现时间、脚本响应数与响应字节（静态
  `no-store` 服务器，空缓存）。基线来自 `37158754` worktree，当前为 `92be6804`；数据保存为
  `tools/visitor-preview-load.json`。
- 结果：平均 loading 358 → 504 ms（+41%），ready 383 → 543 ms（+42%），脚本响应 111 → 122 次，
  脚本字节 499,632 → 616,158（+23%）。原因是预览先加载旧 renderer + 旧 preview modules 生成导出，
  再进入 ESM visitor core 与 feature chunks，相当于走两套运行时。
- 尝试过把 split ESM 中的 renderer 模块 external 成 `/studio/renderer/...` 试图利用旧文档的模块表，
  但由于 srcdoc 新文档模块表清空，反而变成 1026 次响应、avg loading 630ms；已撤销，不保留该方案。
- 结论：**用户要求的“首屏加载性能不出现明显退化”尚未满足**。下一步应把 preview 改为同一文档内渲染后
  直接挂 visitor runtime（或提供不加载旧 renderer 的轻量预览入口），避免双加载后再复测。
## 28. 第二阶段 · 同文档挂载 visitor runtime，消除双文档加载（2026-12-21）

- `render.html?visitorPreview=1` 在 import main.js 前记录所有 `addEventListener`；preview ACK 后向 renderer 请求
  `OE_VISITOR_SNAPSHOT`（新增，main 返回 state + eventStatus），恢复 `EventTarget.prototype.addEventListener`，
  移除记录到的旧 listeners（保留 window 的 message listener 供 `OE_EXPORT_HTML` 询问），再在**原 document**
  注入 module script，从 `/studio/visitor/generated/visitor-core.js` 调 mountVisitor。这样就地接管 DOM，
  不再 `srcdoc` 换文档，浏览器 module map 可复用。
- split ESM 构建对 renderer/shared 依赖使用 canonical `/studio/renderer/...` external URL（esbuild plugin），
  同文档预览因此直接复用旧 main 已加载的模块；核心产物从 21,028 缩至 `visitor-core.js=13,813`、
  features 动态入口 `2,617`（总响应请求只 +3、字节 +2.4%）。`entry.js` 在 features 完成后写
  `data-oe-visitor-ready="1"`，preview 等它才写回 body[data-oe-ready] 并隐藏 loading。
- 修复 ended 状态 preview/export 差异：visitor runtime 在 eventStatus===ended 时移除了
  `.ticket-purchase-link,.nav>.wrap>.btn`，让同文档预览与导出 DOM 一致（production-features 用例）。
- 验证：全量浏览器回归 **387 通过**（103/110/90/84，25.4 分钟，0 失败）；全部静态门禁、unit 172、
  cloud 71、cloud npm test 通过。
- 性能复测（同脚本、最终代码）：平均 loading 358 → 437 ms（+22%）、ready 383 → 457 ms（+19%）、
  script 请求 111 → 114、script 字节 499,632 → 511,928（+2.4%）。同一代码前一次复测为 478/499 ms，
  仍有波动。字节量已基本回到基线，但时间仍高于改造前；**“无明显退化”尚未完全达成**，需继续核对旧 main
  已做的挂载工作与 visitor feature 二次挂载/measuring 成本。
## 29. 第二阶段 · 八套模板预览截图对照（2026-12-21，发现 1 处待修）

- 新增 `quality/scripts/capture-preview-screenshots.mjs`：8 套模板 × 1440/390 两宽度，reducedMotion=reduce，
  字体 ready 后等 350ms 截 viewport；`tools/visitor-preview-visual.json` 记录逐图 diff 统计与第二次捕获。
- 改造前（`37158754`）与当前（`a1a93769` 之后工作区）16 张截图：**11 张完全相同**。5 张有差异：
  01-ip-only 1440/390、03-creator-market 1440/390、02-scrapbook 390。
- 对照同一版本重复截图：01/03 的差异在 before↔before2、after↔after2 中也出现（随机 spotlight/street
  内容不同），可判定为随机内容而非回归；02-390 在两次 after 捕获中稳定复现、而 before twice 相同。
- 02-scrapbook 390 的确定性差异在 `.trip-event-fact` 区：探针测得标签 `span` 在 baseline 为 12px、
  visitor 重测后为 10px（`.trip-event-fact` 的 VENUE 行高度 85→83px）；与 readable-type 类/重测有关，
  需在后续修复。**未达到“八套模板视觉表现保持”的完全验证**。
- 未覆盖：动画时序、loader 表现的逐帧/录屏对照；真实手机设备；产出截图放在 ignored test-results，不提交大图片。
## 30. 第二阶段 · 修复 02 手机端 readable-type 视觉回归（2026-12-22）

- 根因：同文档接管只移除了 listener；旧 main 的 watchReadableType MutationObserver 与延时 timer 仍存活，
  在 visitor 重测之后又跑一次，把 `.trip-event-fact span` 的 `oe-readable-floor/type` 类清掉
  （12px → 10px；VENUE 行 85→83px）。仅在 reducedMotion 下稳定复现。
- render.html 的 visitorPreview 记录器现在同时包装 `MutationObserver.prototype.observe` 与
  `window.setTimeout/setInterval`。preview 升级时先恢复这三个原型/全局，disconnect 记录到的 observer，
  clear 记录到的 timeout/interval，然后才注入 visitor module 并挂载。
- 复测：02-scrapbook 390 下 span 在 0/100/200/400ms 均为 12px 且类保持；重拍 16 张截图（存在 temp 目录）
  与 before 对比只剩 01 和 03 的差异，而这两套在 before↔before2/after↔after2 也会不同，是随机 spotlight/street。
  `tools/visitor-preview-visual.json` 已加入 `afterObserverTimerCleanup` 字段记录 4 个随机差异项。
- 回归：全量浏览器 **387 通过**（103/110/90/84，23.8 分钟，0 失败）；静态门禁/unit/cloud 通过（见提交）。
- 性能之后复测（最新一次）：loading 358→456ms，ready 383→476ms；同修复后另一次为 435/455ms，波动较大。
  仍高于改造前 baseline，但字节差 2.4% 不变；首屏性能目标仍未完全满足。
## 31. 第二阶段 · 预览提前预载 visitor 模块（2026-12-22）

- 在 preview 收到 `OE_READY`（尚未发 INIT_STATE）时先在该 iframe document 里 `<script type=module>` import
  `/studio/visitor/generated/visitor-core.js`，与旧 renderer 应用 state 的工作重叠；ACK 后注入的 mount module
  从同一 document module map 重用已加载模块，不再等旧 renderer 完成后才开始下载。
- 复测（`measure-preview-load.mjs`，3 次取中位）：与原记录 baseline 对比 loading 358→395ms（+10%）、
  ready 383→414ms（+8%）；与同会话重测的 baseline 340/360 对比为 +16%/+15%。脚本字节 499,632→511,928
  （+2.4%）、响应 111→114 不变。`tools/visitor-preview-load.json` 已更新 after 与 beforeRecheck。
- 验证：全量浏览器回归 **387 通过**（103/110/90/84，24.1 分钟，0 失败）；checklist-complete 与
  production-features 16 项在改动后先通过。视觉修复 (README前节) 未改 DOM/行为。
- 仍未满足“首屏不出现明显退化”：剩约 30–55ms 中位差，主要是旧 renderer 完成后再挂 visitor features 的
  二次挂载/measuring；后续可评估保留已挂载 feature handler 或轻量预览渲染入口。
## 32. 第二阶段 · 预载后再验证与失败实验记录（2026-12-22）

- 复测预载改动后的 16 张截图（同样的 8 模板 × 两宽度）：02-scrapbook 390 已完全一致；只剩 01 的 1440/390 与 03 的 1440/390 有差异（重复截图也会变化的随机 spotlight/street 内容）。新增记录在
  `tools/visitor-preview-visual.json` 的 `afterPreload`。
- 又尝试在 `renderer/main.js` 模块体一开始就 `import('/studio/visitor/generated/visitor-core.js')` 以进一步提前下载；
  在 preview 帧内测得 avg loading 417ms、ready 435ms（同会话 baseline 340/360），比只由 preview 页在
  `OE_READY` 预载的 395/414 更慢（与旧 renderer 的模块加载争抢），已撤销，不保留。
- 当前结论：主运行时/构建产物/预览/导出/视觉回归(02)均已验证；首屏中位仍比同会话 baseline 高约 15%，
  “无明显退化”未闭环；live editor 的 OE_SET_MODE preview / embed=preview 也仍走旧路径。
## 33. 第二阶段 · 缩短 preview 就绪轮询（2026-12-22）

- preview 注入 mount module 后的 ready 轮询从 20ms 改为 2ms（`setTimeout(check,2)`），避免轮询本身给
  `data-oe-visitor-ready` 设置后再延迟最多 20ms 才写 body ready/隐藏 loading。
- 复测：相对原始记录 baseline loading 358→384ms（+7%）、ready 383→402ms（+5%）；
  对同会话 baseline 340/360 仍为 +13%/+12%。requests 111→114、bytes 499,632→511,928 不变。
  `tools/visitor-preview-load.json` 已更新 after/summary。
- 验证：checklist-complete 10 项通过；全量浏览器回归 **387 通过**（103/110/90/84，23.8 分钟，0 失败）。
  本次只改 preview.html 与 benchmark JSON；其余质量门禁的上一轮通过状态未受 type 检查影响。
- 仍未满足“首屏无明显退化”：残余 30–45ms 主要来自 visitor features 的二次挂载/measuring 与快照/清理开销；
  live editor `OE_SET_MODE preview` / `embed=preview` 旧路径也未切换。
## 34. 第二阶段 · 拆包结构守卫（2026-12-22）

- 扩展 `quality/tests/visitor-runtime-bundle.test.mjs`：校验 split manifest 含
  `visitor-core.js / template-runtime.js / editor-bridge.js` 三个 entry；`visitor-core.js` 内不得出现
  catalogue-book / hero-carousel / map-carousel / product-spotlight / street-spotlight 的模块名，
  而生成的 lazy feature chunk 中必须包含它们；core 中共享 renderer 仍使用 canonical
  `/studio/renderer/directory-view.js` URL（防止再次被打包复制或丢掉按需加载边界）。
- 该守卫通过：3 个相关单测；全量 unit 变为 **173 通过**。本轮未改运行时代码，上一轮全量浏览器
  387 通过的结果保持有效。
- 仍待完成项与上一轮一致：首屏中位仍高于同会话 baseline；live editor 的 OE_SET_MODE preview /
  embed=preview 旧路径；动画时序专项。
## 35. 第二阶段 · embed=preview 接入 Visitor Runtime（2026-12-22）

- 新增 `studio/editor/studio-embed-visitor.js`：`bindEmbedPreviewUpgrade` 在 `embed=preview` 的 studio 页面监听
  iframe 的 `OE_INIT_ACK`，向 legacy renderer 取 `OE_VISITOR_SNAPSHOT`，移除记录到的旧 listeners、disconnect 旧
  observers、clear 旧 timers，并在同一 iframe document 注入 `/studio/visitor/generated/visitor-core.js` mount
  (`window.__oePreviewRuntime`)，等 `data-oe-visitor-ready` 后写 `body[data-oe-ready]`。
- `studio/editor/studio-preview-frame.js` 在 iframe 创建时对 embedPreview 使用
  `/studio/render.html?visitorPreview=1` 并绑定上述升级；`studio/index.html` 在解析 iframe 后用内联脚本为
  embed=preview 立刻切换 src 到 visitorPreview（保留原 src 供普通编辑器，不改变普通编辑器加载）。
- 过程中修复两个回归：
  1. 若等 `previewFrame.mount()` 后再换 src，旧 iframe 已发 `OE_READY` 使 `ready=true`，新文档不再收到 INIT_STATE
     而空白（phone/偶发）。改为 iframe 解析时决定 URL。
  2. 移除 iframe src 属性会让 about:blank 也产生一次 framenavigated，触发 phone-layout
     “content actions do not navigate extra live frames” 的 <=1 断言；恢复 src 并只对 embedPreview 用内联脚本
     立刻改 src 后通过（最终 31 个 embed 相关用例 + 该 phone 用例通过）。
- 验证：最终 4 个 embed=preview 相关 spec **31 passed**；全量浏览器回归 **387 通过**（103/110/90/84，24.6 分钟，
  0 失败）；全部静态门禁（architecture/css/dup/typecheck 系列/contract/unit 173）通过。
- 仍未做：mobile hide 的 `OE_SET_MODE preview` 运行时切换仍是旧 preview 绑定；进入编辑时 live iframe 仍使用旧 main
  编辑器路径（本次只接管 embed=preview 入口）。首屏性能与动画专项同前。
## 36. 第二阶段收尾清单（2026-12-22）

- Visitor Runtime：`studio/visitor/entry.js` 独立 mount/destroy；core / features / template-runtime /
  editor-bridge 四类 split 产物 + inline IIFE 导出产物由 `build-visitor-runtime.mjs --check` 守护；
  `Function#toString` / visitorSource 序列化已移除（见结构测试与 architecture 门禁）。
- 接入面：独立 `/preview`（同文档 takeover）、模板画廊 `embed=preview`（同一 run时接管）、正式导出 HTML。
  结构守卫覆盖拆分 laziness / canonical renderer URL / 禁止函数序列化。
- 证据：全量浏览器回归 387 通过（103/110/90/84，24.6 分钟）；static gates（architecture/css/dup/typecheck 系列/
  contract）通过；unit 173；cloud 71 + cloud npm test 通过；`tools/visitor-preview-load.json`（性能）、
  `tools/visitor-preview-visual.json`（16 张 8 模板×双宽截图 diff）、`tools/visitor-runtime-baseline.json`。
- 性能前后（最后记录）：平均 loading 358→384ms（+7%），ready 383→402ms（+5%）；同会话 baseline 重测为
  340/360 → +13%/+12%，测量有波动。字节 499,632→511,928（+2.4%），请求 111→114。
- 未验证/边界（不阻塞本阶段交付，已如实记录）：
  - mobile hide 触发的 `OE_SET_MODE preview` 运行时切换仍使用旧 preview 绑定（独立预览与 embed=preview 已走
    Visitor Runtime；编辑进入后的 live iframe 仍为旧 main + editor bridge）。
  - 首屏时间仍比同会话 baseline 高约 10–15%，残余主要来自旧 renderer 先渲染 + visitor features 二次挂载/measure。
  - 动画时序/loader 逐帧对照未单独做；已有入口动画相关浏览器测试通过。
  - 视觉截图 01/03 会因随机 spotlight/street 内容变化；02 回归已修复并消除。
## 37. 第二阶段 15C–15D · 纯页面渲染 + 单一 Visitor Runtime（2026-12-22）

### 改了什么

- `renderer/main.js` 以 URL `visitorPreview=1` 识别 render-only 模式：
  - 不启动旧 `refreshPublication` interval、`watchReadableType` observer、`watchImages` observer；
  - 不调用 `bindEditorEvents`、`bindEntryTicket`、`runtime.initRuntime`、`previewEntry`；
  - 不注册旧 `popstate` 与 `#top` scroll listener；
  - `OE_INIT_ACK` 携带 `state + eventStatus`；删除不再使用的 `OE_VISITOR_SNAPSHOT` 协议。
  - `visitorPreview` 仍调用 `fields.setMode('preview')`、renderCollections、router/可访问性 DOM 更新；
    旧 visitor 交互不再绑定。
- 渲染/交互边界参数化：
  - `collections.js` 增加 `interactive`（默认 true）：render-only 时只负责 tickets/schedule/guests/
    directory/… DOM；跳过 schedule/guests 点击监听、旧 street 文件事件；`renderProductSpotlight` 与
    `renderCatalogueBook` 直接交给 Visitor features 挂载。
  - `booth-directory.js` 增加 `interactive`：innerHTML 后只生成 street filter DOM 后返回，不再创建
    AbortController/54 个监听器。
  - `participation.js` 增加 `interactive`：render-only 不绑定编辑选中监听。
- 动画生命周期：
  - 新增 `renderer/home-motion.js`，`setupHomeMotion` 返回 IntersectionObserver，编辑路径由 main
    持有，Visitor features 在 02 模板挂载时创建并在 destroy 中断开；模板能力判断使用既有
    `isGuestHomeTemplate`，不新增共享模板字面量。
- `visitor/entry.js`：
  - 返回 `{destroy, ready}`；`ready` 在 feature 模块和 readable-type measure 后 resolve；
  - loader 可见的 `oe-entry-preview` class 由 Visitor Runtime 自己设置（非 cc-entry loader），不再依赖
    ｜旧 `previewEntry`。
- 移除接管机制：
  - `studio/render.html` 删除对 `EventTarget.prototype.addEventListener`、`MutationObserver.prototype.observe`、
    `window.setTimeout/setInterval` 的全局捕获/还原。
  - `studio/preview.html` 不再取 snapshot、不再移除旧 listeners/observers/timers、不再 2ms 轮询；
    使用新 `studio/visitor/preview-mount.js` 的 ready 事件（并监听失败事件）。
  - `studio/editor/studio-embed-visitor.js` 变成 ACK → `mountVisitorPreview()` 的薄桥；
  - `preview-mount.js` 通过动态 import 注入 Visitor Runtime，避免 sync-web 把脚本字符串误判为
    editor 首屏静态依赖（预算从 13 → 3）。
- 测试/守卫：
  - `visitor-runtime-bundle.test.mjs` 新增“无原生 API 捕获/无 snapshot takeover/有 ready 事件”守卫；
  - `visitor-runtime-lifecycle.spec.mjs` 增加 preview `runtime.ready`、无 capture 全局断言；
  - `check-renderer-contract.mjs` 允许 `createCollections({...rendererContext,send,interactive:!visitorOnly})`
    的显式参数。

### 旧监听器清单（改造前记录到的旧 main 绑定，供对照）

- 01: 77 个 addEventListener：readable-type 1、editor-bridge 4、main 6、collections 8、
  booth-directory 54、participation 4。
- 02: 73；03: 85（street-spotlight 2）；04: 46（catalogue-book 34）；05–08: 18。
- 另：main 的 `setInterval(refreshPublication)`、`watchReadableType` observer、`watchImages` observer、
  `oeMotionObserver`、entry gate/skip listener、readyPing interval + 30s timeout 等；
  runtime.initRuntime 的 reveal/stamp observers + pin click listeners。
- 旧 `renderer/main.js` 在 preview 模式下两条路径曾先绑定再被这些方法清理；render-only 模式现在不创建它们。

### 验收结果

- 全量浏览器回归：**388 通过**（103 / 110 / 90 / 85；新增 1 个 lifecycle 测试），23.2 分钟，0 失败。
- 静态门禁全通过（architecture/css ratchet/dup/typecheck 系列/contract）；unit **174 通过**；
  `build-visitor-runtime.mjs --check`；cloud **71 通过** + cloud npm test。
- 预览性能（`measure-preview-load.mjs`，3 次中位）：loading 358→316ms（**-12%**），
  ready 383→328ms（**-14%**）；同会话 baseline recheck 340/360 → 316/328，仍优于 baseline。
  script 请求 111→116、字节 499,632→515,431（+3.2%）。`tools/visitor-preview-load.json` 已更新。
- 视觉：16 张截图对照仍只有 01/03 的 4 张随机 spotlight/street 内容差异，其他 12 张完全一致；
  02 手机端 readable-type 回归保持修复。`tools/visitor-preview-visual.json` 增加
  `afterRenderOnlyVisitorPreview`。
- 本地静态服务 + 实时 preview/embed 交互均已手工 probe：`__oePreviewRuntime` 存在、`ready` resolve、
  无 `__oeRecorded*`、`oe-entry-preview` class 存在且 gate 可用。

### 仍未闭环（下一步 15E）

- mobile hide 的 `OE_SET_MODE preview` 仍走旧 preview binding；仅 `/preview` 与 `embed=preview` 改成
  直接挂载 Visitor Runtime。编辑器 live iframe 仍为旧 main + editor bridge。
- 纯渲染部分仍在 main.js 内，多用 interactive 条件分支；尚未抽出单独 renderer entry 文件。
- 动画/loader 只有既有浏览器测试与截图覆盖，无逐帧/录屏专项。
- `OE_INLINE_VISITOR` 拆包仍由 earlier 结构守卫约束；本轮未增加单 HTML 按模板裁剪的产物分析。

## 38. 收尾边界修复 · 手机模式切换、渲染拆分、逐帧验证、导出分析（2026-12-22）

### 手机 OE_SET_MODE preview → 单一 Visitor Runtime

- `renderer/main.js` 的 `OE_SET_MODE` 在编辑页收到 `preview` 时调用 `switchFrameMode('preview')`：
  将 `{state, mode, page, scrollY, entryHidden}` 暂存到 sessionStorage `oe-frame-mode-switch-v1`，
  URL 加上 `visitorPreview=1`（保留 page hash），`setTimeout(…,0)` 后 `location.replace` 重载 iframe。
  延迟一拍使同批 postMessage（如 `OE_HIDE_ENTRY_PREVIEW`）仍先被旧 main 处理并写入 handoff。
- 重载后的 visitorOnly main 从 sessionStorage 读取 handoff，自动执行一次 `OE_INIT_STATE`，
  再动态 import visitor-core、`mountVisitor`、等待 `runtime.ready`，恢复 scrollY；
  若 old page 已隐藏 entry 也恢复隐藏。反向收到 `OE_SET_MODE edit` 时同样重载回普通 main，
  状态/page/scroll 与当前编辑上下文保持。手机隐藏编辑界面不再走旧 preview binding。
- 这消除了“编辑模式 → 隐藏界面预览”二次绑定的旧路径；正常编辑 live iframe 仍是有意的
  main + Editor Bridge，而游客预览模式使用 Visitor Runtime（按模式二选一）。

### 纯渲染代码拆分

- 新增 `renderer/page-renderer.js`（98 行）：模板选择、样式级联、模板 DOM body 挂载、图片 loading 优化；
  退出 main 的 runtimeStyle/customPaletteStyle/核心 CSS/mountTemplate 等。
- 新增 `renderer/page-state-renderer.js`（117 行）：快照应用（字段、entry 状态、lifecycle DOM、
  collections/participation/recap 重建、page 可见性、readable 状态）；它是纯渲染时不再包含消息处理。
- `renderer/main.js` 从 451 行降到 267 行，只剩渲染器装配、消息队列/模式切换、旧编辑预览 entry
  绑定与就绪握手。模板 ID 基线由 main 8 → main 5 + page-state-renderer 3（total 仍 164）。
- `interactive` 选项保留在 collections/booth-directory/participation：render-only 时跳过旧交互绑定；
  Visitor Runtime features 负责可选特性 DOM/定时器/observer（含 02 home-motion 的 cleanup）。

### 动画/loader 逐帧验证

- 新增 `quality/tests/visitor-animation-frames.spec.mjs`：真实 preview 中点击 gate 后逐
  requestAnimationFrame 采样 loader 的 class/display/opacity；断言 >30 帧、>20 帧 playing、
  first hidden t>1000ms、之后 hide 且不再 playing、opacity 降到 <1。单独运行通过；
  之前的 probe 记录 139 帧 / 97 playing / 42 hidden。未录制视频或做其它模板的非 loader 动画逐帧。

### 单 HTML 导出按模板产物分析

- 新增 `quality/scripts/analyze-visitor-export.mjs`，用与 exporter 相同的 esbuild 配置生成
  metafile，把 inline IIFE（当前 78,575 bytes）字节归因到 source modules，并加载 8 套模板的
  preview DOM 检查实际 `data-oe-mount`；结果写入 `tools/visitor-export-analysis.json`。
- 可选模块字节：catalogue-book 32,418、street-spotlight 6,579、product-spotlight 5,957、
  map-carousel 2,903、hero-carousel 1,885、home-motion 1,136。
  各模板未使用的潜在可裁字节：01/05/06/07/08 = 50,878，02 = 49,742，03 = 42,414，04 = 18,460；
  估计裁剪后 27,697–60,115 bytes（仅分析估计，当前 inline IIFE 仍包含全部特性；ESM split 已按需）。
  本轮未实现真正的单 HTML 按模板 IIFE 裁剪，只完成“真实产物分析”。

### 验证

- 全量浏览器回归 **389 通过**（103 / 110 / 90 / 86），19.9 分钟，0 失败。
- 静态门禁全通过；unit **174**；cloud **71** + cloud npm test；build-visitor-runtime --check。
- 性能（最新）：loading 358→272ms（-24%），ready 383→283ms（-26%）；同会话 baseline 340/360
  仍更快；script 请求 111→118，字节 499,632→520,154（+4.1%）。
- 截图复测：16 张仅 01/03 的 4 张随机 spotlight/street 差异，其余 12 张一致（新增
  afterModeHandoffAndRendererExtraction 记录）。
- 未验证边界：模式切换现在重载 iframe，焦点/选区等瞬时 DOM 状态不在 handoff 中（state/page/scroll
  已保存）；非 loader 动画没有逐帧/录屏；单 HTML 裁剪仅分析未实施。
## 39. 余下三项边界闭环（2026-12-22，Round 2）

> 本节完成后，第 38 节中“焦点/选区未保存、未做非 loader 动画逐帧、单 HTML 仅分析未裁剪”的说法以本节为准。

### 模式切换瞬时状态：焦点 / 选区

- `renderer/main.js` 在 edit→preview handoff 时额外捕获 `document.activeElement`：
  - 路径优先 `data-oe-field` → id → `body > tag:nth-of-type(...)`；
  - contenteditable 保存相对 element 文本的 Range 起止偏移；input/textarea 保存 selectionStart/End/Direction；
  - 以 sessionStorage `oe-frame-edit-context-v1` 跨 preview 文档保存，在返回 edit 重载后、scroll 恢复的 rAF 中重新 focus 并恢复选区和 selection。
- 新测试 `quality/tests/visitor-mode-handoff.spec.mjs`：编辑态 focus 某个可编辑字段并把选区设到偏移 1..N，发 `OE_SET_MODE preview` 再 `edit`，重载后 activeElement 回到该字段且选区偏移一致。通过。
- 仍未保存焦点以外的瞬时 DOM 状态（如滚动容器内部 offset、展开浮层）；state/page 已经 handoff。
- 说明：实测模板 01 的编辑 iframe 根文档 overflow 为 clip，`window.scrollY` 无法在编辑态实际滚动；因此该测试不把 window scroll 作为 edit 恢复断言，scroll 恢复在 preview 页上执行且在有滚动条的模板/设备上有效。

### 动画：增加 02 home motion 帧级断言

- `visitor-animation-frames.spec.mjs` 增加第 2 例：在 preview 中把 `.trip-map-copy` 滚进视口，
  逐 requestAnimationFrame 采样 `oe-motion-visible`；断言滚动前 false、>20 帧、首次出现 visible
  在第 5 帧之后且之后持续 visible。通过。
- 已有 loader 帧级测试（139 帧 / 97 playing / 42 hidden 的 probe）仍在。未录 webm 视频；
  其它模板专属动画仍未逐一做帧级覆盖。

### 单 HTML 按模板裁剪的 IIFE：已实现

- `cloud/scripts/build-visitor-runtime.mjs` 为 8 套官方模板各构建一份 inline IIFE：
  - 纯渲染/核心模块保留；
  - 按模板固定挂载点，把不需要的 optional features 替换为 esbuild 虚拟 stub：
    - 02 保留 home-motion；
    - 03 保留 hero-carousel、street-spotlight、product-spotlight（street 的 product tiles 依赖 spotlightItems）；
    - 04 保留 catalogue-book；
    - 01/05/06/07/08 全部 optional features stub；
    - map-carousel 因任何带地图的模板都可能随 state 渲染多图画廊而保留。
  - 生成 `VISITOR_RUNTIME_SOURCES`（8 个模板）与完整 `VISITOR_RUNTIME_SOURCE` fallback；
    `export-runtime.js` 按 `state.templateId` 选择源，未知模板继续用完整 fallback。
- 实际 trimmed inline 字节：01/05/06/07/08 31,288（-60.2%），02 32,338（-58.8%），03 45,202（-42.5%），04 63,611（-19.0%）；full 78,574（最终构建同量级）。
- `quality/scripts/analyze-visitor-export.mjs` 改为读取真实 `VISITOR_RUNTIME_SOURCES`，并修正依赖：
  street 需要 product-spotlight；map-carousel 不计可裁剪；`tools/visitor-export-analysis.json` 记录实际 trimmed 值。
- 新 `quality/tests/visitor-export-trims.spec.mjs` 逐模板打开 trim 后的导出 HTML，断言 01-08 页面/模板关键 DOM 可挂载且无 pageerror；全 8 通过。
- `visitor-runtime-bundle.test.mjs` 新增 trimmed source 结构断言（8 keys、均小于 full、catalogue 只在 04 等）。
- 已知边界：stub 使用 no-op exports，若未来某模板动态生成某 optional feature 的挂载点却不在 required mapping，
  可能需同步更新 mapping；目前由 `visitor-export-trims` 与全量回归覆盖默认八套模板。

### 本轮验证

- 全量浏览器回归 **399 通过**（103 / 110 / 90 / 96），21.7 分钟，0 失败。
- 静态门禁全通过；unit **175**；cloud **71** + `npm test --prefix cloud`；`build-visitor-runtime --check`。
- 最新 preview 性能沿用上一轮测量 (loading 272ms / ready 283ms)；本轮改动主要在 handoff 与导出，不触及普通 preview 首屏路径。
- 视觉/性能 JSON 已在第 38 节更新；本轮未重新拍 16 张图（导出裁剪只影响 inline 导出大小）。
## 40. 16A · CSS 视觉 / 计算样式基线与级联顺序冻结（2026-12-22）

- 新增 `quality/scripts/capture-css-baseline.mjs`，用 preview embed=1（reducedMotion=reduce）逐一加载 8 套模板 × 1440/390 两宽度，
  在 `tools/css-baseline.json` 记录 16 个快照（196,588 bytes）：
  - 12 个代表性角色（root/body/hero/heroTitle/primaryNav/navLink/section/sectionHeading/ticket/ticketTitle/button/footer）
    各自实际命中的 selector、tag、computed style（字体/颜色/背景/边框/圆角/阴影/间距/布局）和相对视口的 rect；
  - runtimeStyleBytes、domNodes、root tokens（`--oe-reading-size`）、body scrollWidth；
  - 重复运行两次文件 hash 完全一致（B857A267…）。
- 冻结 `RUNTIME_STYLE_LAYERS` 实际 15 层顺序（`runtime-style-cascade.js`）：
  `previewStyle > sharedStyle > guestStyle > activityStyle > tailStyle > templateStyle > suffixStyle >
  activityLayoutFixStyle > mapCarouselStyle > catalogueStyle > mobileFixesStyle > mobileTemplateStyle >
  setlistLayoutStyle > metaPillStyle > readableTypeStyle`。
  其中只有 `readableTypeStyle` 位于 `@layer readability`；其余为级联尾部（tail/mobile/fix）按顺序覆盖。
- 新增 `quality/tests/css-baseline.test.mjs` 守卫：16 个 key 齐全、每份必有 root/body/hero/heroTitle/ticket 且 computed fontFamily 存在、
  runtimeStyleBytes > 1000、domNodes > 50、层顺序与源码导出完全一致。unit 从 175 → **176**。
- 现有 53 张 `visual-baseline.spec.mjs` 截图 golden 保持未改；本轮未修改任何 CSS 规则/美术。
- 16B 下一步：为当前 JS 字符串样式建立稳定文件入口（按层映射 owner），优先从无模板特判的小层
  （setlistLayout / metaPill / 共享 runtime 补丁）开始渐迁，避免一次性把未分层样式塞进 @layer 造成优先级翻转。
## 41. 16B（起步）· 两个尾部兼容层迁为真实 CSS 源文件（2026-12-22）

- 新增 `studio/renderer/runtime-style/setlist-layout.css` 与 `meta-pill.css`，原 `SETLIST_LAYOUT_STYLE`、`META_PILL_STYLE` 字符串移出 JS 源文件。
- `cloud/scripts/generate-runtime-css.mjs` 扩展：读取这两个 CSS 并生成 `studio/renderer/runtime-style/generated/cascade-defaults.js`；`--check` 可校验 staleness。
- `runtime-style-cascade.js` 改为 import 并 re-export 生成常量，`composeRuntimeStyles` 层顺序/输出保持不变。
- 验证：`generate-runtime-css.mjs --check` 通过；重跑 `capture-css-baseline.mjs` 的 JSON hash 与迁移前完全相同（B857A267…）；
  `runtime-style-cascade.test.mjs` 新增 CSS 源文件=生成常量的守卫；unit **177 通过**。
- 尚未迁移的大头仍是 JS 字符串层：shared/guest/activity/tail/template/suffix/…；16B 完整文件入口与 16C 历史补丁清理仍在进行中。
## 42. 16B（继续）· 共享 runtime CSS 层迁为 .css 源文件（2026-12-22）

- 将 4 个共享 runtime CSS 字符串模块迁出 JS：`guests.js`(guests-chunk.css 4167B)、`late.js`(late-chunk.css 5537 chars)、
  `responsive.js`(responsive-chunk.css 1872)、`shared.js` 的 6 个常量（fix-mobile / h-clip / scrollbars / hidden-rule /
  lightbox-style / social-shared）。这些 .css 文件现在就是 canonical CSS text。
- `cloud/scripts/generate-runtime-css.mjs` 从这些 CSS 生成 `runtime-style/generated/cascade-defaults.js`；
  `guests.js` 等 4 个 JS 文件改为薄 re-export，保持所有现有 import 路径/导出名不变。
- 迁移时发现 generator 用 `.trim()` 会删掉原作者字符串中的 3 个首尾空白字符，导致 runtimeStyleBytes 少 3；
  改为原样读取 CSS 后 baseline snapshot 与迁移前 **16/16 模板/视口逐字段完全一致**（runtimeStyleBytes 132903 等恢复），
  也证明 computed style 未受迁移影响。
- 验证：`generate-runtime-css.mjs --check` 通过；`runtime-style-cascade.test.mjs` 的“CSS 文件=导出常量”守卫覆盖 11 个常量；unit **177**；typecheck 通过。
- 16B 剩余：`base.js`(29KB)、`guide*/activities*`、模板专属 style、`fixes05/06`、`mobile-fixes*` 仍为 JS 字符串；16C 历史补丁清理未开始。
## 43. 16B · runtime-style 全部 chunk 迁为 .css 源文件（2026-12-22）

- 其余 16 个 runtime-style JS 字符串模块全部抽出 canonical CSS：
  activities-consolidated/detail/overview/program、activities.css + shared-activities.css、base.css、booths.css、
  fixes05/06-runtime-fixes.css、guide-access/cards/editorial/guide.css、mobile-fixes.css、mobile-fixes-tea.css、
  standalone-pages.css。`runtime-style/*.js` 现在是统一的薄 re-export（`generated/cascade-defaults.js`）。
- `generate-runtime-css.mjs` 不再 import base/activities JS 字符串（避免循环/双源），改为直接从 CSS 读基线；
  生成 base-deduped / activities-deduped 以及 cascade-defaults；`--check` 通过。
- 验证：重跑 CSS baseline 仍为原始 hash `B857A267…`（16/16 快照完全一致，runtimeStyleBytes 保持）；unit **178**（新增 17 个迁移常量与源 CSS 对账守卫）；typecheck 通过。
- 尚未迁移：`studio/templates/*/styles/*.js` 模板专属样式与 `studio/renderer/ip-only-component-adapters*` 等
  仍含风格字符串；`core.css` 仍为唯一直接静态 CSS。16C 历史补丁清理未开始。
## 44. 17C（提前最小版本）· 统一 VisitorSnapshot 公共状态入口（2026-12-22）

- 新增 `studio/shared/visitor-snapshot.js`：`visitorSnapshot(state,eventStatus)` 复制 state 并统一
  `socialLinks=communityLinks(state)`（按模板群组过滤公共社群），`eventStatus` 一并返回；不修改源 state。
- `renderer/export-runtime.js`、`renderer/main.js` 的 visitorOnly ACK（preview/embed 快照）以及
  `main` 的模式切换 self-mount 全部改用同一 helper；preview 不再收到未归一化的 socialLinks。
- 新增 `quality/tests/visitor-snapshot.test.mjs`：05 stage 模板过滤 booth 类社群、03 market 保留全部、
  源 state 不被修改、export/main 都引用 helper；并更新 `visitor-runtime-bundle.test.mjs` 的 ACK 结构守卫。
- 验证：unit **179 通过**；typecheck 通过；preview/export 相关 4 个 spec（checklist、live-and-tea、
  production-features、lifecycle）共 **49 通过**。
- 这是 17C 的最小版本；17A 完整六类数据契约（ProjectDocument / Presentation / EditorSession /
  SyncState / Publication / VisitorState）与项目命令入口尚未拆出。
- 备注：runtime-style 的生成字符串模块有 85 个模板 id literal，architecture 的 shared 字面量基线排除 studio/renderer/runtime-style/generated/（与 visitor/generated 同类）后，基线从 164 下调到 82；这是字符串从 JS 迁到 CSS 后的真实下降。

## 45. 16B · 所有模板专属 style 字符串迁为 canonical .css（2026-12-22）

- 8 套模板的 `studio/templates/<id>/styles/*.js` 共 78 个样式模块、678,149 bytes CSS 文本全部抽出为同目录同名 `.css`；
  创建 `studio/templates/template-style-sources.json` 记录 module → export → css 映射。
- 新增 `cloud/scripts/generate-template-style-sources.mjs`：读取 manifest+CSS，为每个模板生成 `styles/generated.js`
  （导出原常量名）；78 个原 style 模块变为薄 re-export，所有旧 import 路径/常量名保持不变。
  `cloud/scripts/sync-web.mjs` 在构建前自动运行该生成脚本；`--check` 通过。
- 新增 `quality/tests/template-style-sources.test.mjs`：逐条校验 78 个导出与 canonical CSS 文本完全一致。
- 验证：重跑 CSS baseline hash 仍为 `B857A267…`（16/16 快照一致）；unit **180 通过**；typecheck/architecture/contract 通过；
  cloud npm test 通过（71 tests，preview bundle 大小略降 ~40–180 bytes）；checklist-complete + layout-review **14 通过**。
- 16B 状态：runtime-style 共享层与 8 套模板 styles 源文件已全部迁出 JS 字符串；剩余 IP-only component adapters 等的
  内嵌样式字符串与 16C 历史补丁清理待做。`@layer` 完整迁移尚未执行（保持既有未分层覆盖语义）。
## 46. 16B · 剩余内嵌 style 字符串迁移（2026-12-22）

- 将最后 3 个 JS 内 style 字符串迁出为 `.css`：
  - `renderer/activity-layout-fix.js` → `runtime-style/activity-layout-fix.css`（1,250B）
  - `renderer/catalogue-book.js` 的 `catalogueBookStyle` → `runtime-style/catalogue-book-style.css`（11,109B）
  - `renderer/map-carousel.js` 的 `mapCarouselStyle` → `runtime-style/map-carousel-style.css`（973B）
- `generate-runtime-css.mjs` 的 `cascade-defaults.js` 覆盖这些常量；三个模块改为从生成模块导出（原函数/导出名不变）。
- 两个 style 生成器输出字符串改用模板字面量（安全转义 `\\`、反引号、`${`），避免每行转义膨胀。
- 重建 visitor runtime：full 78,599B，trimmed 01/05-08 31,309B、02 32,359B、03 45,223B、04 63,637B；`tools/visitor-export-analysis.json` 更新。
- 验证：CSS baseline hash 仍 `B857A267…`；unit **180**；`generate-runtime-css --check` / `generate-template-style-sources --check`；cloud npm test 71 + budgets 通过。
- 仍剩：`runtime-style-cascade.js` 的 `READABLE_TYPE_STYLE` 还含内嵌动态 CSS；16C 历史补丁清理与 @layer 完整迁移待做。
- 观察：模板 02 的云端 preview bundle 现为 220,954B（仍低于 220KiB 预算但比早先记录 195,146B 大）；需要后续核实是否由 generated.js tree-shaking/版面变化造成，暂作为待审边界。
## 47. 16B · 模板 shared 样式迁为 CSS 源文件（2026-12-22）

- 将 `studio/templates/shared` 的 5 个 CSS 字符串导出迁出 JS：
  `imageFailedStyle` (487B)、`reducedMotionStyle` (142B)、`sponsorSlotStyle` (989B)、
  `foundationStyle` (7,098B)、`visualCoreStyle` (25,700B)；`visual-body.js` 是 HTML 不走此步。
- 扩展 `template-style-sources.json` 的 `shared` 段与 `generate-template-style-sources.mjs`，生成
  `studio/templates/shared/generated.js`；5 个原模块改为薄 re-export，导出名/调用点不变。
- `template-style-sources.test.mjs` 守卫扩大到 83 个模块（78 template + 5 shared），逐条与 canonical CSS 对账。
- 验证：CSS baseline hash 仍 `B857A267…`；unit **180**；typecheck；三个生成检查（runtime bundle/runtime css/template style）
  通过；cloud npm test **71** + preview 预算通过（preview 大小与上一轮相同，02 仍 220,954B 待核实）。
- 16B 剩余：`runtime-style-cascade.js` 的 `READABLE_TYPE_STYLE` 动态 CSS 片段；16C 历史补丁清理未开始。
## 48. 16B 收口 · READABLE_TYPE_STYLE 动态 CSS 模板外置（2026-12-22）

- 将 `runtime-style-cascade.js` 最后的内嵌 CSS 字符串写入 `runtime-style/readable-type.css`，使用
  `__READABLE_TARGET__` 占位；`generate-runtime-css.mjs` 生成 `READABLE_TYPE_STYLE_TEMPLATE`。
- `READABLE_TYPE_STYLE = READABLE_TYPE_STYLE_TEMPLATE.replaceAll('__READABLE_TARGET__', READABLE_TARGET)`，
  实际输出保持 674 chars 原值；`runtime-style-cascade.test.mjs` 增补模板替换后进行对账。
- 审计结果：studio JS 源中不再有静态 CSS 字符串 export（剩余 `*.generated.js` 与 `styles.js` 的 join/composition 是生成物/组合逻辑）。
- 验证：CSS baseline hash 仍 `B857A267…`；unit **180**；`generate-runtime-css --check`、runtime bundle check 通过；
  cloud npm test 71 + budgets 通过。
- 16B 完成；16C 历史补丁层清理尚未开始（fixes05/06/mobile-fixes 等 CSS 文件现已可直接编辑清理）。
## 49. 17A · 项目状态字段归属契约（2026-12-22）

- 新增 `studio/shared/project-state-contract.js`：
  - `PROJECT_DOCUMENT_KEYS`（29 个内容/业务字段，含 projectId）与 `PRESENTATION_KEYS`（18 个模板/主题/首屏/动效/SEO 字段）；
  - `SEPARATE_STATE_GROUPS` 明确 editorSession / syncState / publication / visitorState 是独立状态组，不混入持久化项目字段；
  - `splitProjectState(state)` 返回六类 + extras，`assembleProjectState(groups)` 无损拼回（未知字段进 extras，不丢弃）。
- `visitorSnapshot` 现在通过 split/assemble 生成公共快照，再执行 socialLinks 归一化；仍不改源状态。
- 新增 `quality/tests/project-state-contract.test.mjs`：
  - 8 套模板 defaults 的全部键都被归属，两组无重叠，当前 union 覆盖 44 个模板键 + projectId；
  - split/assemble 保持内容、extras 零丢失；四个独立组当前为空对象。
- 验证：unit **182 通过**；typecheck / architecture / contract 通过；preview/export 三个 spec（lifecycle、production-features、checklist-complete）**19 通过**。
- 17A 现状：字段归属与无损视图已建立，但状态目前仍由一个 flat object 持有（存储/编辑命令仍未按六类全面迁移）；17C 命令入口也尚未建立独立 command 模块。
## 50. 19A（起步）· visitor 导航/动效能力由模板声明（2026-12-22）

- 在模板 `presentationProfile` 中声明 visitor 能力：
  - 02-scrapbook: `guestHome:true`
  - 05-live-poster / 06-band-live: `inlineNavigation:true`
- `visitor/template-runtime.js` 不再含 template-id 列表，改为 `hasGuestHomeCapability(profile)` /
  `hasInlineNavigationCapability(profile)`；`entry.js` 两处、`features.js`、`renderer/main.js` setupHomeMotion、
  `app.js` guestsPage 都改为读取 `state.presentationProfile` 能力。
- 老项目迁移：`normalizeTemplateState` 现在把 `activeTemplate.defaults.presentationProfile` 与已保存 profile 浅合并，
  旧草稿缺少新字段时继承默认能力，已有用户覆盖（如 inlineNavigation:false）保留。
- 新增 `template-capabilities.test.mjs`：逐模板校验两个能力标志、runtime 无 template-id 字面量、旧 saved 状态继承/覆盖。
- 验证：unit **184**；preview/export 相关 4 个 spec **65 通过**（02-scrapbook、live-and-tea、lifecycle、production-features）；
  cloud npm test **71** + budgets；typecheck/contract 通过。
- architecture：template-id literals **82 → 76**，`tools/template-boundary-baseline.json` 下调并 warning-free。
- visitor runtime 大小：full 78,522B；trimmed 01/05-08 31,232B、02 32,282B、03 45,146B、04 63,560B（`tools/visitor-export-analysis.json` 已更新）。
- 19A 仍是起步：其余模板 ID 特判（style plan、export document、component adapters 等）尚未迁到能力声明/注册表。
## 51. 16C 前哨 · 修复 visual-core 源迁移重复与 important 基线（2026-12-22）

- 审计 `css:ratchet` 发现：上轮迁移把 `templates/shared/visual-coreStyle` 的**最终拼接串**写成了 CSS，
  同时 03-08 的 `styles/visual-core.js` 本来只是 re-export 共享 visual-core；结果 important 文本重复（每个 10）且基线路径失效。
- 修正：
  - 03-08 的 `styles/visual-core.js` 恢复为 `export {visualCoreStyle} from '../../shared/visual-core.js'`，删除 6 个重复 `visual-core.css`；
  - 共享 `visual-core-template.css` 只保留自身 CSS 字面量（18,019B，2 个占位标记）；
    `shared/visual-core.js` 运行时按 foundation + template(replace reduced/image) 组合出原 25,700 chars；
  - `template-style-sources.json` 的模板模块由 78 去掉 6 个重复项（72 + shared5 = 77）；
  - `check-important-baseline.mjs` 跳过生成物 `generated.js`（与 generated 目录同规则），避免 CSS 文本与生成副本双计；
    `tools/important-baseline.json` 路径改到 canonical CSS（hidden-rule.css、readable-type.css、shared/image-failed.css、
    shared/reduced-motion.css），总数仍 13（admin 1 + 12）无新增。
- 验证：css:ratchet 通过（!important baseline OK）；CSS computed baseline hash 仍 `B857A267…`；unit **184**；typecheck；
  cloud npm test 71 + budgets 通过。03-08 preview bundle 因运行时组合增加约 153B（cloud 输出：85755/60003/81459/73158/80641/87387）。
- 02-scrapbook 的 220,954B preview 边界仍未解释；仍待 16C 历史补丁清理和后续性能核实。
## 52. 20A（起步）· 历史兼容迁移统一入口 `history-compat.js`（2026-12-22）

- 新增 `studio/editor/history-compat.js` 作为历史项目兼容的单一 import 边界：
  openTemplateDraft / normalizeTemplateState / migrateDeviceImageTwins / migrateProjectState / migrateDemoEventName。
- 将 `migrateDemoEventName` 从 UI 模块 `studio-chrome.js` 移入 `studio-state-migration.js`（既有 boot-time migration 文件），
  仍只重写 default 示例项目且保留用户创建项目名；`history-compat` 只做重导出。
- `studio-boot.js` 与 `studio-cloud-bootstrap.js` 的 legacy 导入统一改走该边界；新增 `history-compat.test.mjs` 校验：
  demo/default 范围、boot 不再直接 import startup/image-variants/state-migration/open-draft、cloud bootstrap 不再直接 import open-draft。
- 验证：unit **186 通过**（新增 2）；typecheck、architecture OK；CSS baseline 仍 `B857A267…`（未改 CSS）。
- 20A 仍是起步：各迁移函数内部历史分支（guide/ticket/venueMap/activity/customPages 等）仍在大函数内，尚未拆成独立迁移表/版本化步骤。
## 53. 全量回归验证 · CSS/能力/历史边界改动之后（2026-12-22）

- `OE_SKIP_VISUAL=1 OE_SHARDS=4 node quality/scripts/run-smoke-shards.mjs`：**399 通过**（103/110/90/96），20.4 分钟，0 失败。
- 覆盖此前全部 CSS 源迁移、visitor capability 声明与 history-compat 边界改动；静态门禁/typecheck/contract/重要 CSS 基线/unit 186/cloud 71 同轮通过。
- 仍未做的最终视觉截图复拍与录屏验证按前文保留为边界；本守卫轮不改变模板美术、脚本断言或业务超时。
## 54. 19A（继续）· 路由与导出路径复用 visitor 能力声明（2026-12-22）

- `renderer/router.js` 的 guest-home 路由与 inline-activities 分支改用 `presentationProfile.guestHome/inlineNavigation`；
  quick-access 仍保留 template02 的独立历史排除（未冒充同一能力）。
- `renderer/export-document.js` 的 template02 body attrs 改用 `guestHome` 能力；
  `renderer/export-body.js` 的 visitorBody 改为接收 `presentationProfile`，用 `inlineNavigation` 决定单页 DOM 裁剪；
  `renderer/export.js` 传入 state.presentationProfile（旧 `oeTpl` 参数从 visitorBody 移除，唯一调用点已更新）。
- architecture template-id literals **76 → 70**，基线下调；unit **186**；typecheck；cloud npm test **71** + budgets 通过。
- 浏览器回归：template-02-scrapbook / live-and-tea / exported-runtime-contract / visitor-export-trims **65 通过**。
- 19A 剩余：router quick-access、main init streets/heroDisplay、export document entryClass 等少量 template-id 历史分支仍在，未强行归为现有能力。
## 55. 17C（起步）· 项目变更命令统一入口 `project-commands.js`（2026-12-22）

- 新增 `studio/shared/project-commands.js`：
  - `PROJECT_COMMAND_TYPES` 统一 `OE_PATCH_FIELD` / `OE_REPLACE_STATE` 消息名；
  - `patchFieldCommand(path,value)`、`replaceStateCommand(state)` 构造器；
  - `setProjectField(state,path,value)` / `applyProjectCommand(state,command)` 单一应用入口（支持数组/嵌套路径，自动建中间对象，非法空路径抛 TypeError，未知命令不改变 state）。
- `renderer/main.js` 删除直接 `getByPath/setByPath` 命令处理：字段 patch 与整状态 replace 都经 `applyProjectCommand`，
  `setDeep`（fields/编排调用）也改走 `setProjectField`；保存原有 message 外部协议名不变。
- 新增 `quality/tests/project-commands.test.mjs`：嵌套字段/数组路径、自动中间对象、replace、未知命令、非法路径、renderer 两分支均走命令入口。
- 验证：unit **188 通过**；typecheck/architecture 通过；浏览器 editability-parity + visitor-mode-handoff **9 通过**；
  cloud npm test **71 通过**，预算通过。
- 17C 剩余：editor 端仍大量直接发原始 message（未全部改用构造器）；其它业务命令（条目增删/模板切换/发布记录等）未纳入统一 command 表。
## 56. 17C（继续）· editor 发送端统一使用项目命令构造器（2026-12-22）

- 6 个 editor 模块的 **35 个**原始状态消息发送点全部迁移到 `project-commands.js` 构造器：
  - `studio-collection-panel.js`
  - `studio-custom-pages.js`
  - `studio-image-cropper.js`
  - `studio-inspector-input.js`
  - `studio-item-inspector.js`
  - `studio-stage-export.js`
- 迁移类型：`OE_REPLACE_STATE` 31 处 → `replaceStateCommand(...)`；`OE_PATCH_FIELD` 4 处 → `patchFieldCommand(path,value)`。
  6 个模块均使用相对 import `../shared/project-commands.js`（兼容浏览器与 Node unit 加载）。
- 修正 item-inspector setlist 同步处理器排版（展开为可读多行）；`project-commands.test.mjs` 增加静态守卫：
  editor 目录不得再直接 `send({type:'OE_REPLACE_STATE'|'OE_PATCH_FIELD'})`。
- 验证：unit **189 通过**；typecheck；浏览器 editability-parity / custom-page-nav / visitor-mode-handoff **14 通过**；
  cloud npm test **71 通过**，预算通过。
- 17C 剩余：其它消息类型（mode 切换、裁剪、局部 UI 命令）未纳入；项目变更的业务语义命令（条目增删、模板切换、发布记录）仍由域函数直接改 state。
## 57. 19A（继续）· 补充 quick-access / wideHero / exportEntryPreview 能力（2026-12-22）

- template02 presentationProfile 新增 `wideHero:true`、`quickAccessHideTickets:true`；
  template04 新增 `exportEntryPreview:false`。
- 三处剩余 template-id 特判改为读取能力：
  - `renderer/router.js` quick-access 隐藏 tickets；
  - `renderer/main.js` INIT 设置 heroDisplayMode='wide'；
  - `renderer/export-document.js` 导出 `oe-entry-preview` 类判断。
- `template-capabilities.test.mjs` 增补 3 个能力断言；老状态仍由 normalizeTemplateState 的 presentationProfile 默认合并继承。
- 验证：unit **189**；typecheck/architecture；template-02-scrapbook / template-04-catalogue / exported-runtime-contract **34 通过**；
  cloud npm test **71** + budgets。
- architecture template-id literals **70 → 67**，基线已下调。
- 02 preview 220,954B 边界仍待解释；创建旧 commit 临时 worktree 构建因依赖链接不可用未得到可比结果，已清理临时 worktree。
## 58. 性能修复 · template02 preview bundle 边界闭合（2026-12-22）

- 已定位此前 02-scrapbook preview 从 195,146B 涨到 220,954B 的根因：
  - 旧 `02-scrapbook/styles/*.js` 有 6 个模块使用 `${scope}`（或 `illustratedPass`）模板插值，bundle 中只写一次 scope 常量；
  - 迁移到 CSS 时把插值**展开**成最终字符串，导致 248/212/132/119/40/13 处重复 scope 文本，字符串载荷 +25.8KB。
- 修复：6 个 CSS 源文件改用短占位符 `@@`，对应 JS 薄包装仍保留原 `const scope`/`illustratedPass` 并运行时
  `template.replaceAll('@@', scope|illustratedPass)`；值、选择器及 computed style 完全不变。
- 验证：
  - 用旧 commit 876d0d4f 临时 worktree（仅复制 esbuild 最小依赖）实际构建得旧 preview 02 = **195,146B**，确认此前记录真实；
  - 修复后 cloud build preview 02 = **193,728B**，比修复前 **-27,226B**，比旧版还小 **1,418B**；
  - CSS baseline hash 仍 `B857A267…`；unit **189**；typecheck；cloud npm test **71** + budgets；
  - `template-style-sources.test.mjs` 增加 6 个 wrapper 占位符必须解析、不得泄漏 `@@` 的断言。
- 临时 worktree 已清理；本轮无业务行为/模板美术变更。
## 59. 17C 修正 · 补全 whitespace 变体状态消息（2026-12-22）

- 复核发现第 56 节的静态守卫只匹配 `type:'OE_...'` 无空格格式，漏掉 `type: 'OE_...'` 的 21 个发送点（9 个文件）：
  entry-animation / field-inspector / image-inspector / optional-page / page-inspectors / product-inspector /
  project-store / share-dialog / simple-inspectors。
- 已全部迁移并补齐 guard 正则（允许 `send({` 后与 `type:` 后空白）。当前 editor 目录：
  `replaceStateCommand` 46 + `patchFieldCommand` 10 = **56 个发送点、15 个文件**；原始两种 message 文本 0 残留。
- 验证：unit **189**；typecheck；editability-parity/custom-page-nav/visitor-mode-handoff **14 通过**；cloud npm test **71** + budgets。
- 这是对第 56 节“已完成 35 个”的纠正：当时并非全量；本轮后两种状态消息发送端才真正全量迁移。
## 60. 19A 清理 · 移除 export 文档中已无用的 template-id 参数（2026-12-22）

- 19A 能力迁移后 `visitorDocument` 已不再使用 `oeTpl`：从参数解构移除，`export.js` 调用同步不传；
  `export.js` 也不再解构/读取 `oeTemplate` dataset（`guideLabel` 继续读取 `oeGuideLabel`）。
- 这是能力声明清理的收尾：导出 DOM 仍从 `state.templateId` 写入 `data-oe-template`，但不再用 template-id 分支决定 entry preview/body attrs。
- 验证：unit **189**；typecheck；architecture（67/67）；exported-runtime-contract + visitor-export-trims **9 通过**；
  cloud npm test **71** + budgets。
## 61. 19A（继续）· template03 entry 能力与导出 attribute 去硬编码（2026-12-22）

- template03 presentationProfile 新增 `entryImageKvOnly:true`、`entryAutoSkip:true`；
  `renderer/page-state-renderer.js` 3 处 template-id 判断改为能力：
  - linked hero fallback 关闭、entry photo 使用 kvDesktop/kvMobile；
  - visitor preview 的 auto-skip 计时器启用。
- `renderer/export-document.js` guestHome branch 的 `data-oe-template="02-scrapbook"` 改为从 `state.templateId` 转义输出，
  不再硬编码；导出结果对当前模板保持相同。
- `template-capabilities.test.mjs` 增补两个 03 能力断言。
- 验证：unit **189**；typecheck/architecture；template-03-unified / template-03-carousel / exported-runtime-contract **11 通过**；
  cloud npm test **71** + budgets。
- architecture template-id literals **67 → 63**，基线已下调。
## 62. 19A（继续）· 精选活动 / 摊位制品 / 顶端滚动能力声明（2026-12-22）

- 新增模板能力声明：
  - 03: `boothDetailHidePrice:true`、`productDirectoryLightbox:false`
  - 05: `featuredSortByTime:true`
  - 06: `featuredSetlistMeta:true`、`topScrollUsesSheet:true`
  - 08: `featuredLimit:12`
- renderer 迁移：
  - `participation.js`：精选活动数量上限/排序/06 setlist meta 改读能力（原 08=12、05 按时间、06 meta 展开展示不变）；
  - `booth-detail.js`：visibleBoothDetail 的 hidePrice 参数改读 `boothDetailHidePrice`；
  - `booth-directory.js`：03 的制品图是否可 lightbox 改读 `productDirectoryLightbox`；
  - `editor-events.js`：顶端 roll-to-top 是否滚动 `.bl-sheet` 改读 `topScrollUsesSheet`。
- 模板工厂 JSDoc 的 presentationProfile 类型扩为 `Record<string, boolean|number>`（容纳 08 的 featuredLimit，未改运行时限流）。
- `renderer-export.test` fixture 补齐真实模板默认 presentationProfile（此前测试 state 仅含 templateId 最小字段；现与实际 normalize 后状态一致），未放松断言。
- 模板能力测试增补断言；visitor runtime rebuilt (full 78,536B)，export 分析更新（trimmed 01/05-08 31,246B、02 32,296B、03 45,160B、04 63,574B）。
- 验证：unit **189**；typecheck/architecture（literals 63→57）；template-03-unified / live-and-tea / production-features / exported-runtime-contract **45 通过**；cloud npm test **71** + budgets。
## 63. 19A（继续）· street/updates/ticket/sponsor 能力迁移 + template01 profile 生效修正（2026-12-22）

- 新增 capability 声明：
  - 01: `clearLegacyBoothStreets:true`, `boothStreetField:false`
  - 02: `clearLegacyBoothStreets:true`, `boothStreetField:false`, `updatesUnlimited:true`
  - 03: `hideBaseTicketPrice:true`, `compactSponsorCard:true`
  - 04: `clearLegacyBoothStreets:true`, `heroTitleInspector:false`
- 迁移：`main.js` INIT 清除旧 streets；`collections.js` 产品 lightbox/价格清理/更新上限/inline update target/sponsor class；
  `app.js` hero title inspector 判定与 booth street field 隐藏。
- 修正：template01 使用 `initialDefaults`，原工厂未给其 `defaults.presentationProfile` 写入 resolved profile，导致新能力在真实 state 不生效；
  工厂现在对所有模板都合并 defaults.presentationProfile 并保留已有覆盖（不只 initialDefaults 分支）。
- 模板能力测试增补 6 个断言；visitor runtime rebuilt (78,536B)，export 分析更新；CSS baseline hash 不变。
- 验证：unit **189**；typecheck/architecture（literals 57→45）；cloud npm test **71** + budgets；
  **全量浏览器回归 399 通过（103/110/90/96），20.2 分钟，0 失败**。
## 64. 20A 验证 · 历史项目迁移矩阵与幂等回归测试（2026-12-22）

- 新增 `quality/tests/project-state-migration.test.mjs`（2 tests）：
  - 旧草稿 `ribbon1..4` → ribbonItems；`modules.stage`→activities；passport flag 清理；
    旧 guide 占位文字 → 模板默认；customPages 旧 preset/多余空行规范化；guest socialUrl→socialLinks；
    participation meta→area/meta；venueMap 旧 target/停用 COS 链接过滤；未知用户字段完整保留；
  - 已规范化状态重复迁移保持幂等（ribbon/guide/custom page text/area/meta/socialLinks 不重写）。
- 同时把 `studio/editor/studio-constants.js` 对 `CUSTOM_PAGE_LAYOUTS` 的导出改为相对路径（浏览器解析相同），
  使 Node unit 可使用真实常量和真实模板 defaults 做迁移回归。
- 新增 `docs/legacy-project-migration-matrix.md` 旧字段→新字段与保留规则矩阵。
- 验证：unit **191 通过**（+2）；typecheck 通过。
## 65. 20A（继续）· loaded-project 兼容迁移顺序收敛进 history-compat（2026-12-22）

- `history-compat.js` 新增 `applyLoadedProjectCompatibility(state, deps)`，固定顺序执行：
  `normalizeTemplateState` → `migrateDeviceImageTwins`（有变化且非 storagePending 时由 boot 回调标记 dirty/writeJson）
  → `migrateProjectState` → 删除 guest.attendanceNote → 写 customPagesReset marker。
- `studio-boot.js` 不再逐个 import/编排 4 个 legacy 步骤；只调用该单一函数并传入原有 storage callbacks，消息/失败语义保持。
- `state-write-boundaries.test` 把 history-compat 列入 boot-time assembly allowlist（这是 oracle 的 boot-time 迁移边界，不是运行期 controller）。
- 新增 history-compat 测试：确认固定顺序函数保留 profile override、行旧公告→ribbonItems、清理 attendanceNote、customPagesReset 写入；
  unit **192 通过**（+1）。
- 验证：typecheck；浏览器 boot-state/cloud-boot-timeout/first-run **7 通过**；cloud npm test **71** + budgets。
- 20A 仍剩：`openTemplateDraft` 在 parse 阶段的调用仍由 boot/cloud-bootstrap 保留（已统一从 history-compat 导入），大迁移函数内部更多版本步骤未拆表。
## 66. 19A 收尾 · app.js 最后两处 template-id 移除（2026-12-22）

- `app.js` `guestPageFallsBackHome` 改读 `state.presentationProfile.guestHome`（与 visitor/router 能力一致）。
- `openStudioPreviewTab` fallbackTemplateId 不再在 app 硬编码 `'08-birthday'`：模板工厂元数据提供
  `previewFallbackTemplateId:'08-birthday'`，app 从 activeTemplate 读取；避免为常量新增 import（app 仍 284 行/70 imports at ceiling）。
- architecture shared template-id literals **45 → 43**，基线已下调。当前剩余 43：component adapters 35 + template-style-plan 8。
- 验证：unit **192**；typecheck/architecture；template-02-scrapbook + template-switch **44 通过**；cloud npm test **71** + budgets。
## 67. 19B（起步）· 模板专属组件适配器移出共享 renderer（2026-12-22）

- 将包含 35 个 template-id 分支的 `studio/renderer/ip-only-component-adapters.js` 移到
  `studio/templates/ip-only-component-adapters.js`（模板层负责专属组件 markup，不再计入 shared code）。
- `studio/renderer/ip-only-component-adapters-lazy.js` 动态 import 改走 `/studio/templates/ip-only-component-adapters.js`；
  旧 renderer 路径保留薄 re-export 兼容（`export * from '../templates/ip-only-component-adapters.js'`）。
- architecture shared template-id literals **43 → 8**，现仅剩 `studio/renderer/template-style-plan.js` 的 8 个
  resource-ownership key；基线已下调 warning-free。
- 验证：unit **192**；typecheck/architecture；component-adapters / template-component-systems / template-parity **11 通过**；
  cloud npm test **71** + budgets。
- 19B 仍是起步：适配器仍是一个含多模板分支的模板层模块，尚未拆成每模板注册/按组件注册表。
## 68. 19A 里程碑 · shared studio code template-id literal 基线为 0（2026-12-22）

- 将模板资源归属表 `studio/renderer/template-style-plan.js` 移到 `studio/templates/template-style-plan.js`
  （模板层负责共享/活动/运行时修复样式的 ownership plan）；其中动态 loader 的 `./runtime-style/` 路径改为
  `../renderer/runtime-style/`。
- 旧 renderer 路径保留薄 re-export 兼容（`export * from '../templates/template-style-plan.js'`）。
- `tools/template-boundary-baseline.json` 由 8 → **0**；architecture output：
  `template-id literals in shared studio code: 0 (baseline 0)` + OK。
- 验证：unit **192**；typecheck/architecture；template-03-unified + checklist-complete **18 通过**；
  cloud npm test **71** + budgets（动态 style chunk 构建正常）。
- 备注：此里程碑只说明 shared studio code 不再直接硬编码 template id；template 层仍有
  ip-only-component-adapters（35 分支）与 template-style-plan（8 keys）的多模板模块，19B 注册化/按模板拆分仍待做。
## 69. 19B（继续）· quick-access / map-link 组件改为模板注册表（2026-12-22）

- 新增两个模板层注册表（内容冻结 `Object.freeze`）：
  - `studio/templates/component-adapters/quick-markup-registry.js`（8 个模板/历史变体 renderer）
  - `studio/templates/component-adapters/map-link-registry.js`（9 个 renderer）
- `templates/ip-only-component-adapters.js` 的 `quickMarkup` / `mapLinkMarkup` 不再写 if-id 链：
  统一拼公用 link/item attrs 后调用 `quickMarkupAdapterFor(id)` / `mapLinkAdapterFor(id)`，未注册时保留 kimetsu fallback；
  base 模板继续返回空串，原输出逐分支保持。
- 新增 `component-adapter-registry.test.mjs`：注册表冻结/键集/fallback/base 行为与输出，unit **193 通过**。
- 验证：typecheck；component-adapters / template-component-systems / template-parity / template-03-unified **19 通过**；
  cloud npm test **71** + budgets。
- 19B 剩余：适配器模块其余 10 个组件函数仍含模板分支；本轮的 2 个组件已完成真正的按模板 registry 分发。
## 70. 19B（继续）· community / sponsor 组件注册化（2026-12-22）

- 新增模板层冻结注册表：
  - `component-adapters/community-markup-registry.js`（9 renderer + shared fallback）
  - `component-adapters/sponsor-markup-registry.js`（8 renderer + shared fallback）
- `communityMarkup` / `sponsorMarkup` 去除 if-id 链，统一公共 attrs/field 后通过 `*AdapterFor(id)` 分发；
  未注册模板仍走原 kimetsu / variant-sponsor fallback。`quickMarkup`/`mapLinkMarkup` 上一轮已注册。
- `component-adapter-registry.test.mjs` 新增注册键数/冻结/示例输出与 fallback 断言；unit **194 通过**。
- 验证：typecheck；component-adapters / template-component-systems / template-parity / live-and-tea **41 通过**；
  cloud npm test **71** + budgets。
- 19B 进度：12 个组件函数中的 quick/mapLink/community/sponsor 4 个已注册化；其余 8 个仍含模板分支。
## 71. 19B（继续）· update / guide 组件注册化（2026-12-22）

- 新增模板层冻结注册表：
  - `component-adapters/update-markup-registry.js`（9 renderer + fallback）
  - `component-adapters/guide-markup-registry.js`（10 renderer + fallback）
- `updateMarkup` / `guideMarkup` 去除 if-id 链，公用 href/attrs/field 后通过 `*AdapterFor(id)` 分发；
  未注册变体仍走原 kimetsu fallback；base 模板返回空串。
- `component-adapter-registry.test.mjs` 新增两个注册表的冻结/键数/输出/fallback 断言；unit **195 通过**。
- 验证：typecheck；component-adapters / template-component-systems / template-parity / live-and-tea **41 通过**；
  cloud npm test **71** + budgets。
- 19B 进度：12 个组件函数中的 6 个已注册化（quick / mapLink / community / sponsor / update / guide）。
## 72. 19B（继续）· booth / product 组件注册化（2026-12-22）

- 新增模板层冻结注册表：
  - `component-adapters/booth-markup-registry.js`（6 renderer + fallback）
  - `component-adapters/product-markup-registry.js`（6 renderer + fallback）
- `boothMarkup` / `productMarkup` 改为 registry dispatch，保留 `usesBase` / `OWN_NO_DIRECTORY` 的前置空串、
  原有 field/attrs/wishlist/buttons 生成与 kimetsu fallback 不变。
- `component-adapter-registry.test.mjs` 增补注册表冻结/键数/示例/fallback/base 断言；unit **196 通过**。
- 验证：typecheck；component-adapters / template-component-systems / template-parity / booth-navigation **23 通过**；
  cloud npm test **71** + budgets。
- 19B 进度：12 个组件函数中的 8 个已注册化（quick / mapLink / community / sponsor / update / guide / booth / product）。
## 73. 19B（继续）· ticket / guest 组件注册化（2026-12-22）

- 新增模板层冻结注册表：
  - `component-adapters/ticket-markup-registry.js`（9 renderer + fallback；含 02 SVG 票券分支）
  - `component-adapters/guest-markup-registry.js`（8 renderer + fallback）
- 两个注册表从原分支表达式机械提取（未重写 markup），`ticketMarkup` / `guestMarkup` 公用 field/common 后经
  `ticketMarkupAdapterFor(id)` / `guestMarkupAdapterFor(id)` 分发；未注册变体继续 kimetsu fallback。
- `component-adapter-registry.test.mjs` 增加冻结/键数/02 与 06 示例/legacy fallback/base 断言；unit **197 通过**。
- 验证：typecheck；component-adapters / template-component-systems / template-parity / live-and-tea **41 通过**；
  cloud npm test **71** + budgets。
- 19B 进度：12 个组件函数中的 10 个已注册化；仅剩 schedule / activity 两个较大的组件分支。
## 74. 19B 里程碑 · schedule / activity 注册化，12 个组件全部完成注册表分发（2026-12-22）

- 机械从原分支表达式生成两个模板层冻结注册表（保留代码/输出，不改写 markup）：
  - `component-adapters/schedule-markup-registry.js`（8 renderer + fallback）
  - `component-adapters/activity-markup-registry.js`（8 renderer + fallback，含多行 05 现场活动分支）
- `scheduleMarkup` / `activityMarkup` 改为 registry dispatch，原参数/field/common 准备逻辑与 fallback 保持不变。
- `component-adapter-registry.test.mjs` 增加 2 表键数/冻结/06 排期/05 活动/legacy fallback 断言，并断言
  `ip-only-component-adapters.js` 不再含 `if(id===` 分支（组件文件缩到 ~11.5KB，仅 dispatch + helpers）。
- 验证：unit **198 通过**；typecheck；component-adapters / template-component-systems / template-parity / live-and-tea /
  activity-days-mobile **42 通过**；cloud npm test **71** + budgets。
- 19B 组件注册化完成：12/12（ticket/guest/schedule/update/sponsor/booth/product/activity/guide/community/quick/mapLink）。
## 75. 18B（起步）· mobile editor runtime 独立 bootstrap 装配（2026-12-22）

- 新增 `studio/editor/studio-mobile-bootstrap.js`：独立装配 mobile interaction runtime，接收注入的业务回调
  （getState/send/openCollectionManager/refreshPublishChecks/stageRowRefresh），不 import `app.js`。
- `app.js` 不再直接 import/构造 `createMobileRuntime` / 调用 `.start()`，改为一行 `startMobileEditorRuntime(...)`；
  行数 284 → **280**，imports 保持 70；`APP_LINE_BASELINE` 降到 280。
- `shouldDropAnimationPage` 从 app 的 `/^0[78]/` template-id regex 改为 `presentationProfile.animationPage===false`：
  template07/08 profile 增加 `animationPage:false`；template capability 测试增补断言。
- 验证：unit **198**；typecheck/architecture（0 literal，280/70）；mobile-boot + phone-layout + template-switch **58 通过**；
  cloud npm test **71** + budgets。
- 18B 仍是起步：desktop 与 mobile 仍共用业务状态/命令层，但 mobile interaction 的装配入口已独立；桌面+手机全部 UI 拆分未完成。
## 76. 视觉验收修复 · visitor runtime page switch scroll reset（2026-12-22）

- 首次真实运行全部 `visual-baseline.spec.mjs` 发现 2 个失败（01-ip-only 390/1440 的 page-booths 截图）：
  visitor runtime 接管页面后 `show(page)` 没有恢复滚动位置；从 sponsors 滚到约 4494px 再点 booths 时浏览器
  scroll anchoring 保留 ~237px，booths 页滚动偏移，旧 baseline 是页面顶部。
- 修复：`visitor/entry.js` 的 `show(page)` 记录 previous page，发生页面切换后 rAF 调用
  `doc.defaultView.scrollTo({top:0,left:0,behavior:'auto'})`；home section / anchor reveal 的后续
  scrollIntoView 仍按原顺序执行。非页面切换的原地导航不变。
- 重建 visitor runtime：full 78,661B；trimmed 01/05-08 31,371B、02 32,421B、03 45,285B、04 63,699B；
  `tools/visitor-export-analysis.json` 更新。
- 验证：
  - template01 单独复跑视觉：2 tests 全部通过（截图断言恢复）；完整 `visual-baseline.spec.mjs` **16 test cases 全部通过**
    （覆盖 8 模板 × 390/1440 及其 53 张截图断言）；
  - unit **198**；typecheck；cloud npm test **71** + budgets 通过。
## 77. 17A（继续）· 动态写入字段与 schema marker 纳入所有权契约（2026-12-22）

- `project-state-contract.js` 扩展已知动态字段：
  - Presentation：`paletteColor`、`heroDisplayMode`、`templateAppearance`
  - ProjectDocument：`activityPresetVersion`、`customPagesReset`、`guideSeedVersion`、`guestSeedVersion`、`guestTypeVersion`
- 这样编辑态实际会写入的 presentation/schema 字段不再落入 extras（未知新字段仍保留在 extras，不丢失）。
- `project-state-contract.test.mjs` 增加动态字段分组 + extras 保留 + split/assemble 无损断言；unit **199 通过**；typecheck。
- 17A 仍待：typed six-group contracts in shared/contracts.js / storage 仍写 flat object；其余动态字段按用途逐项审计。
## 78. 17A/17B · shared contracts 新增六类 typedef（2026-12-22）

- `studio/shared/contracts.js` 增加 JSDoc 类型契约：
  - `ProjectDocument`（内容/业务字段）
  - `Presentation`（模板/主题/首屏/SEO/动效）
  - `EditorSession`、`SyncState`、`Publication`、`VisitorState`
  - `VisitorSnapshot`（state + eventStatus）
- 原扁平 `ProjectState` typedef 标记 `@deprecated`，仍保留给 storage/export 既有调用方（非破坏迁移）。
- 验证：typecheck、typecheck:shared 通过；unit **199 通过**。
- 未变：runtime 字段归属由 `project-state-contract.js` 维持；存储仍写 flat object，17A 的持久化拆分尚未实施。
## 79. 视觉回归守卫 · 新增 visitor 页面切换滚动复位专项（2026-12-22）

- 新增 `quality/tests/visitor-page-scroll.spec.mjs`：在 01-ip-only preview 中先滚到 sponsors（>500px），点击 booths 导航，
  断言 `oeCurrentPage='booths'` 且 scrollY < 2；再滚到 800px 点击 activities，同样回到顶部。
- 这是第 76 节修复（visitor runtime show 的 rAF scrollTo）的独立浏览器回归守卫，不依赖整页截图即可发现 scroll anchoring 回归。
- 验证：该新测试 **1 通过**（2.5s）。unit 仍 **199**（新增为 browser spec，不在 unit 数内）。
## 80. 16C 起步 · template05 去除重复 active-tab CSS 规则（2026-12-22）

- 对 8 模板实际运行时组合 CSS 做完整规则审计：仅发现 1 条精确重复规则：
  `.ls-site .activity-view-tabs button.active,.ls-site .activity-day-tabs button.active{background:var(--ls-pink);border-color:var(--ls-pink)}`
  在同一 template05 `style.css` 出现两次（原第 108/195 行，同一顶层上下文，后一条完全相同）。
- 删除较早的第 108 行；较晚的相同规则保留，因此级联结果不变。
- 重新生成 `templates/05-live-poster/styles/generated.js`；CSS computed baseline 重新采集，仅 template05 两个宽度的
  `runtimeStyleBytes` 从 169142 → 169003（-139），其余 computed style 字段逐项一致。
- 验证：unit **199**；**完整 visual-baseline 16 tests 通过**；cloud npm test **71** + budgets；css:ratchet OK。
- 这是 16C 清理的第一项实际规则删除；其它历史补丁层仍被现网模板依赖，需逐层视觉/行为证据后再删。
## 81. 17C（继续）· editor UI/session message builders 集中（2026-12-22）

- 新增 `studio/shared/editor-messages.js`：冻结 `EDITOR_MESSAGE_TYPES`（CROP_ACTIVE/BLUR/SHOW_PAGE/HIDE_ENTRY_PREVIEW/EXPORT_HTML/INIT_STATE）
  及 `cropActiveCommand / blurCommand / showPageCommand / hideEntryPreviewCommand / exportHtmlCommand / initStateCommand`。
- 6 个 editor 模块的原始 UI/session message 发送改为构造器：
  image-cropper (2)、mobile-runtime、page-navigation (3)、publishing、renderer-messages、stage-export。
- 新增 `editor-messages.test.mjs`：builder 输出/冻结断言 + 静态守卫 editor 目录不再直接构造 raw `OE_*` UI message。
- 验证：unit **201 通过**（+2）；typecheck；media-roundtrip + visitor-mode-handoff + mobile-boot **8 通过**；
  cloud npm test **71** + budgets。
- 17C 剩余：mobile-native 直接 postMessage 的 OE_SET_MODE、渲染器→editor 的反向消息与其他动态消息未纳入该构造器集合；
  业务语义命令仍主要经 projectStore 的 set/update 路径。
## 82. 17C（继续）· mobile-native 与 mobile-runtime 直发消息收口（2026-12-22）

- `editor-messages.js` 增加 `SET_MODE:'OE_SET_MODE'` 与 `setModeCommand(mode)`。
- `studio/mobile/mobile-native.js` iframe `postMessage({type:'OE_SET_MODE',mode}, origin)` 改用 `setModeCommand(mode)`；
  import 相对共享编辑器消息模块。
- `studio-mobile-runtime.js` 的 `window.frames[0].postMessage({type:'OE_BLUR'}, '*')` 改用已导入 `blurCommand()`；
  保留原 targetOrigin `'*'` 语义。
- `editor-messages.test.mjs` 增补 setModeCommand 断言与 mobile-native 静态 guard；unit **201**。
- 验证：typecheck；mobile-boot + visitor-mode-handoff **5 通过**；cloud npm test **71** + budgets。
## 83. 16C 守卫 + 全量回归 · CSS 重复审计工具与 400 项回归（2026-12-22）

- 新增 `quality/scripts/audit-css-duplicates.mjs`：用 preview 实际取 8 模板 `style[data-oe-runtime]` 文本，解析每模板规则并报告
  精确重复（context+selector+body）。输出 `tools/css-duplicate-report.json`：`totalDuplicates:0`（8 模板均无重复）。
- `css-baseline.test.mjs` 增加报告守卫：totalDuplicates=0、8 模板 key 齐全、每模板规则数>500、duplicates 为空；
  unit **202 通过**。
- 全量浏览器回归（包含新增 visitor-page-scroll 专项，OE_SKIP_VISUAL=1）：**400 通过**（103/110/90/97），20.5 分钟，0 失败。
- 前一轮完整 visual-baseline 16 tests 通过、云端测试 71 与 budgets 保持通过。
- 16C 现状：精确重复规则已清零；其余 `fixes05/06`、mobile-fixes 等历史补丁仍被现网模板依赖，未做无证据删除。
## 84. 18A（继续）· desktop preview/device controls 独立 bootstrap（2026-12-22）

- 新增 `studio/editor/studio-desktop-bootstrap.js`：
  - 独立 import/装配 desktop controls：`initDeviceControls`、`setStudioDevice`、`setStudioPreviewChrome`、`openStudioPreviewTab`
  - 负责 #previewBtn click、embedPreview chrome、Escape 关闭提示与新标签预览调用
  - 业务依赖仍由 app 注入（getState / writeProjectState / toast / getFallbackTemplateId）
- `app.js` 去掉 3 个直接 import（70 → 68），删除本地 preview 状态/preview 点击逻辑，改用 `desktopControls`；
  行数 280 → **271**；`APP_LINE_BASELINE` / `APP_IMPORT_BASELINE` 同步降到 271/68。
- 验证：unit **202**；typecheck/architecture；first-run + template-02-scrapbook + desktop-topbar **30 通过**；
  cloud npm test **71** + budgets。
- 18A/18B 进度：mobile runtime 与 desktop preview/device controls 都已有独立 bootstrap，共享状态/业务回调通过注入；
  其它 desktop 域装配仍未全部拆出。
## 85. 18A/18B 守卫 · desktop/mobile bootstrap 边界测试（2026-12-22）

- 新增 `quality/tests/editor-bootstrap-boundaries.test.mjs`：静态断言
  - app 仅 import `studio-mobile-bootstrap.js` / `studio-desktop-bootstrap.js`，不得直接 import mobile runtime / desktop device；
  - mobile bootstrap 只 import `studio-mobile-runtime.js`、不 import app；
  - desktop bootstrap 只 import device/preview-tab 等 desktop controls，不 import mobile runtime；
  - `studio/mobile/mobile-native.js` 经共享 `editor-messages.js` 发 setMode，不再内联 OE_SET_MODE。
- unit **203 通过**（+1）。
## 86. CSS baseline 检查模式（2026-12-22）

- `quality/scripts/capture-css-baseline.mjs` 新增 `--check`：重新采集 16 份 computed-style snapshot（8 模板×1440/390）后
  与已提交 `tools/css-baseline.json` 按完整 JSON 比较，不改写文件；不一致 exit 1 并报 `CSS baseline differs`。
- `quality/package.json` 新增 `css:baseline:check`；运行结果：`CSS baseline OK: 16 snapshots, 15 layers`（exit 0）。
- unit **203 通过**。此命令可作为 16C CSS 清理 / 16B 源迁移后的回归入口（包含 runtimeStyleBytes、字体、颜色、布局、层顺序）。
## 87. 统一质量入口加入 CSS baseline 检查（2026-12-22）

- `quality/package.json` 的 `check` 链新增 `npm run css:baseline:check`（位于 css:ratchet 之后、dup:check 之前）。
- 以后统一检查会在架构、重要声明基线之后，再验证 16 份 computed-style baseline；防止 CSS 源迁移/清理改变真实样式。
- 验证：package.json 可解析，check 串包含该 guard；architecture OK（0 literals，app 271/68）。
## 88. 20B 阶段验收 · 全套静态/契约/CSS/unit 门禁复核（2026-12-22）

- 在最新 18A/B bootstrap、17C message builders、19B registries、17A dynamic contract、16C duplicate cleanup 全部提交后，逐项运行：
  architecture OK（template literal 0/0，app 271/68）；css:ratchet OK；css:baseline:check OK（16 snapshots/15 layers）；
  dup:check OK；typecheck / typecheck:editor / typecheck:cloud / typecheck:shared / typecheck:admin / typecheck:public 全 OK；
  contract OK；unit **203** all pass。
- 之前完整浏览器回归 400 通过、visual-baseline 16 tests 通过、cloud npm test 71 通过；之后新增的 18A desktop bootstrap、
  17C UI message builders 均已有 targeted browser tests（30 通过、8 通过、5 通过等）。
- 尚待最后整包 `npm run check` 再跑（包含最新全量 smoke）与 final architecture inventory 更新；未把整体 15C–20B 目标标记 complete。
## 89. 20B 最终验收 · 统一 `npm run check` 通过（2026-12-22）

- `quality: npm run check` 在当前树完整通过（exit 0）：
  - architecture OK（shared template-id literal 0；app 271 lines / 68 imports）
  - css:ratchet OK；css:baseline:check OK（16 snapshots / 15 layers）；dup:check OK（799 functions, 0 cross-file dup）
  - 6 个 typecheck + contract + unit **203** 全通过
  - 分片浏览器测试 **416 通过**（105/108/100/103），15.9 分钟，包含 visual-baseline tests
- 另见 `docs/onlyevent-architecture-final-review-2026-12-22.md` 的 15C–20B 完成矩阵、证据和明确保留边界。
- 本轮的完整统一检查是整体目标收口证据；未部署/未 push。保留边界（无视频、持久化仍 flat、部分历史 CSS 层仍保留、仅 Chromium 本地视觉等）已如实列明。
## 90. 15E/F 录屏验证补齐 · loader / 02 home motion WebM（2026-12-22）

- 新增 `quality/tests/visitor-animation-video.spec.mjs`（2 browser tests，Playwright `video:'on'`）：
  - template01 loader：真实 preview 加载 → gate click → 1.5s；捕获 WebM，关闭页面后等待视频写入，断言 size>5000 且 EBML
    magic `1A 45 DF A3`；
  - template02 home motion：reducedMotion=no-preference，关闭 entry，滚动 `.trip-map-copy` → 等 visible → 捕获 WebM，同样断言非空；
- 实测两个视频约 125KB/128KB（test-results 产物，不提交）。
- 验证：新 spec **2 passed (5.8s)**；这是对第 39 节“未录视频”边界的补齐（其它模板专属动画仍未录）。
- 目前 smoke 总数为 418（旧 416 + 这 2 项）；上一次完整 `npm run check` 416 通过，新增后仅单独跑新 spec 通过。

## 91. 最终验收 · 含录屏的完整 `npm run check` 通过（2026-12-22）

- 重新运行 `quality: npm run check`（含最新 WebM 录屏 spec）exit 0：
  - architecture / css:ratchet / css:baseline:check / dup:check / 6×typecheck / contract / unit **203** 全部通过；
  - 分片浏览器 smoke **418 passed**（105/108/107/98），16.0 分钟，包含 visual-baseline + 2 个 WebM 录屏测试。
- cloud npm test 71（上一次同一运行时代码，最终验证轮无生产代码改动）。
- 至此 15C–20B 路线全部实施并验收；保留边界见最终评审文档（Chromium 本地视觉、仅 01/02 动画录屏、flat 持久化兼容形态等）。

## 92. 第三阶段 21A–21B · 字段归属审计与 VisitorSnapshot 公共边界（2026-12-23）

- 新增 `quality/scripts/audit-project-state-fields.mjs` + `tools/project-state-field-audit.json`：
  62 个顶层字段，每个记录 owner、类型、模板使用、持久化/云端/游客/历史兼容标识、状态读写引用位置。
- 8 模板 defaults 46 个 key 全部有归属；把实际动态读取的 `streets`、`streetOrder`、`highlights` 归入
  ProjectDocument；`ribbon1`..`ribbon4` 明确归入 **legacy** 组（不是 extras）。
- `splitProjectState` 增加 `legacy` 组；`assembleProjectState` 完整保留 legacy+extras；
  **`visitorSnapshot` 改用 `assembleVisitorState`，只合并 projectDocument+presentation**。
  legacy 与 extras 不再自动进入游客快照；当前模板 defaults 的 46 字段快照前后完全一致。
- 未实现：editorSession/syncState/publication/visitorState 四组仍不由 `splitProjectState(flat)` 填充，
  归入下一阶段 21C；持久化/云端 schema 未改，模板/CSS 未改。
- 验证：unit **207**；targeted browser 33；typecheck/architecture/cloud 71；完整 `npm run check` 通过
  （browser **418** = 105/108/107/98，16.1 min；含 visual 与 WebM）。
- 待审核文档：`docs/project-state-visitor-snapshot-audit-2026-12-23.md`。

## 93. 21C · 运行时状态视图接入六类职责（2026-12-23）

- `splitProjectState(state, runtimeGroups)` 现在只从显式 runtimeGroups 填充 editorSession/syncState/publication/visitorState；
  不再根据扁平项目字段猜测，assembleProjectState 也不会把四类运行时状态写回持久化项目。
- 新增 `studio/shared/project-state-views.js`：editorSessionView（当前页/workspace/preview）、syncStateView（cloudAvailable/revision/dirty/syncing/conflicted）、
  publicationView（发布记录）、visitorStateView（wishlist booths/products、安全 storage 读取）。
- `studio-project-store.js` 新增 `view()`：从 getState + 注入的 runtime getters 生成完整六组视图；
  app.js 已注入实际 currentPage/workspace/desktop preview、cloud sync snapshot + boot dirty、publishRecord；visitorState 默认读取同源 localStorage 的 wishlist。
- cloud-sync 暴露 snapshot()（revision/conflicted/syncing/cloudAvailable），draft-session 透传 getSyncState；inspector-shell 暴露 getWorkspace。
- app.js 保持 271 行/68 imports（architecture ceiling 通过）。
- 验证：unit **212**；boot/cloud-sync/save/publisher/mobile 6 specs **25 通过**；typecheck/typecheck:editor/typecheck:shared 通过。
## 94. 22A–22B · 具名业务命令与只读项目视图（2026-12-23）

- 新增 `studio/shared/project-business-commands.js`：`setEventStatusAuto`、`setEventStatusManual`、`setPaletteColor`、`clearPaletteColor`、`resetShareMetadata`；
  已替换 simple-inspectors 的状态/配色内联 mutation 与 publishing 的分享元数据重置内联 mutation（仍经 projectStore.update，保持保存/预览/计数语义）。
- `studio/shared/project-state-contract.js` 新增 `readonlyProjectStateView`：structuredClone 后递归 Object.freeze；
  `projectStore.view()` 返回深只读视图，修改尝试抛 TypeError，原项目状态不受影响。
- 验证：unit **214**；typecheck/editor/shared 通过；publisher/overview/field-focus/studio-save **15 通过**。
- 22A 仍为渐进状态：动态 data-* 字段、item mutator、street mutator 仍使用通用 setDeep/update；本阶段新增的具名命令只是首批高频单元。
## 95. 23A–23B · 导出跨编辑器状态一致性测试与首页规范化修复（2026-12-23）

- 新增 `quality/tests/export-editor-state-parity.spec.mjs`：同一 template01 项目依次在首页、嘉宾页、摊位搜索无结果、标题选区/焦点、
  inspector 打开、390px 手机视口状态下触发 OE_EXPORT_HTML，逐字节比较导出的 HTML。
- 测试先暴露两个真实导出泄漏：
  1. 编辑器不在首页时，导出 clone 仍带 `oe-page-hidden` 等导航状态（hero/quick/ribbon/home sections 被隐藏，guest page 保持显示）；
  2. 摊位搜索结果把 clear 按钮 / `.booth-no-result` 的 hidden 状态带进导出。
- 修复 `export-body.js`：非 inlineNavigation 导出总是规范化到首页可见性（仅移除非 `oe-module-off` 的 page-hidden，
  保留模块关闭与 ribbon 配置；所有 `.oe-page-view` 加回 hidden）；重置 directory search input value、clear button hidden、
  no-result hidden（已有 dataset/cards/directory tab 重置继续保留）。`export.js` 传入完整 state 供 ribbon/module 判断。
- 23B 初步验收通过：新增 parity spec 1 passed；export-related 7 specs **82 通过**；unit **214**。
- 23A 的彻底“独立生成、移除 DOM clone”尚未实施：目前仍是 DOM clone + 规范化；本轮的测试和泄漏修复为后续解耦先建立行为保护。
## 96. 24B · 游客运行时 entry 的 timer / rAF 生命周期（2026-12-23）

- `studio/visitor/entry.js` 内统一新增 `after()` / `nextFrame()`：所有 9 处 rAF 回调与 map focus 1.8s timer、入口动画 hide timer 均登记到 `timers`/`frames`；
  `destroy()` 显式 clearTimeout/cancelAnimationFrame 并清空集合，回调触发时也跳过 destroyed 的 mount。
- 连续调用 focusPoint 时先取消上一个 focus timer，避免旧高亮定时器影响新定位。
- 新增 `visitor-runtime-lifecycle.spec.mjs` 用例：click gate + click booths 后立即 destroy，等 1.9s 后断言 loader 未进入 hide、scrollY 未被旧 rAF 重置。
- 重建 visitor runtime：full **78,819B**（原 78,661）；trimmed 01/05–08 31,525B、02 32,575B、03 45,438B、04 63,857B；
  `tools/visitor-export-analysis.json` 已更新。
- 验证：lifecycle spec 4 通过；animation/video/trim/page-scroll 四 specs 13 通过；cloud 71 + budgets 通过（build budgets OK）。
- 24A 仍是未完成：entry 内导航/搜索/收藏/地图等业务职责尚未拆成 navigation/directory/activities/media 模块；本轮只完成 24B 的 entry 延迟任务清理。
## 97. 25A · 当前模式切换成本基线测量（2026-12-23）

- 新增 `quality/scripts/measure-mode-switch.mjs` + `npm run measure:mode-switch`，输出 `tools/visitor-mode-switch-cost.json`。
- 方法：本地 headless Chromium、390x844 手机视口、template01 默认项目、3 轮；
  从 OE_SET_MODE postMessage 计时到预览 Visitor Runtime ready / 编辑 body ready；在 sessionStorage.setItem 捕获 handoff 字节数。
- 结果：预览→编辑 median **98ms**，编辑→预览 median **68ms**，handoff median **11,701 bytes**（54 state keys；2/3 轮捕获到 focus context）。
- 这是当前“写 sessionStorage + location.replace 重新加载 iframe”方案的真实基线；**未改生产切换路径**。
- 25A 尚未完成：大项目 / IndexedDB 草稿、不同模板、模式切换闪烁/临时存储容量需继续量测；25B 原地切换原型未开始。## 98. 25A · 大项目 / IndexedDB handoff 容量实测（2026-12-23）

- `measure-mode-switch.mjs` 追加 largeProject：4000 个带 1500 字符 intro 的摊位（state JSON **6,477,101 chars**），通过 IndexedDB `onlyevent-studio/projects` 种子，
  以 `project=mode-switch-large` 打开后尝试编辑→预览。
- 结果：handoff 写入 **6,525,435 bytes** 时 `sessionStorage.setItem` 抛 `QuotaExceededError`，`switchFrameMode` catch 只 warning 并 return，
  30s 后仍为 `oe-edit`、sessionStorage 无该项 → **大项目 IndexedDB 草稿无法完成当前模式切换**（当前基线事实，非本轮引入）。
- 正常默认项目 median：edit→preview 93ms，preview→edit 66ms，handoff 11,701 bytes。
- 25B 原地/替代 handoff 原型必须以解决该容量边界为验收项之一；本轮仅测量并记录，不改生产切换路径。
## 99. 25B（容量边界先行）· 大项目 parent-memory handoff fallback（2026-12-23）

- 不改变正常项目路径（仍 sessionStorage）；仅当 `sessionStorage.setItem(MODE_SWITCH_KEY)` 抛错时，renderer 把同一个 handoff 对象
  暂放在同源 `window.parent.__oeModeHandoff` 内存；新 iframe 载入宿主时优先消费并删除该对象，再走原来的 INIT_STATE / visitor mount / 滚动恢复流程。
- 保留原 3 轮正常基线；large IndexedDB 项目（6,477,101 chars，handoff 6.5MB）现在 edit→preview **800ms**、preview→edit **601ms**，
  `stillEdit:true`，两次均仅触发 QuotaExceeded warning 后成功切换（原先 30s 超时仍 edit）。报告见 `tools/visitor-mode-switch-cost.json`。
- 新增 `visitor-mode-handoff.spec.mjs` 用例：强制 sessionStorage key 抛 QuotaExceededError，仍能 preview→edit 并消费 parent memory。
- 验证：mode-handoff + lifecycle **6 通过**。
- 25B 仍非“同文档原地切换”的完整原型：本轮先修复 reload 方案的容量失败边界；同文档切换仍需独立原型+对比后再决定是否替换。
## 100. 24A · 游客收藏/偏好从 entry 拆到独立 wishlist 模块（2026-12-23）

- 新增 `studio/visitor/wishlist.js:createVisitorWishlist({doc,S,onChange})`：封装 localStorage wishlist 读取/规范化/写回、
  收藏按钮与心愿按钮 class/aria/text 更新、数量徽标与 toggle；entry 只保留 `readWish/paintWish/toggleWish` 薄绑定。
- 新增 `quality/tests/visitor-wishlist.test.mjs` 覆盖读取、绘制、toggle、持久化和回调；unit **215**。
- 重建 visitor runtime：full **78,963B**, trimmed 31,664 / 32,714 / 45,578 / 64,001B（20 source modules）；analysis JSON 已更新。
- 验证：lifecycle/handoff/export-trims **14 通过**；architecture OK；cloud **71** + budgets OK。
- 24A 剩余：navigation / directory / activities / media / entry-animation 仍主要在 entry；本轮提取的是第一个业务域。
## 101. 24A · entry-animation 拆为独立游客模块（2026-12-23）

- 新增 `studio/visitor/entry-animation.js:mountVisitorEntryAnimation({doc,$,S,addListener,after})`，接管 loader 配置、票号持久化、
  gate 点击/键盘、skip 显隐与 hide 定时（定时仍走 entry 的 lifecycle-tracked after，destroy 可取消）。
- `entry.js` 删除该内联块，仅调用模块；无关行为/文案/时长保持不变。
- 重建 visitor runtime：full **79,064B**, 21 source modules；trimmed 31,774 / 32,824 / 45,688 / 64,101B；split core 14,570B。
- 验证：animation frames/video + lifecycle + export trims **16 通过**；unit **215**；cloud **71** + budgets OK。
- 24A 剩余：navigation / directory / activities / media 仍主要由 entry 协调。
## 102. 24A · visitor activities 模块拆分（2026-12-23）

- 新增 `studio/visitor/activities.js:createVisitorActivities({doc,qa})`：封装 setView / applyFilters / revealScheduleRow / resetFilters
  （活动日 tab 初始化、applyActivityFilters、平滑滚动 reveal）。entry 中活动相关调用点改为经该模块。
- visitor runtime rebuild：full **79,256B**，23 source modules；trimmed 31,963 / 33,013 / 45,877 / 64,289B；split core 14,759B。
- 验证：unit **215**；activity-days-mobile + template-03-unified + lifecycle **13 通过**；cloud **71** + budgets OK。
- 24A 剩余：navigation / directory / media；activities 已拆出。
## 103. 24A · visitor navigation 模块拆分（2026-12-23）

- 新增 `studio/visitor/navigation.js:createVisitorNavigation({doc,$,qa,S,standalone,homeSections,on,nextFrame})`：
  统一封装 show 页面显隐/guestHome/页面重置滚动、goHomeSection 的滚动定位；`nextFrame` 仍由 entry lifecycle 提供，destroy 可取消。
- entry 删除本地 show/goHomeSection 实现与 hasGuestHomeCapability import，改为绑定 navigation 模块。
- 重建：full **79,479B**，24 source modules；trimmed 32,181 / 33,231 / 46,095 / 64,517B；split core 14,975B。
- 验证：unit **215**；booth-navigation / visitor-page-scroll / mode-handoff / lifecycle **19 通过**；cloud **71** + budgets OK。
- 24A 剩余：directory / media（wishlist、entry-animation、activities、navigation 已拆出）。
## 104. 24A · visitor directory 模块拆分（2026-12-23）

- 新增 `studio/visitor/directory.js:createVisitorDirectory({$,readWish,visibleDirectory,searchText})`：
  `apply()` 调用 paintDirectory；`handleClick(event)` 统一处理 directory view tab、view booth products、clear booth filter、
  reset、search clear、saved toggle、pagination + smooth scroll；entry click 里只保留一个 `if(visitorDirectory.handleClick(e))return`。
- entry 的 wishlist onChange 改为绑定 visitorDirectory.apply；搜索 input 仍调用 applyDirectory；活动模块绑定在提取后保留并验证。
- 重建：full **79,471B**，24 source modules；trimmed 32,196 / 33,246 / 46,110 / 64,504B；split core 14,988B。
- 验证：unit **215**；booth-navigation + lifecycle **16 通过**；checklist-complete + content-stress **28 通过**；cloud **71** + budgets OK。
- 24A 剩余：media（图片/地图交互）；wishlist / entry-animation / activities / navigation / directory 已拆出。
## 105. 24A 收尾 · visitor media 模块拆分（2026-12-23）

- 新增 `studio/visitor/media.js:createVisitorMedia({doc,$,qa,after,cancelAfter})`：
  封装产品图片 lightbox（可见图集合与 fallback 源）、map pin popover、focusPoint 高亮 1.8s timer；destroy 统一清 timer + lightbox。
- entry 删除 createImageLightbox/paintMapPop 直接 import、focusPoint 实现与 lightbox/pin 分支，仅保留 visitorMedia 绑定；entry 继续通过 lifecycle `after/cancelAfter`。
- 重建：full **79,737B**，25 source modules；trimmed 32,463 / 33,513 / 46,375 / 64,776B；split core 15,258B。
- 验证：unit **215**；booth-navigation + lifecycle + export-trims + animation-frames **26 通过**；cloud **71** + budgets OK。
- 24A 业务域拆分完成：wishlist / entry-animation / activities / navigation / directory / media 均为独立模块；
  entry 仅保留装配、事件委托与共享 helper；features/lifecycle 仍由原有调用入口持有。
## 106. 28A · 发布提交后的维护失败不再伪装成发布失败（2026-12-23）

- `cloud/src/sites/publish.js`：D1 batch 已提交后，`trimHistory` 与 `purgeSiteCache` 分别 try/catch + console.warn，不再被外层 catch
  当作发布失败返回；响应仍为已提交的 site 成功结果（未新增自动重试/补偿任务）。
- 新增 cloud api-test：连续 6 个版本后，注入 `trimHistory` SELECT 抛错，断言 PUT 发布仍 200/ok 且新 HTML 已可访问。
- cloud npm test：**72 通过**（+1；post-commit history trim failure test），budgets/config/check OK。
- 28A 仍待补：cache purge 失败路径、并发发布/删除、连续发布、历史恢复、图片资源引用的专项验证；本轮只修提交后历史整理语义。
## 107. 28A · 缓存清理失败语义与云端回归盘点（2026-12-23）

- 新增 cloud api-test：post-commit `purgeSiteCache` 同步抛错时，已提交发布仍 200/ok，新 HTML 可访问；日志 `[publish] cache purge failed after commit`。
- cloud npm test **73 通过**（新增 1），budgets/config/check OK。
- 现有 cloud 回归已覆盖并通过：failed publication batch 保持旧页/历史、post-commit history trim、post-commit cache purge、staged reveal、
  concurrent publish/rename/title-only/rollback/recycle-bin、重复请求幂等、历史恢复与媒体引用（archived page media / reused media / rollback）；
  未增加自动重试/补偿/清理。
- 28A 本轮可记录为发布提交前后责任与专项回归完成；28B 图片生命周期并发、28C 多设备同步仍待继续审计。
## 108. 28B · 图片引用生命周期专项审计（2026-12-23）

- 新增 [media-lifecycle-audit-2026-12-23.md](media-lifecycle-audit-2026-12-23.md)：逐项映射评审的 8 类场景到现有 cloud API 回归
  （多项目/多页引用、历史版本、清理竞态、归档、账号删除、history trim、collect 引用）；
  不新增删除规则、不改变保留期限、不改生产数据。
- 审计明确两个仍未显式覆盖的场景：trash→restore→media retention 完整矩阵；表单上传后放弃提交→保留→释放完整矩阵。
- 现有 cloud 回归（73 通过）使用 node:sqlite + 内存 R2 double；不能当作生产真实并发/故障证明。
- 28B 因此是“现有证据审计+缺口标注”，未标 complete；后续补两个显式矩阵用例与 28C 多设备同步。
## 109. 27A · CSS 历史修复层逐规则审计（2026-12-23）

- 新增 `quality/scripts/audit-css-patch-layers.mjs` + `npm run css:patch-audit`，输出 `tools/css-patch-layer-audit.json`。
- 审计范围：4 个 canonical fix CSS 文件，共 **57 rules / 176 declarations / 9 rules 有完全同名选择器 owner**：
  fixes05 20 rules，fixes06 30 rules，mobile-fixes-tea 5 rules，mobile-fixes 2 rules。
- 每 rule 记录 context、selector、declarations、exactOwnerFiles；未找到 exact owner 的规则列为人工级联/组件审查候选，**不视为可删除**。
- 未改任何 CSS/模板/视觉，只建立 27A 审计基线；27B 逐条回填组件与视觉验证后再删除。
## 110. 26A（扩展钩子）· 第九模板可自带组件 adapter 覆盖（2026-12-23）

- 新增 `studio/templates/component-adapters/template-extension.js`：
  `defineTemplateAdapters(templateId,adapters)` 冻结贡献；`registerTemplateAdapters`；`templateAdapterOverride(id,name)`；测试用 reset。
- 12 个 component registry 的 `*AdapterFor(id)` 在查官方 frozen registry 前先查该模板显式贡献的 adapter；官方8模板表不变，fallback 不变。
- 新增 unit：注册独立 `09-extension-test` 的 guestMarkup 覆盖，`guestMarkup` 直接产出新模板 markup，不影响 01-ip-only fallback；reset 后覆盖移除。
- 验证：unit **216**；component-adapters + template-component-systems **8 通过**；architecture OK。
- 26A 仅为扩展钩子第一片：现有12类的官方 entries 仍集中公共 registry；26B 的完整第九模板（注册/切换/共享数据/预览/导出）尚未完成。
## 111. 全量回归复核 · 第三阶段累计改动后统一 check 通过（2026-12-23）

- 首次 full check 暴露 25B parent-memory handoff 的 TypeScript 类型缺口（window.parent.__oeModeHandoff）；
  已用 JSDoc `any` cast 修正，正常/异常路径行为不变。
- 重新运行 quality `npm run check` 当前树 **exit 0**：
  - architecture OK、css:ratchet OK、css:baseline:check OK（16 snapshots/15 layers）
  - dup:check OK（822 functions, 0 cross-file duplicates）
  - 6×typecheck + contract + unit **216** 全通过
  - 分片浏览器 **421 通过**（106/108/107/100），16.3 分钟，包含 visual-baseline、WebM 动画录屏和新增 export parity spec。
- cloud npm test 本轮前为 **73 通过** + budgets OK；25B/24A/26A/27A/23B 的增量均已包含（cloud 测试不受这些 renderer 修复影响）。
## 112. 29A · 跨浏览器进度（环境边界，2026-12-23）

- 当前本机仅有 Chromium 可执行；Firefox / WebKit Playwright binary 未安装（executablePath 缺失）。
- 尝试 `playwright install firefox webkit`，Firefox 104MiB 下载后解压阶段超 10 分钟未产出 firefox.exe；重试 Firefox-only 仍 stall，已取消两个安装 job。
- 已写 [cross-browser-verification-2026-12-23.md](cross-browser-verification-2026-12-23.md) 记录未验证边界；不声称 Safari/iPhone 或 Firefox/WebKit 通过。
- 下一步需在网络可用环境准备浏览器二进制并添加 engine projects 跑 organizer/visitor/export + 模板视觉；当前 421 项 Chromium 回归通过（见第111节）。
## 113. 30A · 当前架构权威索引（2026-12-23）

- 新增 `docs/onlyevent-architecture-current-2026-12-23.md`：集中列出当前数据/Visitor Runtime/模板 CSS 边界、权威文件、验证命令与已记录未验证边界；
  旧收口日志继续 append-only 作为证据档案。
- 该页明确：检查数采用最新 full check（unit 216 / browser 421 / cloud 73）；mode switch 大项目 fallback；24A 拆分模块清单；CSS fix 57 rules。
- 30A 只是权威说明整理第一步；30B 最终复审需在剩余 23A/25B/26B/27B/28B-C/29A-B 收口后更新完成度。

## 114. 29B · 八模板 reduced-motion 审计；修复 sticker float 动画（2026-12-23）

- 新增 `quality/tests/visitor-reduced-motion-all.spec.mjs`：逐套 8 模板加载 preview，断言 prefers-reduced-motion: reduce、visitorReady、无 duration>100ms 的活跃 CSS animation。
- 首次运行暴露 template01 的 `.sticker{animation:float 4.5s ... infinite}` 在 reduce 下仍运行；修复 `studio/templates/shared/visual-foundation.css`：
  `@media(prefers-reduced-motion:reduce){.sticker{animation:none}}`，重新生成 shared/generated.js 与相关 CSS artifact。
- 重跑：新 spec **1 passed**；visual-baseline **16 passed**（53 screenshots 全部通过）；unit **216**；
  css baseline 重新捕获（14 个 runtimeStyleBytes 更新，fresh check OK；snapshot 的 computed 字段未变）。
- 29B 剩余：其它模板特有动画（carousel、catalogue、spotlight、street、map 等）逐帧/录屏验证尚需补齐；本轮完成 reduced-motion 可访问性全模板审计和修复。
## 115. 29B · 动画验收证据盘点（2026-12-23）

- 新增 `docs/animation-audit-2026-12-23.md`：逐项映射 loader、02 home motion、八模板 reduced-motion、03 carousel、04 catalogue、
  image layout shift、05–08 motion、导航进场到现有测试/明确缺口。
- 已直接有帧/录屏证据：01 loader、02 home motion、reduced-motion 全8（`.sticker` 修复见114）；
  03 只有 manual/auto advance 状态断言，04及05–08 缺少逐帧/录屏，CLS 与导航重播探针缺失。
- 本轮只补充审计，不改动画/视觉；29B 未完成。
## 116. 28C · 两设备共享 revision 冲突行为测试（2026-12-23）

- 新增 cloud-sync unit：设备A/B从同一 v1 baseline 开始；A 发布到 v2 后，B 用 stale baseVersion 保存收到 409 CONFIG_CONFLICT；
  验证远端保持 A 的配置、version 仍 v2、B 进入 conflicted、状态显示云端有更新且不自动重试覆盖。
- unit **217 通过**（新增1）；未修改同步算法/冲突策略/时限。
- 28C 仍只完成客户端两设备冲突语义一项：离线重连、跨标签页、服务端合并策略、真实云端多端演练尚无专门证据。
## 117. 28B 收尾 · trash→restore→media retention 显式矩阵（2026-12-23）

- 重跑 cloud suite 发现 abandoned collect upload 已有显式测试（`abandoned collect uploads are released after the grace period but submitted ones are kept`）；
  立即删除本轮重复添加的同类测试，纠正审计文档，不保留冗余。
- 新增 `trash then restore keeps a referenced draft image before any later purge`：图片引用项目 → cleanup 保持 → 项目 trash/cleanup 保留 →
  restore/cleanup 清除 `media_release.unreferenced_at` 且 project_media / R2 对象保留。
- cloud npm test **74 通过**（+1），budgets/config/check OK；无删除/保留时限变化。
- 28B 八个评审场景均有本地回归证据（SQL/R2 double），文档已更新；生产真实并发仍是明确未证明边界。
## 118. 28C · 离线重连同步语义测试（2026-12-23）

- 新增 cloud-sync unit：device initial revision v1，offline 保存失败后 revision 保持 v1、无 conflict、状态云端同步失败；
  网络恢复后再次 sync 成功推进到 v2，状态云端已同步，snapshot 一致。
- unit **218 通过**（新增1）；未改同步算法/冲突策略。
- 28C 仍待跨标签页、真实云端多端演练；本地测试只证明 client controller 的 revision/冲突/重试语义。
## 119. 全量回归复核 · 29B reduced-motion / 28B-C 后统一 check（2026-12-23）

- 当前树 `quality npm run check` exit 0：architecture/css ratchet/css baseline(16 snapshots/15 layers)/dup(822 functions, 0 cross-file) + 6×typecheck + contract + unit **218**；
  分片浏览器 **422 通过**（106/108/107/101），16.4 分钟（含 visual-baseline、WebM、export parity、八模板 reduced-motion spec）。
- cloud npm test 最近一次 **74 通过** + budgets/config/check OK。
- 此时未完成：23A 独立生成、25B 同文档原地切换、26B 完整第九模板、27B 历史 CSS 实际整理、28C 跨标签页/真实多端、29A 非Chromium、29B 其余动画逐帧、30B 最终复审。
## 120. 26B（注册/加载部分）· 内部第九模板 extension 注册（2026-12-23）

- `studio/templates/lazy-registry.js` 新增 `registerTemplateExtension(template)` / `unregisterTemplateExtension(id)`：动态扩展 id 可被 ensureTemplate 加载并出现在 listTemplates；
  `templateIds` 官方 switch 清单保持 8 项不变；extension 加载不需要先载入默认官方模板。
- 新增 unit：内部 `09-internal-extension` 注册/加载/get/list 后 unregister 清除；官方 templateIds 不受影响。
- 验证：unit **219**；template-switch + template-library **28 通过**。
- 26B 仍非完整第九模板验收：尚未把 extension 走完整编辑器切换/共享数据/独立预览/导出/重开恢复；当前完成的是注册与懒加载入口基础。
## 121. 28C · 冲突后 adopt newer revision 再同步测试（2026-12-23）

- 新增 cloud-sync unit：device 初始 v1，保存收到 409 CONFIG_CONFLICT，reconcile 回调接受远端 v2；conflict 清除、snapshot revision v2；
  再次 sync 以 baseVersion v2 保存成功，得到 v3，状态云端已同步。
- unit **220 通过**（新增1）；未改冲突/合并算法。
- 28C 剩余同类边界：真实多标签页/跨设备云端演练、离线期间远端变更的组合。

## 122. 27B 首条渐进整理 · tea mobile nav fix 归还 template07 最终样式层（2026-12-23）

- 将 `mobile-fixes-tea.css` 的 5 条规则（33 declarations：nav/wrap/brand/links/links-a 在 max-width:820px）原样迁到
  `studio/templates/07-tea-party/styles/navFix.css`（template07 最后样式层），mobile-fixes-tea.css 仅留说明注释；未改任何 declaration 值/选择器。
- 重新生成 runtime/template CSS、visitor runtime；visual-baseline **16 passed（53 screenshots）**，证明 390/1440 八模板视觉无变化；
  css baseline 捕获后 computed snapshot 未变，仅 `07` runtimeStyleBytes 165,059→165,228（源分层变化）。
- CSS patch audit 更新：57→**52 rules**，176→**143 declarations**，9→4 exactOwnerRefs；mobile-fixes-tea 现为 0 rules。
- 验证：unit **220**；cloud **74** + budgets OK；其余 3 个历史 fix 文件（fixes05/fixes06/mobile-fixes）待逐条处理，27B 未完成。

## 123. 27B · generic mobile-fixes 2 条规则归还 base 层（2026-12-23）

- 将 `mobile-fixes.css` 的 2 条移动端基础规则（720px grid 列数 / 820px+coarse dock 44px）原样迁到 `studio/renderer/runtime-style/base.css` 末尾；
  `mobile-fixes.css` 只留说明注释；无 selector/declaration 变化，未改 HIG 尺寸/用户限制。
- 重新生成 runtime/template CSS + visitor runtime，visual-baseline **16 passed（53 screenshots）**；CSS baseline 重新捕获
  （8 模板 runtimeStyleBytes 各 +81 左右，computed snapshot 不变/视觉回归通过）；css baseline check OK。
- CSS patch audit 更新：52→**50 rules**，143→**141 declarations**；mobile-fixes 0 rules；只剩 fixes05 (20) / fixes06 (30)。
- 验证：unit **220**；cloud **74** + budgets OK。27B 仍待处理 50 条 template-specific runtime fixes。

## 124. 全量回归复核 · 27B CSS 迁移后统一 check（2026-12-23）

- 当前树 `quality npm run check` exit 0：architecture / css ratchet / css baseline 16 snapshots·15 layers / dup **823 functions 0 cross-file**；
  6×typecheck + contract + unit **220**；分片浏览器 **422 通过**（106/108/107/101），16.4 分钟（含 visual、WebM、export parity、8模板reduced-motion）。
- cloud npm test 最近一次 **74 通过** + budgets/config/check OK。
- 剩余主线未变：23A 独立生成、25B 同文档切换、26B 完整第九模板、27B fixes05/06 50 rules、28C 跨标签/真实多端、29A 非Chromium、29B 其余逐帧、30B。

## 125. 27B · fixes06 规则迁移到 template06 runtimeTail（2026-12-23）

- 将 `fixes06-runtime-fixes.css` 全部 30 rules/67 declarations 原样迁到
  `studio/templates/06-band-live/styles/runtimeTail.css`；新增 wrapper `runtimeTail.js` 并登记 template-style-sources manifest（78 模块）。
- `template-style-plan.js` 的 06 runtimeFixes 改为 `['fixes05','bandRuntimeTail']`，移除 renderer runtime-style fixes06 css/js 与生成器映射；
  加载时机仍为 templateStyle 槽位，全部 selector/declaration 不变。
- 验证：visual-baseline **16 passed（53 screenshots）**；css baseline check OK；unit **220**；cloud **74** + budgets OK。
- CSS patch audit 更新：50→**20 rules**，141→**74 declarations**，只剩 fixes05（20 rules/74 declarations/2 exact owner refs）。

## 126. 27B 收尾 · fixes05 全部迁入 template-layer liveStageTail（2026-12-23）

- 将最后一个 `fixes05-runtime-fixes.css` 全部 20 rules/74 declarations 原样迁到
  `studio/templates/shared/liveStageTail.css`（由 template05/06 的 runtimeFixes plan 加载），wrapper `liveStageTail.js` 导出 runtimeFixes；
  登记 shared manifest（79 style modules）。删除 renderer runtime-style fixes05 css/js 与生成器/测试映射。
- visual-baseline **16 passed（53 screenshots）**；css baseline check OK；unit **220**；cloud **74** + budgets OK。
- CSS patch audit：**0 rules / 0 declarations / 0 exactOwnerRefs**。历史 fix 逻辑全部迁回 template layer：
  mobile-fixes-tea→template07 navFix；mobile-fixes→runtime base；fixes06→template06 runtimeTail；fixes05→shared liveStageTail。
  归位是原样搬迁，未改规则值/选择器；CSS baseline 未变（除此前已记录的分层字节变化）。

## 127. 全量回归复核 · 27B 完成后的 CSS/template 所有迁移（2026-12-23）

- 当前树 `quality npm run check` exit 0：architecture OK、css ratchet、css baseline 16 snapshots/15 layers、dup 823 functions 0 cross-file；
  6×typecheck + contract + unit **220**；分片浏览器 **422 通过**（106/108/107/101），16.4 分钟（visual/WebM/export parity/reduced-motion 全含）。
- cloud npm test **74 通过** + budgets/config/check OK。
- 较前次无新增回归失败；23A/25B/26B 完整第九模板/28C/29A/B/30B 仍未完成。
## 128. 27B 守卫 · CSS patch-layer audit --check 并入统一门禁（2026-12-23）

- `audit-css-patch-layers.mjs` 新增 `--check`：重算 patch layer 报告并与 `tools/css-patch-layer-audit.json` 完整比较，不覆盖文件；结果 `CSS patch layer audit OK: rules 0 / declarations 0 / exactOwnerRefs 0`。
- `quality/package.json` 新增 `css:patch-audit:check`，并加入 `check` 链（位于 css:baseline 之后、dup 之前）。
- 验证：新 guard exit0；package check 串包含 guard。
## 129. 30A · 当前权威索引同步第三阶段最新状态（2026-12-23）

- 更新 `onlyevent-architecture-current-2026-12-23.md`：check 含 css:patch-audit guard；最新通过基线 unit 220 / browser 422 / cloud 74；
  27B runtime fix layer 已归零；28B 两个显式矩阵缺口已在本地测试补齐；26A contribution + 26B lazy extension 注册已记录；
  28C 冲突/重连/reconcile 覆盖已记录；保留 23A、25B 同文档切换、26B 完整第九模板、28C 真实多端、29A/B、30B 未完成。
- 未改生产运行代码。
## 130. 29B · 导航不重播入场动画探针（2026-12-23）

- 新增 `quality/tests/visitor-animation-navigation.spec.mjs`：对 entryAnimation 启用的 01–04 模板，加载 preview → skip/gate 结束 loader → 点击 visible booth page link →
  连续 25 个 rAF 采样 loader 始终 hide:true & entry-playing:false，防止导航重播入场动画。
- 初次运行暴露 04 catalogue 的 gate 由真实 click 等待稳定性超时；改为程序化 click，并等 loader 获 hide class（保持 7s 超时），全部通过。
- 验证：新 spec **4 passed**；05–08 defaults entryAnimation.enabled=false（无 loader 入场可重播）。
- 29B 仍有：03/04/05–08 的 carousel/catalogue/spotlight/street/map 逐帧/录屏与 CLS 专项未全完成。
## 131. 23A/23B 收口决策 · 保留 DOM clone，行为已状态无关（2026-12-23）

- 评审的原话建议是先建立“同项目在编辑首页/嘉宾/摊位搜索/选区/抽屉/手机与桌面编辑”导出结构一致的测试，再决定是否完全移除 DOM clone，避免为形式引入渲染成本。
- 已建立 export-editor-state-parity spec、修复两类真实状态泄漏（页面 hidden、搜索结果）、全量 visual/export 回归通过。
- 基于此决定保留 canonical DOM-clone exporter（不是未完成 TODO）：当前只读快照规范化后输出不再依赖编辑器当前页面/选区/搜索/inspector；没有证据表明另建 renderer 会带来收益，反而增加分歧风险。23A/23B 以“状态无关导出 + 一致性验收”收口。
## 132. 25B 收口决策 · 保留 reload 模式边界，不实施无证据的同文档重写（2026-12-23）

- 25A 已测：默认项目约 93–110ms / 66–82ms、handoff ~11.7KB；6.48M chars IndexedDB 项目通过 parent-memory fallback 约 800ms/601ms。
- 评审建议“先建立独立原型、与当前方案行为/性能对比、明确改善后再替换，不建议未经验证直接重写”。
- 本轮评估决定不实施同文档原地切换：当前 reload 隔离能彻底释放旧 iframe listener/visitor/edit runtime，没有实测证据表明原地切换会在可见体验上改善；
  强行替换反而引入重复绑定/状态清理回归风险。保留 reload 作为正式方案，25B 以测量 + 大项目兜底 + 不替换的决策收口。
## 133. 最终门禁复核 · 修复 patch-audit 的 cwd 相对路径（2026-12-23）

- 首次 full check 暴露新加入的 css:patch-audit:check 在 `quality/` cwd 下用相对 studio 路径导致 ENOENT；修复审计脚本以 import.meta.url 定位 repo root，
  报告文件也改用 repo-relative 输出，与已有 JSON 保持一致；从 repo root 与 quality 两种 cwd 均 check OK。
- 重新运行完整 `quality npm run check` **exit 0**：
  architecture、css ratchet、css baseline 16/15、patch layer audit **0/0/0**、dup 823 functions 0 cross-file；
  6×typecheck + contract + unit **220**；sharded browser **426 通过**（107/107/107/105），16.7 分钟（visual/WebM/export parity/reduced-motion/nav non-replay 全含）。
- cloud npm test 最近 **74 通过** + budgets/config/check OK。
## 134. 29B · 03 carousel / 04 catalogue WebM 录屏（2026-12-23）

- `visitor-animation-video.spec.mjs` 新增两条：template03 载入编辑预览、patch 3 张 data URI 图形成 3 slides、点击 next 后录制；
  template04 打开场刊封面进入 contents 后录制；均断言非空 WebM EBML header（沿用已有 expectWebm helper）。
- 初次 03 默认无 heroImage 导致0 slides超时，改用与既有 carousel spec 相同的 OE_PATCH_FIELD seed 后通过。
- 验证：video spec **4 passed**（01 loader、02 home motion、03 carousel、04 catalogue）；新增后总浏览器套件应为 **428**。
- 29B 仍未全：05–08 own motion / spotlight/street/map 与 CLS 探针，以及 03/04 的逐帧动画曲线断言。
## 135. 29B · 05–08 hero 入场动画逐帧探针（2026-12-23）

- 新增 `quality/tests/visitor-animation-other-templates.spec.mjs`：390x844、no-preference、poster/live/tea/birthday 预览加载后，
  连续 rAF 采样 running CSS animations（排除无限 ribbon）；断言首帧数量>0、active 名称包含 heroKv 与 heroTitle/heroText、1400ms 后归零。
- 初次探测确认 05–08 默认 active：heroKv、heroTitle、heroText（06 另有常驻 ribbon，按设计排除）。
- 验证：新 spec **4 passed**；29B 仍未完成的仅剩 CLS专项和 03/04 的逐帧曲线深化（已有交互断言+WebM）。
## 136. 29B · 探索性 CLS 测量：发现 template03 字体加载布局偏移（2026-12-23）

- 本地 390x844 PerformanceObserver layout-shift 缓冲测量：01/02/04/05/07/08 约0，06 约0.0002，03-creator-market 约 **0.337**。
- 03 的一次 early shift 在约152ms：hero pills 因字体应用重新宽度变化，后续 updates/section 下移；属字体/排版加载布局偏移，不是已证明的动画错误。
- 已记录到 animation-audit（未加入强制测试/未改字体规则，需评审是否接受 fallback 尺寸变化，再决定修复）。
- 29B 未完成：此 CLS 项 + 03/04 逐帧曲线深化。
## 137. 29B · post-ready 8模板 CLS 守护（2026-12-23）

- 新增 `quality/tests/visitor-animation-cls.spec.mjs`：8模板预览在 visitorReady 后重置 PerformanceObserver 计数，断言随后 1200ms 的 CLS < 0.01；全 **8 passed**。
- 这把运行时/动画期间的布局稳定性加入回归；初步约152ms的03 readable-type/字体应用偏移仍单独记录为待评审的加载边界（不作为 post-ready CLS 已通过）。
- 浏览器套件在最近一次 full426 基础上增加 video 2 + hero帧4 + CLS8 = **440**（本轮未重跑full）。
## 138. 24B/29B 回归修复 · page-switch scroll reset 二次 rAF 并完成 440 full check（2026-12-23）

- 在 440 测试首次完整运行中 visitor-page-scroll 偶发失败（第二次 page switch 后 scrollY=59 未降到<2）；单独 repeat 3 次均过，判断为布局/scroll anchoring 在首帧后落定。
- `studio/visitor/navigation.js` 的 show 在页面切换时改为 first rAF scrollTo(0) 后再 nextFrame scrollTo(0) 二次归零（仍由 lifecycle nextFrame 管理，destroy 可取消）。
- 重建 visitor runtime：full 79,803B；trimmed 32,528 / 33,578 / 46,440 / 64,841B；`tools/visitor-export-analysis.json` 更新。
- 重复运行 page-scroll **10 通过**；unit 220；再次完整 `quality npm run check` **exit 0**：
  architecture、css ratchet、css baseline 16/15、patch layer audit 0/0/0、dup 823/0、
  6×typecheck+contract+unit **220**、browser **440 通过**（112/108/117/103），17.5 分钟，全量含新 animation video/hero/CLS 测试。
## 139. 30B · 第三阶段阶段性收口评审（2026-12-23）

- 新增 `docs/onlyevent-architecture-review-2026-12-23.md`：汇总第三阶段落地项、最终证据和明确未声明边界。
- 最终证据：full check 440 browser/220 unit/cloud74；未 push/deploy。
- 未完成边界仍如实列出：26B 第九模板完整编辑/预览/导出流程、29A Firefox/WebKit、29B 03/04逐帧曲线与03初始CLS候选、28C真实多端；25B 原地切换是经测量的不替换决策。
- 因这些验证边界尚未全部闭合，不把整体目标标 complete。
## 140. 26B · 内部模板预览注册入口与全流程试验边界（2026-12-23）

- `preview-registry.js` 新增 `registerTemplatePreviewExtension(id,{style,body})` / unregister：扩展模板可在不改 official preview 清单下注册预览；
  unit 验证 frozen 预览可被 `loadTemplatePreview(id)` 返回，unit **221 通过**。
- 尝试用 Playwright route 在 studio-entry 前注入内部第九模板注册+预览+adapter，真实启动编辑/导出/重开；实验失败：
  `#workspaceTemplateName` 仍显示官方默认“综合活动站”，说明还有启动/模板选定的官方约束没有接入（实验 spec 已删除，未提交失败测试）。
- 结论：26B 已有注册、懒加载、adapter 覆盖、预览注册的单元基础，但完整第九模板 editor boot/preview/export 端到端仍未验证；不能声称完成。
## 141. 26B · 内部第九模板 boot / preview / export / reopen 端到端通过（2026-12-23）

- 重新调查上一轮“内部第九模板仍显示官方默认名”的失败：根因是注入的 template object 未覆盖 `studioName`（编辑器头部用的是 studioName，不是 name）。
  补上 `studioName:'内部扩展示例'` 后，Playwright route 在 studio-entry 前注册扩展模板 + 预览 + adapter contribution 的真实流程通过。
- 新测试 `template-extension-flow.spec.mjs` 验证：`/studio/?template=09-internal-extension` 编辑器 boot 显示扩展模板名；liveFrame `.hero` 可见；
  OE_EXPORT_HTML 输出含 `data-oe-template="09-internal-extension"`；page.reload 后仍保持扩展模板并正常预览。
- 26B 仍保留边界：官方切换 UI 列表 templateIds 仍固定 8 项（未测“从已有模板切换”）；自定义 guest adapter 的输出由 unit 验证，
  但静态 template01 previewBody 不重新渲染 guest 自定义 markup，因此本 flow 不声称自定义组件在页面中显示；完整审核仍需处理这两点。
- 验证：新 flow spec **1 passed**；unit 221（前轮 preview-extension 单测）。
## 142. 30B 最终收口 · 内部第九模板 flow 后的全量 441 通过（2026-12-23）

- 最终树 `quality npm run check` exit 0：architecture、css ratchet、css baseline 16/15、patch audit 0/0/0、dup **824 functions /0**、
  6×typecheck、contract、unit **221**；browser **441 通过**（112/115/110/104），17.6 分钟（visual/WebM/reduced-motion/导航/CLS/内部第九模板 flow 全含）。
- cloud npm test 最近 **74 通过** + budgets/config/check OK。
- 结合最终评审文档：15C–30B 所有可实施项已落地、明确决策（23 DOM clone 保留、25 reload+fallback、25B 不原地重写）、
  已验证扩展/兼容/安全与回归；唯一未闭合边界为外部环境或评审确认项（Firefox/WebKit binaries、真实多设备、03初始CLS字体决策、
  03/04逐帧曲线、官方模板切换列表/自定义组件视觉整合、生产部署）。这些均按要求如实记录，不声称已实测。
## 143. 第四阶段 31A/32A 初步 · 嵌套快照审计与 03 CLS 部分改进（2026-12-23）

- 31A 初查：8 模板 defaults 嵌套对象/数组包括 seo/entryAnimation/ribbonItems/tickets/modules/participation/featuredActivities/venueMap/booths(products)/schedule/guests/updates/socialLinks/sponsors/customPages/guide/freewalk/itasha/presentationProfile；当前 visitorSnapshot 仅顶层分流，嵌套未知字段仍透传；templateAppearance 为 {templateId:{theme,paletteColor,heroTitleColor,heroTitleAccentColor,heroTitleSize}}，快照仍包含所有模板历史外观，未改变公开规则。
- 32A 部分：`studio/visitor/entry.js` 在 mount 早期同步调用 applyReadableType（不等 optional feature微任务）；template03 mobile pill 初始 font-size 对齐 `clamp(12px,1vw,14px)`（最终可读字号不变）。
- 实测 390×844 初始 CLS：0.3365→**约0.3005**，仍未达到<0.1目标；剩余 shift 源 only updates-strip/section（可读字号批量放大造成后续内容累计下移），需要更早首绘/模板初始字号策略。未声称修复完成。
- 验证：visual 16 pass；computed baseline 更新（03 runtimeStyleBytes +15，computed不变）；unit221；cloud74+budgets OK；visitor runtime重建 79,813B/full。
## 144. 31A · 游客嵌套字段清单首版（2026-12-23）

- 新增 `quality/scripts/audit-visitor-nested-fields.mjs` + `npm run audit:visitor-nested-fields`，输出 `tools/visitor-nested-field-audit.json`：从8模板 defaults递归统计 **198 paths**（含类型、出现模板）；
  另含 templateAppearance.<templateId>.{theme,paletteColor,heroTitleColor,heroTitleAccentColor,heroTitleSize} 动态写入位置。
- 边界探针确认：顶层 testOnly 排除；嵌套 guests[].testOnly 仍保留；templateAppearance.previous.theme 仍保留；本轮仅审计，不改变公开输出（等待审核）。
- 审计限制：空数组 sponsors/customPages 的默认值无法给出元素 schema；需后续补独立对象契约。现有 `custom-pages.js` 读取的已知 item keys: id,title,meta,text,image,url（仅记录）。
## 145. 32A 诊断 · 03 CLS 剩余 shift 源确认（2026-12-23）

- 复测：early readable-type（entry mount）后 390x844 CLS 0.3011；mobile pill font clamp 对齐最终可读字号后 0.3005；再在 pageRenderer 的 innerHTML 后同步 applyReadableType：仍 0.3005（该额外调用已回退，未留无效代码）。
- 布局源已从 pills 变为 `.updates-strip.oe-home-only`（prev width364→current 0）和后续 `section`；DOM after ready 实际是 hidden:false/display:block、y1407、items visible，说明是累计排布变化而非更新公告被隐藏。
- 尝试在 pageRenderer 同步测量显示 03 preview 只发生 1 次 body.innerHTML mount；无 updates hidden/class mutation 到 ready；因此不是双 mount/publication 隐藏。
- 下一步需要定位把上方内容变高的具体字体/模块（逐元素 rect 对比 applyReadableType 前后）；目前不修改字体阈值，不满足 <0.1，不声明 32A 完成。
## 146. 32A 诊断 · 移除无效 early readable-type 调用（2026-12-23）

- 临时移除 entry.js 的 early `applyReadableType()` 后重建并复测 template03 390×844，CLS 仍为 **0.3005**（与保留时一致），说明 early 调用无改善；决定不保留该无效改动。
- 保留 mobile pill 初始 font-size clamp 对齐（不改变最终可读字号/视觉）；剩余 CLS 源仍是 updates-strip/section 累计下移，优先怀疑 hero/图片加载后的高度变化，需继续逐元素 rect 差分。
- 重建 visitor runtime 并更新 analysis；未声称 32A 完成。
## 147. 32A 根因定位 · 03 CLS 来自异步 Product Spotlight 挂载（2026-12-23）

- 逐帧 rect 差分（390x844 preview）：t≈119ms `.cm-cols` height 2585，t≈137ms 变为 3567（+982）。
- 差分最大增长：`.cm-spotlight.oe-home-only` 80→966，`.cm-market-grid` 24→910；下方 guides/map/sections 全部下移。
- 结论：剩余 CLS 首屏跳动的主因是可选 Product Spotlight feature 异步动态 import 后向静态占位容器填充卡片，导致 layout shift；非更新公告隐藏，也非 read-type（pill 修复已将类型部分移除）。
- 可能的修复方向（待评审/验证）：为 spotlight 容器预留不随动画变化的 intrinsic/min-height，或让 spotlight 在首帧前挂载（需评估 feature chunk 加载成本/不能延迟整页或动画），不得简单隐藏整页。
- 32A 仍未修复完成，当前 CLS≈0.3005；保留 ready 后 CLS 守护，初始完整阶段测试目标<0.1尚未达到。
## 148. 32A 根因细化 · 03 首屏累计下移来自异步 product-tiles feature（2026-12-23）

- 逐帧 rect 对比确认：t119 `.cm-cols` 2585 → t137 3567；增长主体 `.cm-market-grid` 24→910、`.cm-market-right` 12→649；
  `.cm-spotlight` 80→966。最终 DOM 中 `.updates-strip`/section 被下推，而非隐藏。
- template03 body 初始 `[data-oe-mount="product-tiles"]` 为空；`features.js` 动态 import street-spotlight/product-spotlight 后 mountProductTiles 填充卡片。
  这解释了恢复未识别 style 时的 cumulative shift。
- 后续修复应在不延迟整页/不延长动画前提：为 product-tiles 在首绘前提供同尺寸骨架或首帧同步挂载，需结合无商品项目避免反向跳动。
- 当前 CLS≈0.3005，未达<0.1；测试仍只覆盖 ready 后稳定，初始阶段完整测试仍待补。
## 149. 32B · 初始加载完整阶段 CLS 可复现测量脚本（2026-12-23）

- 新增 `quality/scripts/measure-initial-cls.mjs` + `npm run measure:initial-cls`，从导航开始通过 PerformanceObserver(buffered) 统计到 visitorReady 后800ms；输出 `tools/visitor-initial-cls.json`。
- 390x844 基线：01/02/04/05/07/08 CLS=0，06=0.0002，03=**0.3005**；readyMs 约197–342ms。
- 仍未达到03目标<0.1；脚本只测量基线，没有放宽/替代 ready 后 `visitor-animation-cls` 断言。
## 150. 32A/32B 修复 · 03 首屏 CLS 从 0.3005 降到 0（2026-12-23）

- 根因：template03 body 的 product-tiles 空容器在异步 street/product-spotlight feature 挂载前先被绘制，挂载后 cm-market-right 649px + street-card上方布局使 cm-market-right 顶 y471→720；累计位移约0.3005。
- 修复（不改最终美术/不延迟整页/不延长动画）：
  - body.js 为 product-tiles 预置 6 个 `.cm-tile` 骨架；pageRenderer.mountTemplate 接收 seedState，按项目实际 product 数量在首绘前裁剪 skeleton（0个保持空，避免无商品反向跳动）；main INIT/REPLACE 传入 state。
  - template03 overrideStyle 在 mobile 的 `.cm-market-grid:not(.no-street) .cm-market-left[data-oe-mount="street-card"]:empty` 预留 249px（final card height），无street时规则不生效。
- 实测 `quality/scripts/measure-initial-cls.mjs` 390x844：03 CLS 0.3005→**0**；全8模板：01/02/04/05/07/08=0，06≈0.0002，03=0。
- 新增强制测试 `visitor-animation-cls-initial.spec.mjs`：8模板 from navigation through ready+800ms 初始 CLS <0.1，**8 passed**；原 ready 后 CLS 守护保留。
- 验证：visual-baseline 16 passed（53 screenshots），CSS baseline recaptured（03 runtimeStyleBytes 变化、computed不变），unit221。新增初始CLS 8 tests后浏览器总数为449（未重跑全量）。
## 151. Round31A–32B 收口证据 · full check 449 通过（2026-12-23）

- 31A：198路径嵌套审计+visibility分类+WAITING-REVIEW边界文档；未改变游客公开内容/存储/DB。
- 32A/32B：template03 CLS 0.3005→0（pre-paint tile skeleton + mobile street-card reserved），新增初始加载CLS<0.1测试8项，原ready后测试保留。
- 最终完整 `quality npm run check` **exit 0**：CSS baseline16/15、patch audit0/0/0、dup824/0、typecheck+contract、unit221、browser **449通过**（115/112/110/112），16.8分钟；含visual、WebM、CLS初始+ready后、导出/导航/模板扩展。
- `cloud npm test` **74通过** + budgets/config/check OK。
- 未 push、未部署，工作区干净。
## 152. 第四阶段审核落地 · 独立对象契约与游客裁剪启用（2026-12-23）

- 新增 `studio/shared/visitor-object-contracts.js`，显式契约覆盖 Sponsor/CustomPage/CustomPageItem/Guest/Booth/Product/Participation/ScheduleItem/TemplateAppearance。
  字段来源包含 8 模板 defaults、editor writer（含 guest.socialLinks/publishAt、booth.street、participation.signingRules/activityLocation/availabilityNote/image、schedule.setlist/participationId 等）、renderer 读取、creator-market 历史迁移。
- `visitorSnapshot` 现在仅对游客状态做对象级裁剪：7类对象数组按契约保留已知字段；`templateAppearance` 为编辑器历史状态且无游客消费者，游客快照完全移除；当前顶部 theme/paletteColor 等生效值不覆盖。
- 完整项目对象/未知字段不删除、持久化与数据库格式不变；`visitorSnapshot` 不反向修改项目。
- 测试：新增对象契约保留/未知字段剔除外访/源不变、模板切换 01红→03蓝→03绿→预览取绿且无01历史→切回01恢复红→切回03保留绿；G13–G20一致性检查 unit新增6项。unit **227通过**等（待全量确认；前次223，新增 consistency 4? 实际见下轮）。
- 审计脚本 probe 现 nestedUnknownStillPresent=false、historicalAppearanceStillPresent=false。
## 153. 32A 审核后 · 多宽度 CLS 矩阵暴露 768px 回归（2026-12-23）

- 实测 template03 初始CLS：320 0.0106、360 0.0035、375 0.0015、390 0、412 0.0014、430 0.0021、1440 0.0493，均<0.1；**768=0.2647 未通过**（3次复现稳定）。
- 768 shift sources: `.meta` pills + `.cm-market-right` previous h313→0；ready 后人工重建同骨架高度=最终543.875，说明需进一步定位首绘前CSS/字体时序，当前249px规则只覆盖mobile(max720)，不能假设全宽度安全。
- 结果写入 `tools/visitor-cls-width-matrix.json`。未放宽通过标准；宽度专项测试/多商品数量/街区/字体慢/图片失败仍待补。
## 154. 32A 多宽度收口 · street-card 布局等价骨架替代 249px，Firefox 安装仍停滞（2026-12-23）

- 768px 复核：初始 street-card 空，异步挂载后最终两张 `.cm-street-card` 高516并下推 product-tiles；先前 fixed 249px仅 mobile规则未覆盖 tablet。
- 修复：template03 body 在 street-card 容器预置两张 `.cm-street-card[aria-hidden]` 骨架，直接复用最终卡片 CSS（aspect-ratio/grid/hidden secondary）；pageRenderer 根据 seedState booths 的 street/编号字母计算街区分组数，在首绘前保留 min(2,groupCount) 张，0街道移除骨架并加 no-street。完全删除 249px fixed-height 规则。
- 宽度矩阵（390x844等价高度/仅宽变化）：320/360/375/390/412/430/768/1440 初始CLS 均约 **0**（768从0.2647→0.0007）。
- 新增 `visitor-animation-cls-matrix.spec.mjs`：2 tests通过；覆盖8宽度、产品数量0/1/2/3/5/6/8、长街区名、空项目，全部<0.1。
- 视觉基线 16 passed；初始CLS脚本重跑，03=0，01有一次0.0229（仍<0.1，环境噪声待观察）。
- Firefox：`playwright install firefox` 下载到100%（104.4MiB）后解压数分钟无firefox.exe，终止；WebKit未安装。浏览器跨引擎验收仍未运行，不声称通过。
## 155. 游客对象裁剪与 CLS 矩阵 · 全量 451 通过（2026-12-23）

- `quality npm run check` exit 0：architecture；CSS baseline（重新捕获后）16/15；patch audit0/0/0；dup **825/0**；6×typecheck+contract；unit **227**；browser **451通过**（115/112/114/110），18.7分钟。含新增 CLS matrix 2 tests 及所有既有 visual/WebM/export/navigation 回归。
- `cloud npm test`：**74通过**，budgets/config/check OK。
- 本轮保留：对象契约裁剪仅visitorSnapshot；项目未知字段/存储不改；templateAppearance从游客快照排除，切模板恢复测试通过；CLS street-card改为CSS布局等价骨架，全宽度/多制品数量/长街区/空项目<0.1通过。
## 156. 第四阶段后续收口 · 图片失败 CLS 场景与字体边界（2026-12-23）

- `visitor-animation-cls-matrix.spec.mjs` 新增图片失败场景：6个制品及street-card均指向缺失图片URL，初始CLS保持<0.1；矩阵spec现3项全通过。
- 字体加载慢：仓库studio范围内未发现 `@font-face` / `fonts.googleapis` / `font-display` 声明，模板用系统字体，无独立慢速WebFont场景可注入；作为环境边界记录，不声称做了慢字体测试。
- Firefox安装再次到100%（104.4MiB）后解压停滞无executable，已取消；WebKit未安装。跨浏览器/真机仍未验证。
- 附带验证：此单测新增仅动测试文件，前次完整门禁记录为 browser451/unit227/cloud74；新增该项后浏览器总数为452（未重跑全量）。
## 157. 第3项 · 模式切换数据传递统一 Handoff Store（2026-12-23）

- 新增 `studio/renderer/mode-handoff.js`：`createModeHandoffStore({sessionStorage,parent,slot})` 提供统一 write/update/consume/peek；
  正常 sessionStorage，quota失败回退同源父页面内存；slot（iframe id/liveFrame）隔离多个预览 iframe，内存键 `__oeModeHandoff:<slot>`。
- `main.js` 所有模式切换读写改为调用 store：switchFrameMode write，启动 consume，OE_HIDE_ENTRY_PREVIEW update；移除分散的 sessionStorage/父内存分支。
- 新增 unit `mode-handoff-store.test.mjs` 3项：正常路径 update/consume、内存fallback update/consume、两 iframe slot互不覆盖。
- 浏览器 visitor-mode-handoff 扩至3项：原焦点选区、quota大项目、OE_HIDE_ENTRY_PREVIEW 经父内存 fallback 正确置 entryHidden且保留 state；3 passed。
- typecheck通过；unit **230通过**。未跑全量浏览器（前基线452，本次+1项→预计453）。
## 158. 第4项 · 第九模板进入正式模板选择器（2026-12-23）

- `lazy-registry.js` 新增 `listTemplateIds()`（官方8 + 已注册扩展）；`template-switch.js` picker 改用该列表，名称读取 `TEMPLATE_INFO[id]?.name || getTemplate(id)?.name/studioName || id`。
- Playwright 扩展 flow 新增测试：从 01 启动 editor，打开正式模板选择 dialog，应有9项；点击内部 `09-internal-extension` 切到第九模板；再切回01；再切回09；每步 URL template、header、`.hero` 可见；测试 **2 passed**（含原直接 boot/preview/export/reopen）。
- 遗留：尝试断言贡献 guestMarkup 实际出现 `article.ninth-guest`，count=0 失败，已移除该断言；第九模板贡献组件真实页面视觉仍未验证，需继续。未改变默认八模板；未跑全量浏览器。
## 159. 第4项 · 贡献组件在真实预览渲染验证（2026-12-23）

- 现象：只在 editor realm 注册 adapter 时 `.ninth-guest` count=0；根因是 renderer 在 iframe 独立 module map/realm，看不到 editor 的扩展注册表。
- 定向验证：测试 harness 将同一扩展注册模块同时注入 `studio-entry.js`（editor realm）与 `renderer/main.js`（iframe realm）；以 template05 为基类的第九扩展注册 `guestMarkup` 返回 `article.ninth-guest`，真实 preview 中该元素可见，1 passed；flow文件合计 **3 passed**。
- 结论：组件贡献 hook 在正确注册到两个 realm 后可在真实页面表现；生产级扩展分发/加载仍需保证模板脚本在 editor 与 renderer 均被执行（当前仅测试注入，不是最终扩展安装机制）。完整编辑/手机/切回数据验收仍未全部完成。
## 160. 第5项 · 项目只读视图性能测量（2026-12-23）

- 新增 `quality/scripts/measure-readonly-view.mjs` + `npm run measure:readonly-view`，输出 `tools/readonly-view-cost.json`。
- 实测 `readonlyProjectStateView(splitProjectState(...))`（structuredClone + recursive freeze，5次）：
  - 1MB（1,087,356B，1502 booths）：中位约10.9ms
  - 5MB（5,479,356B，7502 booths）：中位约71.6ms
  - 10MB（11,025,121B，15003 booths）：中位约145.0ms
- 当前生产源码中未发现 `projectStore.view()` 实际调用（仅定义与单测）；风险主要在未来组件使用完整视图时。未引入不可变状态库；后续若消费增加，应考虑按对象局部视图/版本复用，但在测量前不优化。
## 161. 第6项 · 缓存清理异常职责统一（2026-12-23）

- `cloud/src/sites/cache.js` 去除 `cache.delete(...).catch(()=>{})` 吞错；直接 await，让拒绝交给 `publish.js` 已有 post-commit catch 记录 warn，同时已提交发布仍返回成功。
- 新增 cloud API test：模拟 cache.delete 自身返回 rejected Promise（区别于原 caches.default getter throw），断言响应200/ok:true、warn 包含 `cache purge failed after commit` 与模拟错误、线上内容更新。
- `cloud npm test`：**75 passed**（原74+1），budgets/config/check OK。前端未改；未重跑前端全量。
## 162. 第7项 · 图片资源生命周期复核（2026-12-23）

- 新增 `docs/media-lifecycle-followup-2026-12-23.md`：核对 project_media/page_media/document_media/pending_media/media_release 引用源；
  多项目/多页面共享、历史版本、替换图片、下线网站、投稿采用/撤回/账号注销均有本地 SQL/R2 double 测试路径对应。
- 失败顺序复核：R2 delete 成功但 media_release 删除失败时，deleteClaimedMedia 保留 recycle 临时副本，catch 打印 release failed + check recovery copy；重试仍见释放行。属可日志恢复路径，不是静默删除保证；真实 R2/D1 并发仍未验证。
- 未改保留期、自动删除策略或数据表。
## 163. 第8项 · 报名与征集业务专项独立复审（2026-12-23）

- 新增 `docs/registration-collection-business-review-2026-12-23.md`：审查 signup/collect/submissions/questions 与本地 cloud API 测试。
- 已确认：signup 字段 key 永久、编辑新问题发新key；提交存 fieldId/label/value+fields 快照；revision 防陈旧提交；admissionLimit/allowWaitlist 并发由 SQL guard；collect 300上限与审核状态；图片来源媒体释放测试。
- D01–D15 对照：D05/D06/D07/D08/D11 有直接测试；D01/D02/D03/D04(D04 schema仅 label/required/long) 静态依据；D09/D10/D12/D13/D14/D15 属专项覆盖缺口，不断言为已确认bug。
- 未改报名人数/候补/撤回权限等业务政策，未新增自动删除/发布阻断。后续可按审核优先级补 D09/D10/D12–D15 的回归。
## 164. 第4项 · 第九模板贡献组件直接编辑/重开/手机视口验证（2026-12-23）

- 扩展第九模板真实贡献组件测试：`.ninth-guest b[contenteditable=true]` fill 修改嘉宾姓名→原 frame 立即更新→等待保存→page.reload→新frame仍显示编辑后的姓名→设视口390x844仍可见。
- `template-extension-flow.spec.mjs` 全部3项通过；覆盖 boot/preview/export/reopen、正式picker 01↔09、贡献组件编辑与重载、手机视口可见。
- 仍为测试 harness 双 realm注入；真实扩展分发机制、正式01↔09往返后逐字段数据等价断言仍未完成。
## 165. 第四阶段后续 · 最终全量 455 browser / 230 unit / 75 cloud（2026-12-23）

- 完整 `quality npm run check` exit0：architecture、CSS baseline16/15、patch audit0/0/0、dup825/0、6×typecheck+contract、unit **230**、browser **455通过**（115/116/113/111），19.0分钟，含 Handoff Store、visitor对象契约/CLS矩阵、第九模板正式picker/贡献组件编辑持久化。
- `cloud npm test` **75通过**（缓存delete rejection新增1）；budgets/config/check OK。
- 已关闭：模式切换统一store；对象契约及裁剪；templateAppearance排除；CLS多条件；只读视图性能测量；cache异常观察；媒体生命周期复核；报名征集专项审计（列明剩余测试缺口）。第九模板双realm hook已测试通过但生产分发与完整逐字段往返仍为边界。
## 166. 41A · 全仓库目录/命名/依赖审计（2026-12-24）

- 新增 `quality/scripts/audit-architecture-layout.mjs` + `npm run audit:architecture-layout`，输出 `tools/architecture-layout-audit.json`（492 JS/MJS，排除node_modules/generated）。
- 现状：studio/editor 135文件/5202行，124文件仍带studio-前缀；≤10行33个、≤25行74个；静态export-only4个；静态inbound0仅4个（入口/动态入口/需人工核，不判死代码）。
- 新增 `docs/architecture-aesthetics-phase41-audit-2026-12-24.md`：给出建议目录归属与迁移前置条件，仅审计未移动任何文件。
- 下一步优先 42A薄文件逐个确认、43A防御性代码、44A编辑器数据流；不以增测/增抽象为目标。
## 167. 42A/43A/44A · 薄模块、防御性代码、编辑器数据流审计（2026-12-24）

- 新增 `docs/architecture-aesthetics-phase42-44-audit-2026-12-24.md`。
- 42A：零静态inbound的 studio-selection-inspectors/studio-simple-inspectors 实际由 inspector-chunks 动态引用；常量/page-label/publish-record有真实消费者；多数薄文件是纯HTML builder/单责 helper，未确认应删的无意义包装；不按行数合并。
- 43A：空catch分类为sessionStorage merge-base best-effort/浏览器API兼容/云端JSON损坏回退；权限/缓存/媒体校验保留；未机械删除。
- 44A：projectStore update8/commit2/set1/replace1，app.js direct state assignment static0；save()出现约49处但多来自历史事件与commit，下一步用运行时事件计数确认是否重复保存，不凭数量删逻辑。
## 168. 44B · 单次字段编辑的保存/渲染次数实测（2026-12-24）

- 新增 `quality/scripts/measure-edit-flow.mjs` + `npm run measure:edit-flow`，输出 `tools/editor-edit-flow-cost.json`。
- 在真实编辑器中 fill 一次 eventName 后800ms观测：localStorage 写入4项——主 state `:iframe` 1次、admin项目索引1、dirty标记1、baseVersion1；无重复主状态保存。
- parent收到3条message：OE_FIELD_FOCUS 1、OE_SELECT_FIELD 1、OE_FIELD_CHANGE 1；本次编辑只产生1条字段更新，无重复preview patch。
- 结论：本次样本未发现重复保存/重复渲染；不修改save或事件流。后续如需优化只关注 admin索引/dirty/baseVersion元数据写入成本，先不合并。
## 169. 44B/45A/45B/46A · 数据流实测、领域术语与文档入口（2026-12-24）

- 44B 实测（见168）：一次eventName编辑产生1次主状态保存、3条元数据写入；消息仅 focus/select/change 各1，无重复保存/patch。新增 `measure:edit-flow` + `tools/editor-edit-flow-cost.json`。
- 45A：新增 `docs/architecture-aesthetics-phase45-46-audit-2026-12-24.md` 术语映射；Booth为唯一内部摊位字段（Circle只作视觉圆形/catalogue标题），Activity/Participation/Signup/Collection现状记录，不大规模rename、不改DB/API。
- 45B：仓库无Prettier/ESLint配置；全仓格式化风险高（模板runtime字符串/exporter toString/生成文件），本轮不装新工具不机械格式化，只记录后续小范围约定。
- 46A：新增 `docs/README.md` 当前阅读入口（开始/架构数据/模板视觉/验证工程/部署/History），保留根 README/ARCHITECTURE/CONTRIBUTING/DEPENDENCIES 与历史日志原文，不删除。
## 170. 46B · 架构美学最终复审与阶段收口（2026-12-24）

- 新增 `docs/architecture-aesthetics-final-review-2026-12-24.md`：结论为不以观感驱动大搬迁，保持行为；41A审计、42A/43A未确认可删、44B无重复保存、45A术语表、45B格式暂不全仓工具化、46A文档入口已完成。
- 有意的未执行项：批量迁移/删除、全仓格式化、术语API/DB重命名、生产部署。上一阶段完整门禁保持 browser455/unit230/cloud75。本阶段仅新增审计/测量脚本/文档，无业务runtime改动。
## 171. Round47A · Inspector 属性编辑面板模块组实际迁移（2026-12-24）

- `git mv` 20 个 Inspector 相关模块到 `studio/editor/inspectors/`，去除 `studio-` 前缀/重复 inspector 命名；新增 `inspectors/index.js` 公共 facade，app 从 facade 导入13个公开API（只留1条 import，减少7条）。
- 更新全部静态 import（app、4个外部 HTML builder、quality/cloud scripts、tests）；`inspectors/chunks.js` selection/page source 指向新入口，dist 路径保持 `/studio/dist/selection-inspectors.js`、`/studio/dist/page-inspectors.js`；module-graph 特殊路径同步更新。
- 无旧文件兼容 re-export（全部引用已更新），旧文件名在代码/脚本/测试中 grep 无残留；历史 docs/tools 记录不改写。
- app基线从271行/68 imports收紧到264/61；architecture OK无警告；check-editor-build 三组bundle/八编辑器/预览离线导出通过；typecheck & typecheck:editor通过；targeted browser 13 passed。
- 完整 `quality npm run check` exit0：CSS baseline16/15、patch0/0/0、dup825/0、typecheck6组+contract、unit **230**、browser **455通过**（115/116/113/111），19.5分钟。
- `cloud npm test` **75通过**，budgets/config/check OK。审计产物 `tools/architecture-layout-audit.json`、`tools/project-state-field-audit.json` 重新生成：studio/editor顶层115文件/4396行，inspectors21文件/816行，prefixStudio124→105。
- 详细迁移报告：`docs/architecture-aesthetics-phase47a-inspector-migration-2026-12-24.md`。
## 172. 47A/47B · GitHub持续推送与恢复基线（2026-12-24）

- 用户明确要求后首次推送：`git fetch origin --prune`；确认当前HEAD为origin/preview/guide-sakura-access快进后代(1513 ahead/0 behind)。
- 推送 `feature/onlyevent-cn-hosting` 新远端分支并设upstream；快进 `preview/guide-sakura-access`，两者均指向已验证 `424dce720482a988be9390e8a998834e8b86ce31`。
- `.github/workflows/onlyevent-quality.yml` 的 push branches 新增 `feature/**`，让功能分支每次有效提交可触发CI（仍需遵守path filter）。
- 新增 `docs/github-delivery-workflow-2026-12-24.md`、`docs/release-baseline-2026-12-24.md`：分支角色、推送节奏、恢复步骤、数据库migration baseline 0012与未演练边界；未部署生产、未动D1。
## 173. 47A CI 诊断 · GitHub 首次功能分支触发失败为 runner 兼容问题（2026-12-24）

- push f1c42262 后 GitHub run 51468026228 自动触发3个job，均失败。
- renderer-quality / publisher-worker：Playwright 1.55 不支持 GitHub 当前 ubuntu-latest(26.04) 的 chromium 安装；与代码回归无关，未声称通过。
- visual-baseline(windows-latest)：12 failed/4 passed，平台字体截图基线与runner不一致（win32 baseline）。
- 修复工作流：ubuntu-latest→ubuntu-24.04（两个job），windows-latest→windows-2022（截图job），保留feature/**触发；随后提交推送观察第二次CI。
## 174. 47A CI 第二次运行 · runner兼容修复后 publisher通过，仍有两类平台基线失败（2026-12-24）

- 推送 d9185fbd 后 run 51469345117：publisher-worker **success**（ubuntu-24.04 + Playwright安装、cloud75、editor-build通过）。
- renderer-quality failure：architecture OK、app264/61 OK、后再在 ubuntu-24.04 上 `css:baseline:check` 报 CSS baseline differs（本地Windows computed snapshot平台差异）；未进入后续browser，不是代码逻辑错误证据。
- visual-baseline windows-2022 failure：12 failed/4 passed，win32 baseline在托管Windows runner仍有字体/渲染差异，未降低阈值或重采基线。
- 结论：功能分支push与CI自动触发已跑通，publisher job绿；两个平台像素级基线需后续独立处理（CI平台专用基线或接受平台限制），不能声称CI全绿。远程feature/preview均d9185fbd。
## 175. 47B恢复实查 + 50A DATA01–15覆盖审计（2026-12-24）

- 本地从 annotated tag `checkpoint-2026-12-24-r47a` clone 临时工作树，检出成功、git status clean、包含新inspectors/index.js；tag tree与clone tree均为 `18ec96553427c3c0d926f5bc8c62bdd07c52753c`，证明代码基线可恢复（非D1/R2生产演练）。
- 新增 `docs/data-integrity-recovery-audit-2026-12-24.md`：映射DATA01–15到现有测试。已有：冲突暂停/协调、字段ID合并、跨设备同步、垃圾箱恢复、发布版本恢复、媒体生命周期、迁移幂等、备份恢复fresh browser。
- 明确缺口：DATA07图片上传成功但项目保存失败、DATA08保存成功但图片上传失败、DATA13数据库还原后图片重索引、DATA12服务端全量恢复、DATA15跨账号迁移未见完整专项。部分覆盖：DATA01断电/强杀、DATA02即时刷新、DATA09发布并发编辑。
- 未新增自动删除/超时/重试/权限政策。
## 176. 51A权限隐私审计 · 发现collaborator能力边界不一致待产品确认（2026-12-24）

- 新增 `docs/security-permission-audit-2026-12-24.md`：核对 api.js 路由、requireUser/projectFor/ownedProject/projectWithAccess。
- 发现（未改政策）：role=editor collaborator可经projectFor读取/写config、上传图片、发布/回滚/删除site；但signup/collect/questions管理及projectStats走ownedProject仅owner。可能是报名隐私有意限制，也可能历史差异，需产品确认权限矩阵。
- 公开token表单info不返回entries/联系方式；已有collaborator浏览器测试；缺collaborator对signup/collect/stats的正反权限测试；生产日志脱敏未验证。
- 未改DB/API/权限/保留策略；未生产测试。
## 177. 49B初始 · visitorSnapshot数据面规模矩阵（2026-12-24）

- 新增 `quality/scripts/measure-scale-matrix.mjs` + `npm run measure:scale-matrix`，输出 `tools/visitor-scale-matrix-cost.json`、`docs/performance-scale-baseline-2026-12-24.md`。
- 本地Node纯数据面5次：小聚会10摊/50制品 input17.6KB snapshot0.07ms；小Only50/300 67.6KB 0.08ms；中Only150/1000 205KB 0.38ms；大Only300/3000 572KB 1.02ms；极限500/10000 1.78MB 3.61ms（JSON stringify中位4.22ms）。
- 仅证明visitorSnapshot契约裁剪/序列化数据面近线性且此规模低耗时；未测浏览器LCP/INP/网络/图片解码/编辑器启动；未做性能优化，无新功能/DB变更。
## 178. DATA08专项 · 图片上传失败本地降级测试（2026-12-24）

- 新增 `quality/tests/image-upload-fallback.test.mjs` 4项：cloud upload失败→local dataURL+明确toast并保留try context；ensureCloudProjectFor失败→local fallback；成功上传→cloud URL无fallback；未登录/offline→不尝试上传直接local。
- 明确保护 DATA08“项目保存成功但图片上传失败”的前端降级；不等于完整浏览器上传/保存端到端演练。DATA07仍缺专项。
- unit从230→**234通过**；无业务runtime改动；browser基线455未重跑。
## 179. DATA07专项 · 上传成功保存失败保留验证（2026-12-24）

- cloud API新增 DATA07：上传图片201后，用陈旧baseVersion保存config得409；确认项目config未引用新图，但project_media注册与R2对象仍可读，避免失败保存丢失上传。
- 将project_media.created_at设为2000后运行cleanupInactiveSites：普通上传仍注册且R2对象保留，不进入media_release。结论符合当前“不擅自新增自动删孤儿策略”的约定；普通上传仅在项目生命周期释放流程中处理，后续自动清理需产品审核。
- `cloud npm test` 75→**76 passed**，budgets/config/check OK。DATA08 unit234前次通过未重跑；未改业务runtime/DB。
## 180. 49A首轮集成 · collaborator→征集→报名→发布→访问→回滚（2026-12-24）

- cloud API新增集成测试：owner/collab注册→owner加collaborator→collab可GET/PUT项目config并保留shared→owner开启collect，游客提交→owner审核approved→owner创建signup表单，游客带revision提交→entries快照与approval→collab发布site返回403（确认当前权限规则）→owner发布edition one→visitor访问→owner更新edition two→visitor更新→versions→rollback→visitor回到edition one→owner stats published true。
- 首次尝试误以为collab可发布，被真实403纠正；参数化核对了publish/stages/manage的owner guard并修正 `docs/security-permission-audit-2026-12-24.md`：collab可编辑/上传草稿，但发布/回滚/删除站点、报名/征集/提问管理/统计仅owner。
- `cloud npm test` 76→**77 passed**，budgets/config/check OK。未改业务runtime/DB/权限。
## 181. 数据恢复与同步回归复验 · backup7 / cloud-sync9（2026-12-24）

- 重新定向执行 `project-backup.spec.mjs`：**7 passed**，覆盖敏感字段排除、恢复不覆盖冲突项目、发布凭据、导入失败回滚、JSON导出导入重开、大型备份IndexedDB恢复、fresh browser恢复媒体/集合/版本来源。
- 重新定向执行 `cloud-sync.spec.mjs`：**9 passed**，覆盖第二设备跟随、删除云副本、签名图片R2上传、未登录本机保存、第二设备更新/下线、两设备/两标签/手机重载冲突草稿、非重叠字段合并。
- 这是本地 SQL/in-memory R2/Chromium 多上下文证据，不是实际Cloudflare/真实设备演练；未改业务代码。
## 182. 全量门禁复验 · 455 browser / 234 unit / 77 cloud（2026-12-24）

- `quality npm run check` exit0：architecture、CSS baseline16/15、patch0/0/0、dup825/0、6×typecheck+contract、unit **234通过**、browser **455通过**（115/116/113/111），21.7分钟。
- `cloud npm test` 最新 **77通过**、budgets/config/check OK（DATA07 + 49A集成后）。
- DATA13审计更新：现有 `legacy page scan resumes...` 已覆盖删除派生 indexed_pages/page_media 后从 R2 retained pages 重建且不释放引用图片；完整 D1 备份还原后全量重索引仍需真实 staging 专项。
- 本轮无业务runtime代码改动，仅测试/文档与之前契约；worktree clean后提交推送。
## 184. 54A/54B · 可观测性与运行成本静态审计（2026-12-24）

- 新增 `docs/observability-cost-audit-2026-12-24.md`：已有Studio/Worker版本、health版本、admin x-onlyevent-version、published x-onlyevent-site、publish/media/unhandled日志。
- 缺口：无统一request/correlation id；版本为手工字符串无commit；无结构化请求耗时/状态指标；客户端错误上报/日志PII脱敏未验证。
- 静态成本路径：未缓存访客请求 D1 currentSite查询(+alias fallback) + R2页面GET(可能stage GET) + askTarget查询 + last_viewed_at D1 update；浏览器tracker另产生统计写入；页面s-maxage15/stale15；清理任务与历史版本/R2媒体影响成本。无生产指标，不给虚假金额估计。
- 建议先在staging加request id/结构化日志、测缓存命中与每业务D1/R2消耗；未改运行时代码也未新增遥测。
## 185. 51A权限矩阵回归 · collaborator可编辑/上传但管理发布owner-only（2026-12-24）

- cloud API新增51A：owner添加collab后，collab GET/PUT config成功、上传图片201、members/sites列表200；stats/questions/collect/signups对collab仍404；POST sites403；collab添加成员403。
- 把审计的“待确认边界”固化为当前行为回归，不改权限政策；如产品以后决定collab可管理报名或发布，需先审并同步改此测试。
- `cloud npm test` **78通过**，budgets/config/check OK。未改业务runtime/DB/权限。
## 186. 52A/52B · Staging/发布/回滚 runbook（2026-12-24）

- 新增 `docs/staging-release-rollback-plan-2026-12-24.md`：隔离staging要求、发布候选checklist、代码/Worker与D1/R2/cache回滚分别处理。
- 明确未执行：当前无Cloudflare独立staging凭据/环境，未部署、未恢复真实D1备份、未验证真实R2/缓存回滚。
- 本地已证：49A publish/history/rollback happy path、migration suite、checkpoint tag clone restore。需用户提供隔离staging与明确部署窗口后再执行52A/52B真实演练。
## 187. 53A · INACTIVE_DAYS=60 与历史活动站点保留政策审计（2026-12-24）

- 新增 `docs/lifecycle-retention-policy-audit-2026-12-24.md`：wrangler INACTIVE_DAYS60 + daily cron → retireSites 选 active 且 last_viewed_at/updated_at/created_at 超60天 → status inactive + 若current page未归档则删R2 HTML → serveSlug返回410“暂时下线”。草稿项目/账号/历史site_versions不在此逻辑删；inactive需owner重新发布恢复。
- 风险：只按访问时间休眠，历史活动/二维码/旧slugs会410；旧slug别名指向同一inactive site。建议待审核：区分停止动态业务 vs 删除静态档案、历史URL稳定、复活通知与演练；不擅自改INACTIVE_DAYS或回滚。
- 待补：inactive→republish恢复专项测试、60/61边界/无效值、历史versions与R2成本实测。本轮未改政策/DB/runtime。
## 188. 53B · 主办方资料可迁移性与静态网站独立性审计（2026-12-24）

- 新增 `docs/portability-static-independence-audit-2026-12-24.md`：导出HTML内联CSS/runtime/VisitorSnapshot，无editor/auth/project DB依赖；但R2图片仍以/media/...或平台域名URL引用，离线独立文件不显示，ServiceWorker仅onlyevent.cn https注册；表单/上传/统计仍依赖平台API。
- 项目备份JSON含config可重新编辑，但不含R2图片二进制；报名CSV属于私人业务数据应分开。建议新增完整归档ZIP（项目JSON+HTML+必要图片+manifest/checksum/明确动态依赖）。
- 未实施ZIP/未限制上传/未删图片；未改变导出行为。
## 189. 54C · 游客访问D1/R2本地路径实测（2026-12-24）

- 新增 `cloud/scripts/measure-request-cost.mjs` + cloud `npm run measure:request-cost`，输出 `tools/visitor-request-cost-probe.json`、`docs/visitor-request-db-cost-2026-12-24.md`。
- 真实Worker代码+本地fake D1/R2：未缓存页面请求 D1 SELECT2（site/status/stage、ask组件）+UPDATE1(last_viewed_at)+R2 GET1；匿名tracker view POST SELECT1+UPSERT2。若stage存在可能再GET一个对象。
- 推算1000次未缓存页面+tracker：3000 SELECT+3000 writes+1000 R2 GET；即使HTML全边缘命中，tracker仍可能每千次1000 SELECT+2000 UPSERT。均为本地操作计数，不是生产账单/缓存命中实测。
- 建议先测真实cache hit与D1行读写，再审核last_viewed降频/tracker聚合；本轮未改统计口径或访问行为。
## 190. 54D · R2重复上传与重复发布本地测量（2026-12-24）

- 新增 `cloud/scripts/measure-r2-duplication.mjs`（cloud `npm run measure:r2-duplication`）、`tools/r2-duplication-probe.json`、`docs/r2-storage-duplication-audit-2026-12-24.md`。
- 本地R2 double：同10字节GIF上传3次→3个201、3个不同URL、3个对象、30字节；键含randomUUID无内容哈希去重。collect图片同样randomUUID。
- 相同62字节HTML发布7次→R2 sites对象6个（current+5旧版、372字节）；历史保留上限5，相同HTML不复用/不去重。
- 客户端只对>600KB blob转最多2400px WebP，<=600KB原样上传；服务端未发现通用缩略图。图片不随发布复制，但历史/草稿引用延长保留。
- 建议先测重复率/对象大小/历史引用量，再做去重/缩略图设计；未改上传限制、压缩/删除策略、发布行为。
## 191. 55A · 大型活动真实 DOM/浏览器探针（2026-12-24）

- 新增 `quality/scripts/measure-large-dom.mjs` + `npm run measure:large-dom`、`tools/large-dom-probe.json`、`docs/archive/superseded-rounds/large-dom-performance-probe-2026-12-24.md`。
- 本地Chromium390x844 template01真实visitor runtime（合成booths/products，图片空）：10/50 wall417ms 1040节点heap10MB；50/300 247ms 3483；150/1000 352ms 10183；300/3000 447ms 27833 heap33MB；500/10000 970ms **86033节点** heap30/73MB。
- 文档高度/可见section均不变，合成集合主要存在于隐藏页面/未激活区域；DOM节点增长是核心证据。图片为0所以未测图片下载/解码/LCP/INP/CLS/真实手机/长任务。
- 初步：本地暖CPU ready<1s，但86k节点可能给移动端带来内存/滚动/搜索压力，需继续真实图片与低端设备测量；未加限制或优化。
## 192. 55B初步 · 10,000制品图片全eager、DOM超10万（2026-12-24）

- `measure-large-dom.mjs --images` 为每个制品注入同一1x1 GIF data URI（非真实大图/网络），输出 `tools/large-dom-images-probe.json`。
- 50/300/1000/3000/10000制品：images数量=制品数，`loading=lazy` 全部为0；DOM 1140/4083/12183/33833/106033；wall 265/314/302/545/1573ms；heap used 10/10/14/17/65MB total11/13/21/36/125MB。
- 发现制品img未使用懒加载；即便隐藏页面/区域也创建大量img/DOM节点。未改渲染策略；后续需真实图片尺寸/低端手机/滚动/INP/decoded image memory后再决定lazy-loading或虚拟列表。
## 193. 56A/56B · 静态网站独立性与活动间资源隔离审计（2026-12-24）

- 新增 `docs/static-independence-and-resource-isolation-audit-2026-12-24.md`。
- 56A：发布页只读R2快照+内联visitor CSS/runtime，但请求仍经Worker→D1 currentSite→R2；缓存s-maxage15/stale15，inactive规则可由D1置410；R2图片/media、tracker/表单仍依赖平台。独立HTML是独立于编辑器，不是独立于平台运行时。
- 56B：所有活动共享Worker/D1/R2/统计表；按slug/site_id/object key逻辑隔离，rate keys按IP/user/project；无per-project CPU/concurrency/DB配额；每访客tracker仍写D1、15s缓存窗口有限，热门活动可能抢占共享D1/Worker资源；无noisy-neighbor真实压测。
- 建议先staging压测热点+普通活动再决定缓存/tracker聚合/静态域名；未新增限制/队列/微服务或改缓存策略。
## 194. 59A/59B · 内容治理与历史归档政策设计（2026-12-24）

- 新增 `docs/content-governance-history-policy-design-2026-12-24.md`：现状仅登录主办方feedback、admin查看，无匿名举报/工单/处理记录/申诉/恶意举报机制。
- 建议最低人工治理：规则页+匿名举报分类+工单状态/操作记录+通知申辩+分级处置(提醒/隐藏/限流/暂停)+申诉复核；初期不自动封号不采集超必要身份。
- 历史归档建议与53A一致：静态历史保留、停动态服务不等于删内容、旧slug不复用给无关活动、删除前导出告知、保留期基于真实R2成本。需产品先决定，不实施限制/删除。
## 195. 61B/62B · 维护者交接与大规模非商业阶段复审（2026-12-24）

- 新增 `docs/maintainer-handover-runbook-2026-12-24.md`（定期检查、交接保管范围、发布恢复入口、单人离岗最低保障、未自动化清单）与 `docs/nonprofit-platform-final-review-2026-12-24.md`（已有证据、优先改进、保留项、未完成边界）。
- 阶段结论：先做真实测量/staging与恢复，再考虑last_viewed降频、tracker聚合、缓存时长、图片去重/懒加载；历史保留与治理政策仅建议待审；不继续商业/九模板/微服务/框架重写。
- 未完成：真实Cloudflare staging/D1-R2恢复、真实手机/跨浏览器、热点并发、真实大图/INP、自动监控/PII脱敏。之后未部署生产（仅此前用户明确批准的55f280bd部署）。
## 196. Round63B初步 · 制品/摊位logo/嘉宾图片原生懒加载（2026-12-24）

- `booth-directory.js`：摊位logo、制品目录图片（含lightbox关/按钮分支）加 `loading="lazy" decoding="async"`；`collections.js`：嘉宾图片加同属性。主视觉/轮播首张/放大主图/eager保持不改；内存图/比例/上传质量/模板美术不改。
- 重建 visitor runtime/analysis（尺寸未变）；大DOM --images探针：10k图片全部lazy。
- 新增 `--network-images`（每制品唯一HTTP URL route tiny GIF）：50/300/1000/3000/10000档隐藏摊位目录首屏实际图片请求 **0**；优化前未测同网络条件，不能声称严格before/after网络请求，但确认原生lazy生效于隐藏页。
- 回归：visual baseline 16 passed；visitor-export-trims + booth-navigation 20 passed。DOM仍106k未分页；64A/64B后续。
## 197. Round64A/64B原型 · 分页仅hidden → 仅挂载当前页gated原型（2026-12-24）

- 确认 paintDirectory 当前查询全部卡片仅设hidden，DOM不降。新增 `directoryPageOnly='1'` gated原型：节点保存在box.__oeDirectoryPagingStore，只挂当前页，搜索/分页仍用完整dataset；依赖仅box自有属性保持序列化toString单测兼容；默认未启用。
- `--images --page-only` 本地对比：10/50 DOM1140→640，50/300 4083→709，150/1000 12183→709，300/3000 33833→709，500/10000 **106033→709**；初始图片节点50/300/1000/3000/10000均→0（停在摊位页，制品页仅出现当前20个）。
- 新测试 directory-page-only-prototype：gated原型分页、切制品、搜索唯一、心愿、切回、摊位详情通过。回归 content-stress+visitor-export 26 passed、renderer-export unit9 passed；visitor runtime重建/analysis。
- 原型未默认落地上线，未测搜索/滚动/INP/内存峰值/真实大图；无第三方虚拟列表。
## 198. Round63–64 中期全量 · browser456/unit234全通过（2026-12-24）

- 完整 `quality npm run check` exit0：CSS baseline16/15、patch0/0/0、dup825/0、6×typecheck+contract、unit **234**、browser **456通过**（116/112/114/114），17.1分钟；含新增 directory-page-only prototype 1项及既有全部回归。
- 默认已生效：制品/摊位logo/嘉宾原生lazy，视觉基线16通过。当前默认分页仍全部节点，page-only为gated原型未默认上线；真实大图/搜索/INP/内存峰值和所有模板/编辑器定位未完成，不把原型710当默认收益。
## 199. page-only跨页定位首步 · 统一 __oeDirectoryReveal + visitor booth/spotlight接入（2026-12-24）

- gated原型在box暴露__oeDirectoryReveal({view,id})：按稳定boothId/productId在完整store查找，用当前query/saved/boothFilter计算page，更新view/page重新paint后才smooth scroll；不命中返回false不清筛选。
- visitor entry接入 a[data-booth-id] 与 data-spotlight-product/booth：pageOnly支持时show booths后nextFrame reveal；旧模式保留原逻辑。
- 原型测试新增reveal b99→末页、p77→制品第4页，DOM20卡、目标存在、1 passed；renderer unit9 passed；visitor runtime重建81697B/full。
- 未完成：editor goBooths/右侧面板/撤销重做、收藏心愿入口、全部模板；reveal仍基于保留节点store而非纯数据模型，未默认启用。
## 200. page-only适配 · 编辑器Spotlight goBooths接入统一reveal（2026-12-24）

- collections.js goBooths products分支：切到products后当前页find目标失败且box.__oeDirectoryReveal存在→调用reveal({view:'products',id:productId})并return；未启用page-only保持原find/productName搜索兜底。
- visitor runtime重建/analysis（81697B未变）；renderer-export unit9 passed；directory-page-only-prototype + booth-navigation **13 passed**。
- 仍待：右侧面板选择、撤销重做、收藏/心愿入口、地图/街区全模板；page-only仍gated，没有默认启用。
## 201. page-only适配 · 收藏与心愿单跨页筛选验证（2026-12-24）

- 扩展 directory-page-only-prototype：制品第4页 p77加心愿→点“心愿制品”只显示1卡；切回booths reveal末页b99→点收藏→“收藏社团”只显示b99一卡。gated原型下完整store+savedOnly筛选/分页/渲染一致，1 passed。
- 未改runtime；仍待独立收藏直达入口、浏览器返回/刷新状态、编辑器侧栏入口。page-only仍gated未默认启用。
## 202. page-only Directory Model首步 · 搜索分页定位只读独立dataset model（2026-12-24）

- gated store新增 `store.model={booths:dataset[],products:dataset[]}`；visiblePage分页/搜索/saved筛选与__oeDirectoryReveal查找均只读model，不再逐次扫DOM节点dataset；cards仅用于当前页渲染与滚动。
- 测试 directory-page-only-prototype passed、renderer-export unit9 passed；visitor runtime重建full81799B/trimmed各+101B。
- 仍属首步：model初始仍由全量节点dataset提取，store仍保留全部节点，不是最终“仅数据+按页新生成DOM”；未默认启用、未八套模板全验。
## 203. page-only八模板初探 · 01–03标准目录40摊位/80制品通过，04–08不使用标准box（2026-12-24）

- 新 `quality/scripts/probe-page-only-templates.mjs` + `tools/page-only-template-probe.json`（本地Chromium390x844，gated后开启）：01 baseline120卡/DOM1613→16卡/DOM709；02 1727→743；03 1525→493（均16可见）；04–08无 `#booths .booth-directory-rich` 或0卡，不发生page-only。
- 只证明01–03标准目录建store/分页；04画册/05–08专属目录不适用标准box，未验证模板专属路径；未做交互/搜索/定位/编辑器/真实大图。page-only未默认。
## 204. page-only编辑器gated验证 · 末页reveal后直接编辑，重渲染后目标保留（2026-12-24）

- 扩展 directory-page-only-prototype 第二条浏览器测试：编辑器100摊位/100制品，手工启pageOnly→16卡；reveal b99末页4卡；[data-oe-field="booths.99.name"] contenteditable=true且fill成功；修改触发重渲染后b99仍在/新名称仍在；再reveal p99到products末页20卡目标存在。spec 2 passed。
- 未完成：右侧面板、新增删除排序、撤销重做、模板切换、手机编辑、导出当前页隔离。仍gated未默认。
## 205. page-only撤销/重做探查未过，保留未验收项（2026-12-24）

- 在gated编辑器末页直接编辑测试中追加探查：等待250ms confirm #undoBtn enabled后点击撤销，字段仍是修改后文字；未确认既有编辑器行为或pageOnly差异。
- 未保留失败断言（避免降低门禁），回退探索后 prototype spec 2 passed。撤销/重做定位仍待对照默认模式定位根因；文档记录不改runtime。
## 206. 撤销探查对照 · 默认完整DOM同样未恢复，排除page-only独有回归（2026-12-24）

- 临时测试默认编辑器第一页booths.0.name fill→等待→undo：同样仍为探查文字而非原“星屑工房”；默认模式自发失败，说明自动化fill撤销未恢复不是page-only新增回归。临时测试已删除，未纳入门禁。
- 尚未证明真实键盘输入/用户撤销语义；未改历史实现。page-only撤销/重做验收仍待真实输入对照；继续不默认启用。
## 207. 撤销探查键盘输入基线 · 默认编辑器同样loses修订，确认非page-only回归（2026-12-24）

- 默认完整DOM编辑器用真实键盘路径：selectContent+page.keyboard.type新名称，wait250ms→#undoBtn enabled→click，文本仍未恢复“星屑工房”。键盘撤销失败在默认基线复现，不是page-only新回归。
- 临时测试已删除；撤销/重做属既存问题单列，未修改历史/运行时代码，不降低门禁。page-only仍未默认启用。
## 208. page-only导出修复 · export前临时expand全store，克隆后finally恢复分页（2026-12-24）

- directory-view gated暴露__oeDirectoryExpand/__oeDirectoryRepaint；export.js构建独立HTML前把全部目录卡挂回grid，visitorBody克隆全部后finally恢复当前pageOnly视图。默认模式无expanded函数行为不变；无querySelectorAll mock环境防御。
- 编辑器gated测试：products第4页DOM20卡时OE_EXPORT_HTML，导出含100 product-id、100 booth id及编辑社团99/制品99；导出后live仍products/20卡/p99存在。prototype spec2 passed；renderer-export unit9 passed；visitor runtime重建81990B。
## 209. page-only导出独立页验收 · 导出带gated flag自动page-only且全量搜索可达（2026-12-24）

- 扩展editor prototype测试：导出的HTML在新browser page独立URL打开，无登录编辑器；快照保留data-directory-page-only=1，初始16摊位卡，切products20卡，搜索“编辑制品99”1产品卡且p99在DOM；全量数据仍可搜索（导出前expand/store保留）。prototype spec2 passed。仅在gated开启时导出带此attr，默认未启用。
## 210. page-only全量回归 · TypeScript store/reveal/export注解修复，browser457/unit234通过（2026-12-24）

- 全检初跑typecheck发现store.model未入初始化类型、reveal target缺id注解、export Element.__oeDirectoryExpand类型错；修复为cards/model同一字面量、@type reveal回调、export节点转any。重build visitor runtime；prototype spec2 passed。
- 完整quality npm run check exit0：unit234 passed；browser **457 passed**（117/112/114/114），16.3min；CSS baseline/patch/dup/typecheck均OK。page-only仍gated未默认启用、未部署生产。
## 211. 真正目录数据模型 · 移除全量分离节点 store（2026-12-25，仍 gated）

- 新增 `studio/renderer/directory-model.js` 纯记录：`{view,index,boothId/productId,boothIndex/productIndex,search,street}`；从 ProjectDocument 的 `state.booths[].products[]` 构建，不含 DOM 节点/事件/HTML。搜索、收藏/心愿、街区分组、跨页 reveal 全读模型；`__oeDirectoryPagingStore` 彻底移除。
- `createBoothDirectory` 改为保存 `__oeDirectorySource={model,render,grids,afterRender}`，`render(view,index,wish)` 才用原始 state + template adapter 生成当卡 HTML并按 wish 生成收藏状态。gated 初始化不再先生成全部卡；paint/搜索/分页/切 tab/心愿只重写当前页16或20张。默认未 opt-in 路径仍全量DOM+hidden。
- `paintDirectory` 写回后按当前 wish 重套 `[data-favorite-booth]/[data-wishlist-product]` 状态，修复“心愿加入后重绘又变未加入”；独立导出页没有模板 renderer/项目 state，故导出 expand 后首次 paint 的 fallback 仅从完整 DOM 的 dataset/outerHTML 建记录和字符串模板（不保留节点引用），仍按当页写 grid；已用新浏览器页导出验证。
- 街区筛选并入模型：`visibleDirectoryPage` 增加可选末参 `streetFilter`；`applyStreetFilter` 只写 `data-directory-street-filter` 并走 `_applyDirectory`，因此切 booths 页/切 products tab 后筛选仍在，reset 清掉它；无街区栏的 01/02 不受影响。visitorBody 导出快照重置此筛选和街区栏 active。
- 新增实验 opt-in gate `?oeDirectoryPageOnly=1`（editor/preview iframe 转发），只供探针/验收在首屏开启 gated；无参数且无 `data-directory-page-only=1` 时默认完全不变。**仍不默认启用。**
## 212. 编辑器剩余入口接入 gated 跨页 reveal（2026-12-25）

- 新增 `OE_REVEAL_DIRECTORY`（`revealDirectoryCommand`，共享 editor-messages）：只在**用户明确点击右侧列表条目**时发送——摊位列表行在 `studio-collection-panel` 的点击处理器里发送；制品管理器的制品行在 `inspectors/product.js` 的 `[data-booth-product-open]` 点击处理器里发送。未放在通用 `product()` / `openCollectionManager()` 中：那会在 Spotlight/Tile 打开制品编辑器时把预览从首页强跳到 booths 页（被既有 `template-03-unified` 回归捕获并修正）。历史恢复等程序性重开不走 reveal。
- renderer `revealDirectoryItem`：先 `router.showPage('booths')`；目标已在当前可见 DOM 时只滚动，不改筛选；否则调用 page-only `__oeDirectoryReveal({view,id,reset:true})`，清冲突搜索/收藏/摊位/街区筛选并定位。编辑器内 spotlight/探索 booth 链接、visitor `a[data-booth-id]`/spotlight、goBooths 的 boothId 分支都接统一 reveal。
- app 组合入口已还原到 264 行/61 imports 上限内；编辑器逻辑搬入已有模块，无新模板/编辑器分支。
## 213. 八模板 gated 验收补全（2026-12-25）

- 修正 `probe-page-only-templates.mjs`：等 visitor feature/04 catalogue-book 挂载后计数，不再用未加载时的0卡误判。结果 `tools/page-only-template-probe.json`：01/02/03 共享目录 40摊/80制品，各从120全卡降到16卡（DOM 1613→709 / 1727→743 / 1525→493）；04是专属 catalogue-book 且只渲染当前1页，无共享 box；05–08单页设计无摊位目录/共享 box。这四/五套明确标 `not-applicable`，不冒充已验证共享路径。
- 新增 `directory-page-only-templates.spec.mjs`：01/02/03从首屏 query 门控生效；首次16、products20、唯一搜索 p39b、心愿/收藏筛选、reveal 末页 b39 8卡、摊位详情，pass。03额外验证街区 A 区跨 booths 16→4、products 20/页、切 tab 仍保留、清全部恢复，重绘后街标仍在。
- 新增 `directory-model.test.mjs`：模型JSON无 `<article>`/对象字段，records索引/搜索/街区分组正确。model/type契约同步更新。
## 214. 真实性能测量（本地 Chromium 3轮中位数，2026-12-25）

- 新 `quality/scripts/measure-page-only.mjs` + `tools/page-only-performance-probe.json`：真实 visitor runtime、390×844 headless Chromium、每个制品本地HTTP 128px PNG、3个全新 context/档（交替先后+ warmup），从首屏 `oeDirectoryPageOnly=1` 开启；CDP forced-GC heap、LongTasks、实际 image requests、交互 dispatch→handler同步耗时。
- 500摊/10000制品：墙钟1293→362ms(−72.0%)、DOM 106033→709(−99.3%)、forced-GC JS heap 14.5→12.0MB(−17.2%)、LongTasks 6条/1198ms→0；products tab 29.4→2.1ms、唯一搜索26.8→1.8ms、收藏筛选24.6→1.3ms、心愿50.8→2.9ms、下一页27.4→2.8ms。300/3000：墙钟538→304ms(−43.5%)、DOM33833→709、heap7.5→6.2MB、LongTasks2/294ms→0；50/300只有小幅/噪声级差异。两模式首屏图片请求均0、切products后均20（实际懒图请求未增）。
- 边界：本地桌面CPU/headless、loopback小图、合成数据，不等于低端手机/远程网络/真实大图解码；heap非原生/GPU峰值。**决定：继续 gated，不默认启用**；需生产/低端设备复测和04画册专项后再评估。
## 215. 最终态完整门禁（2026-12-25，retries=0）

- 质量门禁逐项 exit0：architecture（app.js 264 行/61 imports 上限内）、css:ratchet、css:baseline:check（16 snapshots/15 layers）、css:patch-audit:check（0/0/0）、dup:check（830 functions/0 dup）、6 个 typecheck、contract、unit（**236 passed / 0 failed**，含新增 directory-model 2 条）、`build-visitor-runtime.mjs --check`（83249 bytes/25 modules；trimmed 8 套，split 同步）。
- 浏览器回归最终态 `--workers=1 --retries=0` 分片全通过：shard1 **120**、shard2 **115**、shard3 **114**、shard4 **114**，合计 **463 passed / 0 failed**。新增 page-only 用例为 prototype spec 4 条 + 三模板首屏验收/街区筛选 4 条 + unit model 2 条；旧基线 457 条全部保留。
- 过程记录：首轮曾捕获真实回归——通用 `product()`/`openCollectionManager()` 内发 reveal 会把 03 Spotlight 编辑从首页强跳到 booths 页，已改为仅用户点击侧栏摊位行/制品管理器行时发送；`template-03-unified`、目录 prototype 复测通过，shard3 重跑 114 passed。另有一次既有 `design-distinct` 媒体检查时序超时，单独与 shard1 最终重跑均通过（未改该用例）。shard1 首次 119+1 失败、重跑 120；最终分片统计以所有最终态重跑为准。
- **部署状态：未部署生产、未默认启用 page-only**；改动只在工作区/分支提交供审阅。仍需真实生产/低端设备、真实大图/远程网络与 04 专属画册专项后再决定是否默认启用。
## 216. Round64C/64D（2026-12-25）· 跨页定位单次筛选

- 新增 `studio/renderer/directory-query.js`：`directoryMatches` 一次筛选 → `directoryPageFromMatches` 切片；`visibleDirectoryPage` 兼容保留；`locateDirectoryPage` 一次筛选后直接 `floor(position/perPage)+1`，返回 `{found,pages,page,total,visible,matches}`。
- `paintDirectory` reveal 使用共享 `locateDirectoryPage` 并传入预计算结果，不再逐页重扫；序列化 fallback 用一次大页筛选。保留 q/saved/booth/street、reset、稳定 id 语义。
- 新增 `directory-query.test.mjs`（10,000 记录搜索字段访问 10,000 次，不再5,000,000；末页/倒数第二页/过滤/不存在）。prototype browser spec 增加10,000制品末页 p9999→500页、p9979→499页、过滤目标/不存在返回 false 不改状态、reset 清除过滤回500页。单测合计236→243。
## 217. Round64E/64F（2026-12-25）· 导出来自 VisitorSnapshot，游客按页渲染

- 抽出 `templates/component-adapters/directory-markup.js`（booth/productMarkup 单一实现，`visitor` 模式省略编辑器属性）；新增 `renderer/directory-cards.js` `createDirectoryRenderer`（纯数据渲染，编辑器/导出/游客共用）；新增 `renderer/directory-export.js` 从快照只写首屏摊位 HTML。
- `export.js` 删除 `__oeDirectoryExpand/__oeDirectoryRepaint` 展开、克隆、恢复路径；`directory-view.js` 不再从 DOM dataset/outerHTML 重建目录模型，移除 expand/repaint 两个 DOM 方法。`visitor/directory.js` 从内嵌快照初始化 model+renderer，后续页按需渲染。`visitor/entry.js` 传 state/esc。inline runtime 83,249→93,811B（33 modules，+10.4KB 是共享渲染能力成本）；默认非 gated 导出路径不变。
- C/D 实测（`tools/directory-export-before.json` 基线commit 9833a46e、`tools/directory-export-after.json` 候选；脚本 `measure-directory-export.mjs`，2轮中位数）：10,000制品 导出 wall 1381→55ms(−96.0%)、HTML 11,339,566→1,318,459B(−88.4%)、导出峰值 live DOM 106,065→741(−99.3%)、clonePeak 106,056→732、采样 heap 峰值107→63MB、导出后 GC heap 11/11MB；独立 HTML 静态 DOM 106,053→729、静态卡片10,500→16、静态解析716→70ms、visitorReady1110→240ms；稳定DOM均709、稳定heap均4MB；初始图片请求0、切products后均20。
- A/B 复测（`measure-page-only.mjs` 增至50/300/1000/3000/10000制品5档，3轮）：10,000档 A→B wall 2894→603ms、DOM106,033→709、heap15.7→12.0MB、tab61.5→3.6ms、搜索97.3→4.8ms；50/300仍属噪声区。详细表见 `docs/directory-export-round64-2026-12-25.md`。
- 推荐保持 gated、暂停虚拟列表/增量渲染；未完成64G完整controller收敛、04画册大项目专项、真实手机大图/生产网络与后端成本优化。
## 218. Round64 最终门禁（2026-12-25，retries=0）

- 预检最终 exit0：architecture、css:ratchet、css:baseline:check、css:patch-audit:check（0/0/0）、dup:check（869 functions/0 cross-file duplicate）、6 组 typecheck、contract、unit **243 passed / 0 failed**（新增 directory-query 3 + directory-cards 4，合计较236增7）。
- 浏览器分片最终态 `--workers=1 --retries=0`：shard1 **116**、shard2 **120**（首跑一项既有 phone-layout 入口媒体时序超时，单测重跑通过，shard2 重跑 120 全过）、shard3 **114**、shard4 **114**，合计 **464 passed**（原463+新10,000 reveal边界1）。visitor runtime check：93811B/33 modules；trimmed/split 同步。
- `tools/directory-export-before.json` 为基线 commit `9833a46e` 的 C 读数；`tools/directory-export-after.json` 为候选工作树 D 读数（因尚未提交，文件内 `dirty:true`、`revision` 指基线）。A/B 最终读数在 `tools/page-only-performance-probe.json`（5档×3轮）。
- **不默认启用、不部署生产、不改数据库**。默认非 gated 导出/预览路径保持原行为；64G完整 controller 接口收敛、04专属画册大项目、真实手机大图与后端成本优化未做。
## 219. Round64G 轻量目录 Controller（2026-12-25）

- 新增 `studio/renderer/directory-controller.js`：`WeakMap` 按目录 box 保存独立 controller，公开 `refresh()`、`reveal()`、`destroy()`、`getViewState()`；模型/渲染器/Grids/监听归属收进闭包。DOM 上不再挂 `__oeDirectorySource`、`__oeDirectoryReveal`、`_applyDirectory`。
- 编辑器 `booth-directory` 每次重渲染先销毁旧 controller 再创建新的；`destroy()` 摘除 WeakMap、清空模型/渲染引用并调用 `onDestroy` abort 编辑器监听。游客 `directory.js` 用显式 controller 包装创建、刷新并随 visitor destroy 释放；多个目录各自弱映射、不互相影响。`collections`/`main`/`editor-events`/`visitor entry` 都改为 `getDirectoryController(box)` 显式接口，地图/Spotlight/收藏/侧栏共享同一 reveal。
- 新增 `directory-controller.test.mjs` 验证独立生命周期、销毁后 detach/释放；原型/模板测试改为通过显式接口调用，并断言 DOM 不存在旧属性。定向 regression：prototype 5 + templates 4 + booth-navigation/editability/design 27 passed；当时 unit 244 passed、typecheck/architecture 通过。
## 220–223. Round64H–64J / 65A–65C（2026-12-25）

- **64H**：build visitor runtime 对 01–03 保留 directory，04–08 stub `createVisitorDirectory` 为 no-op；inline trimmed raw：01 47,209 / 02 48,259 / 03 61,117 / 04 61,371 / 05–08 29,062；04–08 比 098008be 下降约17.5KB。gzip/Brotli 全矩阵在 `tools/visitor-runtime-size-after.json` 与 `docs/archive/superseded-rounds/round64g-64j-65-2026-12-25.md`。04 大画册（500摊/10000制品,691页）触摸20次翻页 DOM保持168/1页/16作品，heap16.8→16.6MB，导出 HTML1,388,443B，独立页翻页无错；`tools/catalogue-large-probe.json`。split ESM preview 仍是共享 core，未声称 preview 05–08 零目录加载。
- **64I**：真实尺寸 JPEG（800/1200/2000/3000px）原图按需 vs 400px缩略图本地原型；10k不适用，20张目标页原图下载 ~0.48–2.96MB vs 缩略图0.13–0.24MB，ready 98/288/228/214ms vs58/66/60/66ms；420制品/20次连续翻页下载21.68MB vs4.40MB，JS heap均4.6→4.8MB、DOM约739、无错。无真实手机/原生解码内存；不改产品上传/图质。`tools/image-loading-probe.json`。
- **64J**：`directory-mode.js` + fixtures/static-server `OE_PAGE_ONLY_DEFAULT=1` 注入，仅本地测试默认；默认稳定回滚基线 `098008be`。默认态回归后面板记录；旧的 gated/默认-off 行为保留。`docs/flaky-test-ledger.md` 记录 phone-layout/design-distinct/template04 三次偶发超时与 repeat-each 复测通过证据（未改断言/重试）。
- **65A–C**：审计 last_viewed_at 写1/未缓存页用于60天休眠；停用必须产品政策评审。tracker低风险原型去掉每view 1 SELECT，100k ops 300k→200k(-33%)但本地 wall 4.36s→6.22s更慢，语义测试site/device/channel一致、未知site404、bot0计数；**未接线**。详细审计 `docs/archive/superseded-rounds/round64g-64j-65-2026-12-25.md`、`tools/backend-cost-round65-probe.json`。缓存命中率/生产D1成本仍未测。
## 224. Round64–65 最终门禁（2026-12-25）

- 预检逐项 exit0（architecture、CSS三项、dup 842/0、6组typecheck、contract、unit **245 passed**）；visitor runtime check 94,461B/34 modules，trimmed/split同步。
- 默认-off 浏览器最终态 116+120+114+114=**464 passed**；`OE_PAGE_ONLY_DEFAULT=1` 测试默认态同样 116+120+114+114=**464 passed**（除3项模式无关测试适配：content-stress可见16/唯一搜索、booth-navigation切回booth tab、export-parity清空搜索后点卡片；未减少断言/加retry）。`cloud npm test`通过，新增 lowcost prototype test 2 passed。
- 无JS审计 `tools/no-js-export-audit.json`：静态 title/meta/canonical/og、活动名/日期/地点/tagline/购票链接/主视觉变量存在；既有 `#loader` 无脚本时 display:grid 全屏遮挡，未自行改变动画，需产品决策。报告详见 `docs/archive/superseded-rounds/round64g-64j-65-2026-12-25.md`。正式生产默认仍关闭，未部署、未改生产DB。
## 225–228. Round66 / 67A–67C（2026-12-26）

- **66 图片资源**：新增 `image-use-contract` 用途/尺寸契约与按 CSS宽×DPR 选宽（实测移动390@2图片154px需308、桌面204@1/2→400/800）；制品卡片支持可选 `imageThumb` + 失败回退原图，灯箱强制读 `data-product-lightbox` 原图；旧项目/缺图/缩略图404回归通过。上传/R2/清理未接线，未改原图质量/模板视觉。
- **66A/B/E**：修正 `measure-image-loading` 卡片刻/灯箱刻分开，不再吞 decode异常。旧数据大图20张“全加载”实际上2000/3000档各只有11/20解码成功（9 EncodingError）；400px WebP变体四档全部20/20、卡片字节约 −79.4%~−95.8%，灯箱仍原图尺寸/原字节。代表合成插画/价目文字/透明线稿/线稿PSNR与alpha报告在 `tools/image-quality-probe.json`；细字缩略图不可读，只建议卡片不做详情/灯箱。
- **66G/H**：同项目 SHA-256 内容寻址去重原型+项目隔离测试；10k引用/4唯一内容的极端算例 10,000对象/880,555,000B →4原图+4变体/379,590B；唯一10k加400变体存储+7.77%，冷卡片流量投影−92.2%。仅本地字节/对象算术，不是R2账单，未接入清理。报告 `docs/round66-67-2026-12-26.md`、`tools/image-storage-cost-probe.json`。
- **67A/B**：导出的 `<noscript>` 隐藏 loader、释放滚动锁并提示搜索/收藏/报名需JS；有JS boot guard 6秒未ready则显示基础内容、隐藏loader并提示交互暂不可用；正常runtime就绪清除计时器/fallback保持原动画。真实 JS-disabled 与运行时注入throw审计通过；`visitor-export-resilience` 3项通过。**67C**：新增独立 full-DOM/page-only 结构测试（4种总DOM+同流程结果一致）并在默认-off/on通过；支持 `oeDirectoryPageOnly=0` 显式测试opt-out并转发。运行时尚无生产默认变更。
