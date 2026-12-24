# 54C 游客访问真实数据库读写/缓存路径测量（2026-12-24）

范围：本地 `node:sqlite` + 内存 R2 double，真实 Worker 代码路径；**不是生产 D1 计费测量**。
脚本：`cloud/scripts/measure-request-cost.mjs`
结果：`tools/visitor-request-cost-probe.json`

## 本地未缓存（Worker 收到请求）一次页面访问

- D1 SELECT **2**
  - 按 slug 查 site/status/object_key 及 active stage 子查询
  - 查 project 的 ask 动态组件 enabled 状态
- D1 UPDATE **1**
  - `UPDATE sites SET last_viewed_at=? WHERE id=?`
- R2 GET **1**（当前页；若 active stage 存在可能再 GET 一个 stage 对象）
- 响应 `cache-control: public, max-age=0, s-maxage=15, stale-while-revalidate=15`
- 本次测试无动态问答启用；有启用时可能增加对应渲染/查询工作

## 浏览器匿名统计请求 `POST /api/track`（view）

- D1 SELECT **1**（按 slug 查 site id）
- D1 写入批处理 **2 个 UPSERT**
  - `site_stats` 日访问
  - `site_device_stats` 设备日访问
- 若携带合法 channel，则可能再加一个 `site_channel_stats` UPSERT（本次未带）
- R2 GET **0**
- 此请求是 POST，不走页面 HTML 边缘缓存；即使 HTML 已边缘缓存，脚本仍可能触发这条 Worker 路径

## 千次访问的本地路径推算（非账单）

若 1,000 次 human view 且页面请求全部未命中边缘缓存、每次触发 tracker：

- 页面：2,000 SELECT、1,000 UPDATE、1,000 R2 GET
- tracker：1,000 SELECT、2,000 UPSERT
- 合计：**3,000 次 SELECT + 3,000 次写入（1 UPDATE + 2 UPSERT） + 1,000 R2 GET / 1,000 views**

若 HTML 页面全部命中边缘缓存，页面路径可以不在 Worker 执行，但 tracker 仍可能产生：

- **1,000 SELECT + 2,000 UPSERT / 1,000 views**

因此 `last_viewed_at` 更新与 tracker 的日统计写入是最值得继续测的生产成本点。
实际 Cloudflare 缓存命中率、bot/去重后计数、Worker 子请求计费和真实行扫描量本轮均未测。

## 建议（未实施）

- 先用 Cloudflare analytics/logpush 或 staging 计数测真实缓存命中率与每业务操作 D1 行读写。
- 再决定是否降低 `last_viewed_at` 更新频率（例如仅内存/边缘或每日一次），不要直接加队列。
- 统计可考虑客户端聚合或批量上报，但任何降频/合并必须先证明对主办方数据价值无损。
- 不在测量前改业务统计口径或限制访问。
