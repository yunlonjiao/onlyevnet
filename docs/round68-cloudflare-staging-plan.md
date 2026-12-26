# Round 68 独立 Cloudflare staging 准备方案（待审核，未执行）

状态：**只是方案与本地隔离模板**。没有创建资源、没有运行 wrangler deploy、没有部署或修改生产数据库/R2。本轮已补 `cloud/wrangler.staging.jsonc`（placeholder id）、`cloud/scripts/staging-preflight.mjs`、`cloud/staging/acceptance-matrix.json`；`provisioned:false` 时禁止按正式环境使用，真实 ST01–ST20 仍需授权与凭据。

## 1. 隔离原则

- 独立 Cloudflare account（优先）或至少独立 Worker/D1/R2/域名；不得把 staging 的 DB/SITES binding 指向当前生产 `convention-publisher-db` / `convention-publisher-sites`。
- Worker 名称 `onlyevent-staging`，域名 `https://*.staging.onlyevent.cn`（或独立 workers.dev），与生产 `onlyevent.cn` cookie/ServiceWorker/缓存完全隔离；`BASE_DOMAIN=staging.onlyevent.cn`，`ALLOWED_ORIGINS` 只列 staging 预览域。
- D1：新 database `onlyevent-staging-db`，迁移从仓库 `cloud/migrations` 重新完整执行，记录 migration版本与校验；R2：新 bucket `onlyevent-staging-sites`，不配置生产跨桶复制。建议 staging 单独分析/日志/预算告警。
- 独立 admin/organizer 测试账号与 token、独立会话密钥；禁止复用生产 token。使用合成活动、合成图片/小尺寸夹具。
- Cron 清理/休眠默认关闭或仅对隔离数据设受控测试窗口；不把自动删除/休眠政策改动带入 staging 试验。

## 2. 配置骨架（审核后另开操作，本轮不提交 secrets）

新 `cloud/wrangler.staging.jsonc`（或在部署流程生成）必须把 `name`、D1 `database_name/database_id`、R2 `bucket_name`、`BASE_DOMAIN`、`ALLOWED_ORIGINS`、Cron 全替换成 staging 值；建议从模板只读复制后人工 review，不直接 copy 生产 binding。敏感值用 `wrangler secret put`，不进仓库。

部署前门：`wrangler whoami`、当前账号ID、`wrangler d1 list`确认不带生产ID、`wrangler r2 bucket list`确认 staging bucket、diff 检查绑定名。部署后 smoke `/health`（若存在）、静态资源、注册/发布/访问/下线，任何步骤失败即停止，不触摸生产。

## 3. 测量矩阵

| 项目 | 方法 | 记录 |
|---|---|---|
| D1 read/write | staging request 外层带 request id；Cloudflare Analytics/D1 metrics 或由独立测试库批量脚本采样 | 每请求 SELECT/UPDATE/UPSERT 数、行读写、p50/p95、错误 |
| R2 GET/PUT | 独立 bucket访问日志/analytics；先按路径分类页面/图片 | 请求数、Class A/B 操作、字节、缓存命中 |
| 缓存命中 | 同 URL 冷/热各 N 次，改变 TTL/重新发布，记录 `cf-cache-status` | 命中率、stale、purge后过期 |
| Tracker | 同 staging site 1k/10k views，记录 D1 reads/writes 和 wall；保留原实现基准 | 不改统计口径，不默认换原型 |
| 并发 | 热点活动 100/1000 并发与普通活动混合，独立 staging 账号/限速设置 | D1 排队/错误/CPU、headline p95 |
| 发布/下线 | 发布→访问→再发布→下线→访问→取消下线 | 旧/新快照、缓存purge、历史版本引用与资源保留 |
| 恢复 | staging D1 导入备份 + R2 图片/页面副本到另一个测试 bucket | 校验数量/checksum、恢复时间、missing资产数 |

逻辑访问模型（不是账单）：每万/十万/百万访问的未缓存页面 SELECT/UPDATE、Tracker UPSERT、R2 GET 按每访问操作数相乘；必须用 staging 实际 cache/行数校准后再做成本结论。

## 4. 恢复演练顺序

1. 只在 staging 生成基准项目：草稿图、当前发布版、两个历史版本、回收站项目、共享引用图片、非引用孤儿图片。
2. 导出 staging D1 备份；R2 bucket 复制/下载原图、变体、页面快照并记录 manifest/checksum。
3. 清空独立恢复目标（不是 staging 源、更不是生产），按 migrations→D1 backup→R2 manifest 恢复，启动隔离 Worker或恢复脚本校验。
4. 检查：所有保留引用可访问、缺失清单为空、历史版本恢复可打开、回收站恢复、孤儿不误计入、缓存冷启动后正确。
5. 输出实际 RTO/RPO/修复动作；失败只留 staging 报告。

## 5. 阻断项

需要用户单独授权并提供独立 Cloudflare account/zone/staging域名与预算/告警政策；当前没有这些资源与权限，因此 Round68 仅是方案，未做真实 environment 验收。
