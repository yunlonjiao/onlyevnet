# OnlyEvent 当前环境状态（2026-12-27）

这是环境事实入口；`docs/round*` 和 `docs/archive/` 是历史记录，不应用作当前部署状态。

## Production（未由本轮修改）

- Worker：`convention-publisher`
- 域名：`onlyevent.cn`（`*.onlyevent.cn` 路由保留原配置）
- D1：`onlyevent-production-v1-db`（`02c24e77-38f7-4332-806e-8c386738d809`，schema 19）；R2：`onlyevent-production-v1-sites`
- 旧 v0 D1 `convention-publisher-db` 已导出备份，旧 R2 `convention-publisher-sites` 保留未删；新正式环境不再读取旧测试数据
- 已部署生产仍为整改前状态；新源码的 `page-only` 默认值已改为开启（见 `docs/v1-baseline/architecture.md`），尚未部署验证；`ASSET_REGISTRY` 未启用
- 本轮没有生产部署、迁移、数据/对象写入；自动删除/配额/休眠/收费未启用

## 独立 Staging（用户明确授权创建与验收，月度上限 ¥70）

- Worker：`onlyevent-staging`
  - `https://onlyevent-staging.onlyevents.workers.dev`
  - `https://staging.onlyevent.cn`
  - wildcard 访客站点：`https://<slug>.staging.onlyevent.cn`
  - 路由：`staging.onlyevent.cn/*`、`*.staging.onlyevent.cn/*` 指向 staging Worker
- D1：`onlyevent-staging-db`（APAC，ID `131863c3-8ab6-4661-9bab-0c8901a8944a`），15 个迁移已应用（含 0013/0014/0015）；0015 的 signup/collect requestId 部分表达式索引已在 staging 核对存在
- R2：`onlyevent-staging-sites`（APAC）
- DNS：`*.staging.onlyevent.cn` 为代理占位 A 记录，由 staging wildcard 路由接管
- Cron：`[]`
- 注意：Worker settings 中 `INACTIVE_DAYS=60` 是原配置变量；本轮没有启用自动休眠/清理，调度 cron 为空

### 真实 staging 已验收

- `/health`：version 7.27.0、mode online-saas、baseDomain staging.onlyevent.cn
- 账号注册、项目创建、配置保存读取、PNG 上传
- 发布 HTML、更新第二版、版本列表、在线回滚；浏览器在真实访客子域观察到原始版本恢复
- 访问统计：连续 30 天补零、PV 今日/近7天/累计、desktop 设备计数
- 报名：创建、公开读取、同键顺序重试去重、审核批准、满额后候补提交
- 征集：开启、公开读取、同键顺序重试去重、管理列表
- D1 隔离恢复：导出 SQL → 新临时 `onlyevent-staging-restore-drill` 导入 → 检查数据 → 删除临时库
- R2 恢复：删除测试对象 → 本地备份重新上传 → `/media/...` 取回 200 → SHA-256 一致
- Worker 回滚：回滚上一版本验证 → 重新部署当前版本；测试数据仍可读取

### Staging 未完成/限制

- Cloudflare 实际费用与预算告警未核实（无账单只读权限；部署不代表费用已验证）
- D1+Worker+R2 联合全平台恢复演练未做；只做了独立库和单对象恢复
- 多设备/多标签页压力、真实大活动并发、真实支付/票务未验收
- 真实手机/微信/QQ 未验收

## 开关与回退

- `page-only`：新源码默认开启（01/02/03 共享目录），保留 `oeDirectoryPageOnly=0` 与完整 DOM 临时回退；先 staging/真机验收再评审生产部署与旧分支删除
- `ASSET_REGISTRY`：默认关闭；如未来启用，先在 staging 迁移/回填/只读核对→事实上传与发布验收→再评审生产
- staging Worker 可用历史 Version 回滚；D1/R2 对象恢复需先恢复备份再校验
- 不要直接对非空现有库导入完整 dump；使用独立恢复库或可丢弃环境

## 源码与凭证

- 正式源码包用 `node scripts/package-source.mjs --out dist/onlyevent-source.zip` 白名单生成
- staging smoke 账号已删除；旧临时 `test-results/staging-*` 已清理；未发现这些文件被 Git 提交
- 交付包不含 `.git/`、`test-results/`、数据库备份、依赖、日志、生成前端

## 仍需产品决定（未启用）

- 长期保存 vs 60天休眠
- 自动图片清理、内容治理/举报、资源配额与上传限制、收费
