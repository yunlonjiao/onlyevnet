# OnlyEvent 数据库目录

当前只有一条正式数据库线。

- `migrations/0018_v1_baseline.sql`：冻结的首次建库基线，内部 `app_schema.version` 为 18，不可修改。
- `migrations/0019_media_model_foundation.sql`：统一媒体模型增量，当前 Worker 要求版本 19。
- 以后只能追加 `0020+` 增量，并同步提升 Worker 要求版本。
- `wrangler.jsonc` 是唯一生产配置，绑定 `onlyevent-production-v1-db` 和 `onlyevent-production-v1-sites`，`migrations_dir=db/migrations`。

旧 0001–0018 历史迁移、旧发布门和旧 staging 配置已移出当前源码树，归档在
`Documents/OnlyEvent-archive/2026-12-28-v0-retired/`，并保留在 Git 历史；不再维护旧库升级或双轨配置。

## 命令

```powershell
npm run db:schema:verify   # 本地验证冻结初建基线，不连接 Cloudflare
npm run db:inspect         # 只读盘点当前生产 database
npm run deploy             # schema 发布门 + 部署（用户要求直接部署、不跑测试套件）
```

`deploy` 会读取实际 `sqlite_schema` 的完整规范化 SQL 与官方迁移重放比较，核对 `d1_migrations` 前缀与 `app_schema`。发现未知历史、结构漂移或 marker 不符就阻断，不自动修表或盖章。
