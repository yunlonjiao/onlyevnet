# Round69 Asset 资源管理起步（2026-12-26）

范围：仅新增可合并的正式表结构/仓储模块并在本地 fake D1 验证；**未对生产 D1 执行迁移，未接上传/删除/发布流程，未启用任何资源限制**。

## 正式数据基础

- `cloud/migrations/0013_assets.sql`（additive）与 `cloud/schema.sql` 同步增加：
  - `assets`：assetId、projectId、contentHash（同项目唯一）、originalKey、bytes、mime、width/height、status、variantVersion、createdAt；
  - `asset_variants`：assetId/width/format/variantVersion 主键、objectKey、bytes、status、时间；变体可缺失/失败而不影响原图；
  - `asset_references`：projectId + scope + scopeId + ownerType/ownerId/field → assetId，外键禁止引用不存在的资产；`ON DELETE RESTRICT` 防止被引用资产被直接删除。
- `cloud/src/media/assets.js` 是正式源码仓储层（不是 experiments）：
  - `createOrReuseAsset`：同项目相同内容复用已有资产，不同项目隔离；
  - `putAssetVariant` / `listAssetVariants`：显式记录待生成/就绪/失败状态；
  - `resolveAssetForUse`：仅 `ready` 变体返回派生 URL，否则回退原图；
  - `putAssetReference`：拒绝跨项目或不存在资产引用。
- 旧 `project_media/page_media/media_release/document_media` 清理链保持原样，本轮没有改变删除规则；新表尚未进入 Worker 路由或上传流程，没有数据回填。
- `cloud/src/media/asset-references.js`（追加）：`collectMediaFieldPaths` 递归扫描状态中的 `/media/uploads/...` 引用及字段路径（含 imageThumb）；`linkStateAssetReferences` 只登记已存在 Asset，对未登记 key 返回 unresolved，不自动删除旧引用。
- **受控上传接入（追加）**：`uploadImage` 在 `env.ASSET_REGISTRY === '1'` 时计算 SHA-256，若同项目已有同 hash Asset 则直接返回已有 URL（`deduped:true`，不再写新 R2 对象/project_media）；新内容保持原上传路径并登记 assets 行。**默认未设置该 flag，旧上传/清理路径行为不变**。`imageDigest` 已迁入正式 `assets.js`，`experiments/media/dedupe-prototype.js` 只再导出；正式源码未依赖 experiments。上传仍需先有 0013 迁移才能启用该 flag；未自动生成变体，未删除任何资源。
- **受控草稿引用回填（追加）**：`saveDraft/persistConfig` 在 `ASSET_REGISTRY === '1'` 且保存成功后调用 `linkStateAssetReferences`，将配置中已登记资产的字段路径写入 `asset_references(scope=draft,scopeId=current)`；未登记资产只返回 unresolved，不自动创建；旧引用不会自动删除。flag关闭时完全不执行，默认保存行为不变。当前仅草稿范围，发布/历史版本引用尚未同步，链式清理也未接入。

## 验证

