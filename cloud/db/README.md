# OnlyEvent 数据库目录

## V1 正式基线（新库唯一入口）

- `migrations/0018_v1_baseline.sql`：冻结的首次建库基线，内部 `app_schema.version` 仍为 18。不能改它来加字段；以后变更只能新增 `0019+` 文件，并同步升 Worker 要求版本。当前已有 `0019_media_model_foundation.sql`（仅统一媒体模型的全局对象/多值引用基础表，marker 升为 19，不切回收）。
- `migrations/` 是正式目录唯一的 Wrangler `migrations_dir` 目标，但当前旧 production/staging 配置仍显式指向 v0 归档，避免把基线误应用到旧库。
- `wrangler.v1.example.jsonc` 是新候选配置模板：必须新建隔离 D1/R2、替换占位 `database_id`，工具永久拒绝旧 production/staging D1 ID 与旧 Worker 名称。

## 旧 v0 归档（只读取证）

- `legacy/v0/migrations/0001...0018` 原样保留；现有旧 D1 的发布配置仍指到这里，只为继续服务旧库。
- 不得把正式 `db/migrations` 指给旧库，也不得把旧迁移复制到正式目录；Wrangler 只按文件名成员判断，旧库会把新 baseline 当 pending。
- 旧库永远不会被自动盖章/升级成 V1。旧库与新库并行期间，两者分别使用自己的配置；切新库要显式新建、导入、校验与切换。

## 离线检查

在 `cloud` 目录：

```powershell
npm run db:schema:verify
```

只在本机 `node:sqlite` 执行：验证 frozen baseline 与归档 18 个迁移最终语义一致（38 表、37 索引、11 触发器、2 视图、marker 18、业务表为空）、完整性和外键，并确认重复执行基线会失败。不连接 Cloudflare。

## 新隔离库操作（全部需要操作员显式执行与授权）

1. 先备份旧库/R2 清单并按 `docs/v1-baseline/data-migration.md` 筛选价值数据。不要清空旧库。
2. 在有授权和预算确认后新建独立 D1/R2；复制 `wrangler.v1.example.jsonc` 为本地候选配置（如 `wrangler.v1.jsonc`），替换新 `database_id` 和实际 R2 绑定。工具不接受占位 ID。
3. 只读盘点：`npm run db:v1:inspect`。配置缺失/占位/旧 ID 会在任何远端调用前报错；只发送 `SELECT`。
4. 仅对已确认全新的空库显式初始化：`npm run db:v1:bootstrap`（内部调用 `--apply`，从冻结 baseline 起应用正式目录全部迁移，当前到 0019，不部署 Worker）。普通 release 对 `fresh` 也会拒绝。
5. 迁移价值数据、逐表核验后再考虑候选部署：`npm run db:v1:release`（仅 `managed-v1` 可继续；apply 后再次完整校验 schema，再部署候选配置）。该命令本轮未执行，实际使用前必须另获批准。

错误类别：`fresh`（仅允许 bootstrap）、`managed-v1`（可按正式增量发布）、`legacy-v0`（旧库，不自动升级）、`unmanaged-legacy`、`unknown-history`、`schema-drift`、`marker-mismatch`（全部停止并人工核对）。

当前旧库继续使用原有 `npm run db:inspect:*` / 发布门与归档 v0 配置；不要把 `db:v1:*` 指向它们。
