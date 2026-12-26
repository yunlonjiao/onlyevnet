# experiments/

这里存放**尚未接入产品**的原型、测量推导与候选实现。它们不是 `studio/` 或 `cloud/src/` 的依赖，也不会进入正式 Worker/visitor runtime 构建。

当前原型：

- `media/asset-model-prototype.js`：Asset/Variant/Reference 关系与生命周期模型，不写 D1/R2。
- `media/dedupe-prototype.js`：同项目 content-hash 去重计划，不写 R2。
- `media/image-thumbnail-prototype.js`：浏览器 canvas WebP 缩略图生成原型，不接上传。
- `backend/stats-lowcost-prototype.js`：Tracker 视图统计的低成本 SQL 原型，不接 Worker。

规则由 `quality/scripts/check-experiment-boundary.mjs`（`npm run boundary:check`）守卫：

- 正式源码 `studio/`、`cloud/src/`、`cloud/web/` 不得 import `experiments/`。
- 正式源码目录不得出现 `*-prototype.js`。
- 生成产物 `studio/visitor/visitor-runtime.generated.js` 与 `studio/visitor/generated/` 不得包含原型导出符号。
- `experiments/` 可以只读引用正式公共接口；转正时把实现迁入正式目录、删除对应原型并更新测试/报告。
- 历史 `docs/archive/` 中仍可能保留旧路径文本，仅作追溯，不代表当前依赖。