- `quality/tests/assets-repository.test.mjs` 3 passed：同项目去重、跨项目隔离、变体pending回退原图、ready后返回变体、引用存在时数据库拒绝删除资产。
- `quality/tests/assets-references.test.mjs` 2 passed：字段路径/imageThumb递归提取、已知资产登记、缺失资产报告；仍未接上传/发布/清理调用方。
- **旧媒体迁移只读规划（追加）**：`cloud/src/media/asset-backfill.js` 的 `planLegacyAssetBackfill` 读取旧 `project_media` 与 R2 对象，计算 bytes/SHA-256，列出 registered / toRegister / duplicate-content / missing-object 计划；严格 dry-run，不写任何 D1/R2。`assets-backfill-plan.test.mjs` 验证不会修改 project_media，重复内容被识别而不是重复登记，缺失对象明确报告；最终 unit271、boundary971/0违规。
- **显式回填应用（追加）**：同一模块 `applyLegacyAssetBackfill` 仅供授权的本地/隔离数据集显式调用，只 `INSERT OR IGNORE` 新的 assets 元数据（width/height暂null），不修改 project_media/config_json/R2，不处理重复key的URL改写；重复执行幂等。测试确认首次创建1个Asset，第二次不新增，project_media与R2原对象不变。**没有 CLI/路由调用它，未应用于真实数据**。
- **发布历史版本引用（追加）**：发布替换页面时会归档旧 `site_versions`；在 `ASSET_REGISTRY==='1'` 时读取旧版本 HTML 中的媒体引用，登记到 `asset_references(scope='version',scopeId=versionId)`。仅在版本仍在历史保留窗口内登记，读取/回填失败只 warning 不影响发布。集成测试：首次发布含图片→改草稿移除→再次发布 v2→旧版本 scope=version 引用仍指向原 Asset。**manage/下线等其它归档入口尚未接；历史保留裁剪与新引用清理仍禁用。**
- **回滚归档版本引用（追加）**：`rollbackSite` 在正确提交回滚后，对归档的旧在线页面 HTML 登记 `scope='version'` 引用（仅 flag 开启、版本仍保留时；失败只 warning）。集成测试执行“发布含图 v1→发布 v2→回滚到v1→再回滚v2”，确认两个含图历史版本仍保有原 Asset 引用。**其余下线/暂停归档入口及历史裁剪清理仍未接。**
- **删除站点引用清理（追加）**：flag开启时 `deleteSite` 在同一 batch 中删除该站点的 published/version 引用（version scope 按 site_versions 子查询），不删除 assets 行；草稿引用随项目回收站保留。测试确认删站后该站点相关引用清零但 Asset 仍存在。**项目永久删除/历史裁剪/旧媒体清理与新引用表的资源回收尚未统一。**
- **历史裁剪引用清理（追加）**：flag开启时 `trimHistory` 在删除被裁剪 site_versions 的同一 batch 中清理对应 `scope='version'` 引用；保留窗口内版本的引用不动，assets/R2不删除。`assets-history-trim.test.mjs` 验证7个版本保留最新5个、只删v0/v1引用并保留v6引用与Asset。默认flag关闭时保持原清理语句，不访问新表。
- **项目级联验证（追加）**：`assets-project-cascade.test.mjs` 验证项目未删除时直接删 Asset 会被引用外键 RESTRICT 阻止；删除项目行时 SQLite 级联会同时删除其 asset_references 与 assets，无外键死锁。此为数据库层验证，真实回收站到期清理/旧媒体清理整合尚未在本轮执行。
- `quality/tests/assets-upload-integration.test.mjs` 1 passed：flag开启时同项目相同字节两次上传共享URL/assetId且R2/project_media各只新增一次，不同内容生成新Asset；flag关闭默认两次上传仍各自独立、assets表为空。
- 更新后的 upload integration test 还验证开启 flag 的草稿保存写入 `asset_references`，指向正确 uploaded asset 与 `booths.0.products.0.image` 字段；`cloud npm test`、`typecheck:cloud`、boundary、unit270通过。
- **受控发布引用（追加）**：`publish` 成功提交后在 `ASSET_REGISTRY==='1'` 时按发布时的 `project.config_json` 写入 `asset_references(scope='published',scopeId=siteId)`；失败只 warning 不影响已提交发布（后续可重试回填）。flag关闭默认流程不变。测试已验证发布后 published scope 引用指向 uploaded asset；**历史 site_versions/project version 的引用尚未建，引用清理仍禁用**。
- **同 scope 引用刷新（追加）**：新增 `replaceStateAssetReferences`，草稿保存/发布成功时在该 scope 内原子 batch：删除本 scope 旧字段引用→插入最新已登记引用；资产行与其它 scope 不删除。测试确认草稿删图后 draft引用归零、published引用仍在、assets不被删除；历史版本引用与资源回收仍未接。
- 更新 `cloud/schema.sql` 后 `cloud npm test`（含 migrations-test 校验 ordered migrations 与 fresh schema）全部通过。
- 之前 Round68 全部 Chromium 双模式回归 471+471、unit258、boundary0违规仍为基线；本轮新增迁移后只跑了上述资产测试和 cloud 全量套件，未重跑浏览器全量。

## 下一步（尚未完成）

- 上传端点接入内容hash/原图登记；单份480质量未通过前不自动持久化变体；
- 从项目草稿/发布快照/历史版本生成 asset_references，并保留旧媒体清理兼容；
- 资源回收仍只允许显式审核的流程；自动删除、配额、休眠等业务政策未启用；
- 独立 staging 上执行真实迁移、上传、历史恢复、去重、备份恢复演练需授权。
