# Round81–83 资源一致性、流式归档与复制失败语义（2026-12-26）

范围：针对评审指出的 P0/P1 问题直接修改；未部署生产、未改生产数据、未启新策略。

## 统一媒体引用入口

- `cloud/src/media/keys.js` 成为统一解析模块：`parseMediaReference`、`collectMediaReferences`、`mediaKeysFromValue`、`rewriteMediaReferences`、`isMediaKey`；同时识别 `uploads/...` 与 `variants/...`、相对 `media/...`、协议相对/绝对 URL、query 保留。
- `asset-references.js` 字段扫描改名使用统一 `mediaKeysFromValue`；Asset 解析同时映射原图 key 与 `asset_variants.object_key`。
- `archive/site-archive.js` 的 key 收集/HTML 改写使用统一函数；`upload.js#serveMedia` 使用统一 `isMediaKey`。
- 影响：项目复制、发布/历史页面媒体索引、离线归档与清理看到相同的 variants key；旧媒体清理尚未与 Asset 引用生命周期统一，仍不会自动删除任何新对象。

## 大型离线网站：流式 ZIP

- 新 `cloud/src/archive/zip-stream.js`：pull-driven store ZIP 流，按需读取单个条目，仅当前对象字节驻留；central directory 只保存小元数据；消费端背压生效，cancel 触发 async iterator.return。
- `downloadSiteArchive` 改为流式响应：先只读 head（或轻量 get）预检缺失 key→409 `ARCHIVE_MEDIA_MISSING`；响应流中逐个 R2 GET/arrayBuffer、计算 SHA-256/CRC32、产出 `assets/...`，最后产出 `manifest.json` 与目录。不再创建全站素材数组或整 ZIP 单缓冲区。
- 完整性保留：manifest 有 entry/source/所有 assets 的 bytes+sha256；Python zipfile 对生成流做 `testzip()` 通过。
- 边界：流实现当前为 ZIP32，累计条目总长/偏移超过 4GiB−1 时明确抛 `ZIP64_REQUIRED` 并中断下载；**ZIP64 尚未实现**，大活动超过4GiB仍不受支持，需要在后续补 ZIP64/分卷/客户端方案。没有真实大站点压测；没有客户端取消 UI/进度条（浏览器取消会触发流取消）。`buildSiteArchive` 本地目录原语仍为内存/文件工具，HTTP 正式下载走流式。

## 项目复制一致性与范围

- `duplicateProject` 的 Asset 复制异常不再只 warning 后返回成功：返回500 `DUPLICATE_ASSET_COPY_FAILED`，并尽力删除刚创建的新项目（级联清掉元数据/引用），用户看到“复制未完成，请重试”。
- 资源读取先批量读源 assets/asset_variants；只复制当前草稿 `collectMediaFieldPaths(cfg)` 需要的原图/变体（历史版本独占、已替换未引用、未被草稿引用的图片不复制）。变体只复制被引用的 key。
- 仍保留共享 R2 对象 key（不复制字节），原项目/副本各自元数据独立；串行写入仍存在，未实现事务级可恢复分批复制/ZIP分布式重试，后续继续。

## 缩略图不可变地址与替换一致性

- `uploadAssetVariant` 对 WebP 内容计算 SHA-256，`variantVersion=h<16位>`，R2 key 改为 `variants/<project>/<asset>/<variantVersion>/w480.webp`；同尺寸不同字节得到新 URL/新版本，不覆盖旧不可变对象。`listAssetVariants` 按 updated_at/version 倒序，解析优先最新就绪版本。
- 裁剪制品主图时，无论存储返回对象还是字符串（本地/离线/云端失败），都设置/清空 `imageThumb`；旧云端缩略图不会留在新本地原图旁。lightbox 原图不变。

## 验证

- 全量 cloud `npm test`（API/migrations/self-test）通过；`typecheck:cloud`/`typecheck:editor` 通过。
- 全量 unit **286 passed**（离线归档/ZIP流/下载接口、媒体引用、不可变变体、项目复制选择性与失败回滚）。
- Python zipfile 检查流式 ZIP：UTF-8 中文 HTML/原图/变体路径列出正常，`testzip()` None。
- 未运行全量浏览器；新增改动集中在云端归档/资源服务与裁剪状态一行，不修改模板美术。

## 仍未完成（Round82–85）

- ZIP64/超大归档方案、真实大站点/中断/慢客户端压测、下载进度与异步任务；
- 项目复制串行写批量化和可恢复分批；已发布/历史引用的完整生命周期清理；
- 业务层/存储层继续重构（lifecycle/zip 可读性、统一错误响应）；
- 真实 staging、D1/R2恢复、成本、休眠/内容治理政策。

**后续更新（Round88）**：流式 ZIP 已追加 ZIP64 central extra/EOCD64/locator，累计偏移/条目数/中央目录超过32位边界自动切换 ZIP64；详见 `round86-90-architecture-freeze-2026-12-26.md`。单个条目仍需可放入内存（>4GiB 单对象返回 `ZIP64_REQUIRED`）。
