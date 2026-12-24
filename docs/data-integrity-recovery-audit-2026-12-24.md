# DATA01–DATA15 数据完整性与恢复能力审计（2026-12-24）

性质：基于现有源码和本地测试名的覆盖审计，不是重新执行全部测试。
没有新增业务政策、没有改数据格式或生产数据库。

## 覆盖矩阵

| 编号 | 场景 | 现有证据 | 状态 |
|---|---|---|---|
| DATA01 | 编辑过程中突然关闭浏览器 | `draft-recovery.test.mjs`：较早 tab 不能清空更晚的本地保存；本地保存路径 | **部分覆盖**，缺真实进程强杀/断电演练 |
| DATA02 | 修改后立即刷新 | 编辑保存经 localStorage/IndexedDB；`cloud-sync.spec` 重载后草稿保留场景 | **部分覆盖**，无专门即时刷新时序测试 |
| DATA03 | 网络断开后继续编辑 | `cloud-sync.test` offline keeps revision/reconnect succeeds；signed-out local saves spec | 已有本地证据，非真实网络切换 |
| DATA04 | 两台电脑改同一项目 | `cloud-sync.spec` second device；`cloud-sync.test` stale device pauses；local conflict tests | 已有本地/双上下文证据，非真实多设备并发 |
| DATA05 | 两个标签页修改不同字段 | `draft-recovery` earlier tab cannot clear later save；`draft-merge` independent edits merge by field/id；cloud sync two-tabs scenario | 已有合并 unit/上下文测试 |
| DATA06 | 两个标签页修改相同字段 | `draft-merge` conflicting fields require a choice；`cloud-sync.test` conflict pauses not overwrite | 已有冲突保护 |
| DATA07 | 图片上传成功但项目保存失败 | `cloud/scripts/api-test.mjs` DATA07 test：上传201后陈旧 baseVersion 保存409，确认对象仍可读、project_media 注册保留、清理不会自动删除普通孤儿上传也没有误写引用 | **已有专项测试**（按当前安全保留政策；普通上传不因时间自动释出） |
| DATA08 | 项目保存成功但图片上传失败 | `image-upload-fallback.test.mjs`：cloud upload / ensure failure → local dataURL + 明确 toast，保留上传 context；成功上传不走 fallback | **已有函数级专项测试**；完整浏览器联动仍可作为流程演练 |
| DATA09 | 发布过程中继续修改 | `cloud` API suite concurrent publication/title-only edit tests；`cloud-sync` project local edits | **部分覆盖**，需完整发布+编辑并发演练 |
| DATA10 | 项目删除后恢复 | `admin-bin.spec` recycle restore；`trash then restore keeps a referenced draft image`；`cloud` soft-delete tests | 本地覆盖较强 |
| DATA11 | 恢复历史发布版本 | `cloud/scripts/api-test` publish versions/timeline/restore/trim tests | 已有本地 SQL 测试，未做真实 D1 回滚 |
| DATA12 | 浏览器本地数据被清空 | `project-backup.spec` export from IndexedDB/restore into fresh browser；云同步 second device | **部分覆盖**，缺服务端全量恢复演练 |
| DATA13 | 数据库恢复后图片引用完整 | `legacy page scan resumes after missing R2 content and skips completed empty pages`：删除 derived `indexed_pages/page_media` 后由 retained R2 pages 重建且引用图不被释放；document index stale-scan test protects concurrent reindex | **已有派生索引重建本地覆盖**；完整 D1 备份还原到 staging 后全量重索引仍待专项 |
| DATA14 | 旧项目导入最新版本 | `project-state-migration.test` legacy recover/no delete/repeatable；history-compat tests；creator-market migration tests | 已有本地覆盖 |
| DATA15 | 完整项目迁移其他账号/环境 | project backup JSON import to fresh browser；search/cloud account transfer not fully found | **部分覆盖**，跨账号环境迁移待专项 |

## 关键结论

- 冲突保护、字段 ID 合并、垃圾箱恢复、发布版本恢复、媒体引用生命周期都有真实代码+本地测试证据。
- 数据“丢失感知”和恢复的最后一公里仍缺真实演练：DATA07/08、DATA12/13、DATA15 是下一批最值得补的专项。
- 本轮没有新增自动删除、超时、锁定或重试政策。

## 47B 恢复基线实查

- Annotated tag `checkpoint-2026-12-24-r47a` 可被本地 clone 检出；
- 原工作树/tag/临时克隆三方 tree hash 一致：
  `18ec96553427c3c0d926f5bc8c62bdd07c52753c`
- 临时克隆包含 `studio/editor/inspectors/index.js`，检出后 `git status` 为空。
- 这只证明 Git 代码基线可恢复，不等于 D1/R2 生产数据恢复演练。
