# Round84 后端可读性与复制写入整理

- `projects/lifecycle.js`：`duplicateProject` 入口拆为 `loadDuplicateSource`（权限+源读取）、`duplicatePlan`（名称/配置计划）、`insertProjectCopy`（项目/状态/媒体键原子 batch）、`rollbackProjectCopy`（失败回滚）；`openProject` 也拆成短行。对外 HTTP 响应、状态码与文案保持不变。
- `copyAssetResourcesForDuplicate` 仍只复制草稿实际引用的 Asset/Variant；源读取已是集合查询，`project_media` 媒体键写入改为单次 batch，减少逐键数据库往返。
- 仍未消除全部串行写：Asset/Variant 登记仍逐条调用 repository（未改为事务级批量/可恢复分段任务）；生产清理与 Asset 引用生命周期未统一，等后续专门处理。
