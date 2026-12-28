# OnlyEvent 当前环境状态

## Production（唯一在线环境）

- Worker：`convention-publisher`
- 正式域名：`onlyevent.cn`，活动网站使用子域名 `*.onlyevent.cn`
- D1：`onlyevent-production-v1-db`（`02c24e77-38f7-4332-806e-8c386738d809`，schema 19）
- R2：`onlyevent-production-v1-sites`
- 2026-12-28 已从 V1 干净基线部署；当前生产包含 Cookie-only 会话、page-only 默认、V1 媒体影子引用与清理器
- 旧 v0 D1 已备份到 `Documents/OnlyEvent-backups/2026-12-28-pre-v1-production/`；旧 R2 `convention-publisher-sites` 保留但不再被 Worker 读取
- 旧 v0 迁移、v0 发布门、旧 staging 配置和补偿工具已移出当前源码树，归档在 `Documents/OnlyEvent-archive/2026-12-28-v0-retired/`；不再维护 v0/v1 双轨

## 已退役

- `staging.onlyevent.cn` / `onlyevent-staging` 配置不再位于当前源码，也不再作为发布目标
- 旧 staging D1/R2 如云端仍存在，只是待清理的测试资源，不是当前环境
- 旧 v0 发布路线（`release.mjs`、`db-preflight.mjs`、`staging-preflight.mjs`、`media-reconciliation.mjs`）已退役

## 当前部署与回退

- `cd cloud; npm run deploy`：直接执行 V1 schema 检查、增量迁移检查并部署 `convention-publisher`
- `npm run db:inspect`：只读检查生产 V1 schema/历史
- `npm run db:schema:verify`：本地校验冻结的 V1 初建基线
- Worker 可在 Cloudflare 使用历史 Version 回退；数据库不自动回滚。恢复必须先备份再在隔离库验证
- 不应对非空生产库执行 `schema.sql` 或手工写迁移历史

## 当前开关

- `page-only`：01/02/03 共享目录默认开启，显式 `oeDirectoryPageOnly=0` 仍可回退，完整 DOM 分支暂时保留
- `ASSET_REGISTRY`：默认关闭
- 未新增配额、收费、自动休眠或业务限制
