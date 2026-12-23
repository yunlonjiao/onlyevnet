# 架构美学专项 · 42A / 43A / 44A 审计

日期：2026-12-24。范围只读，未做批量重命名/合并/删除。

## 42A 无意义抽象与薄模块

- 41A 的零静态 inbound 不能判死：`studio-selection-inspectors.js` 与
  `studio-simple-inspectors.js` 是 `studio/editor/inspector-chunks.js` 中动态 chunk
  的 source；两个 `*-entry.js` 是 HTML 入口。
- `studio-constants.js` 有 app/boot/测试消费者；`studio-page-label.js` 有 app/canvas
  consumers；`studio-publish-record.js` 有 boot/publishing consumers，均为真实
  helper 或兼容 re-export，不因其 ≤10 行而合并。
- 多数薄文件是纯 HTML builder 或单一职责纯函数（如 `studio-format.js`、`studio-search-field.js`、
  `studio-collection.js`、`studio-state-paths.js`），有多个调用方，保留。
- `studio-selection-inspectors.js` 是 2 行 re-export，但属于兼容 chunk 入口；待
  inspector chunk build/引用迁移完成后才能判断能否移除，当前保留。
- 结论：本轮没有确认“应删除”的无意义文件；不按行数或重复度机械合并。下一次若做迁移，
  只迁一个高内聚组并保留兼容入口，避免破坏动态 chunk。

## 43A 防御性代码专项

- 空 catch 主要分三类：sessionStorage merge-base 的 best-effort（`draft-resolver.js`）、
  浏览器滚动/动画 API 的兼容保护（renderer）、数据库 JSON 读取损坏时回退空对象（cloud）。
  这些不是吞业务错误的证据；未删除。
- 服务端权限/数据完整性/缓存与媒体释放校验全部保留。之前已专门修复
  `cache.delete().catch(()=>{})`，说明不能机械保留吞错；此次只记录其余 catch 的语义分类。
- 编辑器/渲染器/visitor 现有 `setTimeout`/`setInterval` 调用约 34 处（静态计数），
  包含真实延迟与生命周期管理，未发现可无风险直接删除的通用超时，保留到消费者级复核。
- 默认值统一来源已有 project-state-contract / template defaults / visitor object contracts；
  本轮不新增默认值。

## 44A 编辑器业务数据流

当前主链路（静态核对）：

1. UI/事件处理调用 `projectStore.set(path,value)`（简单字段）、`projectStore.update(mutator)`（结构性修改）
   或具名业务命令/`replace`。
2. `projectStore` 的 `commit` 负责 `save()`；结构性修改还会发对应的 renderer message
   （`OE_REPLACE_STATE` / `OE_PATCH_FIELD`）并刷新内容计数。
3. `save()` 进入 `createDraftSession` 的本地保存/云同步 wire-up；editor 不直接持有 projectStore
   外的第二个状态副本而写业务字段。

统计：全 studio 手写源码中 `projectStore.update(` 8、`.commit(` 2、`.set(` 1、`.replace(` 1；
`studio/app.js` 对 `state.<field> =` 的直接赋值静态计数为 0。`save()` 在 app/editor 中出现
约 49 次，主要来自历史事件路径与 command commit，不能仅按数量判断重复保存；下一步应用
运行时事件计数验证一次修改的 save 次数，再决定是否合并保存。

## 后续

- 44B：用真实一次字段编辑测量 `save/send` 次数并定位重复保存；
- 45A：做项目领域术语映射表（暂不改公开 API/DB 字段）；
- 46A：文档入口分层与历史归档；
- 所有删除/合并均须由现有完整门禁证明，不新增防御性业务规则。
