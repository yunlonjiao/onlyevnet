# 图片资源只读核对 CLI

在没有真实 Cloudflare 凭据时，可对导出的 D1 SQLite 快照运行：

```powershell
cd cloud
npm run media:audit -- --db <只读SQLite快照路径> --out audit.json
```

可选提供只读 R2 对象清单（JSON 数组）：每项可为对象 key 字符串，或 `{key,size}`；也接受 `{objects:[...]}`。

```powershell
npm run media:audit -- --db <快照路径> --r2-list r2-objects.json --out audit.json
```

脚本 `cloud/scripts/media-audit.mjs` 以 `readOnly:true` 打开 SQLite，不写入 D1/R2、不执行释放或删除。输出 JSON 包含：

- `counts`：assets/variants/references/project_media/page_media/document_media 数量
- `unregisteredLegacyKeys`：旧媒体索引出现但没有 Asset/Variant 记录
- `registeredKeysMissingLegacyIndex`：Asset/Variant 已登记但旧索引未列出（初版兼容差异）
- `sharedObjectKeys`：多个项目共同引用的 R2 对象 key（复制后共享关系）
- `historyOnlyReferences`：只在 version scope 被引用的 Asset
- `orphanCandidates`：没有 Asset 引用且旧索引也无引用的可疑候选（不是删除指令）
- `missingReferences`：引用指向不存在 Asset 的记录
- `estimatedReleaseBytes`：孤候选原图+变体名义大小，仅预览参考
- `unavailable`：明确说明 R2 对象存在性/缺失对象无法从 SQLite 判断，需另做只读 R2 清单核对
- 提供 `--r2-list` 时追加：
  - `missingObjects`：DB 旧/新索引/Asset/Variant 中提到但 R2 清单没有
  - `unregisteredObjects`：R2 清单存在但 DB 没有任何索引/登记
  - `uncertainCandidates`：孤立候选中 R2 清单未找到的对象（不计入释放空间）
  - `estimatedReleaseBytes`：按唯一 object key 去重；同一共享对象多项目/多资产行不重复计入；有R2清单时用清单size且仅统计清单中存在的候选；无清单时用DB最大size估算

**边界**：仅本地快照/清单分析，不连接真实 D1/R2；R2 清单需维护者自行从只读列举导出，不自动调用云 API。候选可能因未迁移历史引用/跨结构差异而误报，必须人工审核；自动删除继续关闭。读取历史 `document_media` 仅用于旧引用判断，不解读正文。
