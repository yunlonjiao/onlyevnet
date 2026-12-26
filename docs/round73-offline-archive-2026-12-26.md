# Round73 主办方完整离线网站下载（2026-12-26）

状态：已接入正式后台 UI + 云端 API + ZIP；仅本地/Cloud fake tests 验证，**未部署生产**。

## 实际产品流程

1. 登录主办方后台，已发布项目卡片出现“下载离线网站”按钮。
2. 按钮调用 `studio/publisher.js#downloadCloudSiteArchive(projectId)`，带主办方 Bearer token 和项目 header，请求 `GET /api/projects/:id/archive`。
3. 云端校验登录用户可访问该项目，读取当前发布站点的公开 HTML 和其引用的 R2 原图，构建归档并返回 ZIP 附件。
4. 浏览器保存为 `onlyevent-offline-<slug>-<YYYY-MM-DD>.zip`。
5. ZIP 内包含：
   - `manifest.json`：格式/版本、`entry:index.html`、`source:source.html`、每文件 bytes/SHA-256；
   - `index.html`：媒体地址改为 `./assets/uploads/...`，供离线相对加载；
   - `source.html`：原始公开导出 HTML；
   - `assets/uploads/...`：被公开 HTML 引用的原始图片字节。
6. 只读公开站点 HTML 和引用媒体；不读草稿、密码、报名/征集私密数据；不依赖生产写入，不修改 R2/D1。无发布站点返回404“请先发布”；缺引用媒体返回409 `ARCHIVE_MEDIA_MISSING` 并列缺失 key，避免“貌似成功但不完整”。

## 修复的三个归档实现问题

- **空归档校验**：`verifySiteArchive` 现在要求 manifest 有非空文件列表、有效 `entry`/`source` 且对应文件字节存在；空 manifest 或缺失入口/源文件返回 `ok:false`。
- **相对媒体路径一致**：`archiveHtml` 与 key 提取规则统一支持 `media/uploads/...`、`/media/uploads/...`、协议相对 `//host/media/...`、绝对 https URL（含 query）；都重写到 `./assets/uploads/...` 并保留 query。
- **manifest 来源语义**：`entry` 固定本地入口 `index.html`，`source` 明确为原始 `source.html`，不再都指向 index；`sourceName` 记录原始公开导出名称。

## ZIP 实现

新增 `cloud/src/archive/zip.js`：无依赖 store-method ZIP，UTF-8 路径标志、CRC32、local/central headers/EOCD。Python `zipfile` 实测可列出 `manifest.json/index.html/source.html/assets/...` 且 `testzip()` 返回 None。当前按对象逐张读入后组装，大量原图的活动峰值内存需后续流式 ZIP/大小压测；本轮未声称无限规模安全。

## 验证

- `offline-archive.test.mjs` 6项（含相对路径、空校验、篡改、隐私）；
- `offline-archive-zip.test.mjs` 1项；
- `offline-archive-directory.test.mjs` 2项；
- `offline-archive-download.test.mjs` 2项：认证+已发布→200 ZIP、manifest/路径/原图存在；缺媒体→409+missing；未发布→404；匿名→401；
- `project-backup.spec.mjs` 7 passed（现有 JSON 项目备份/恢复回归）；
- Cloud `npm test` 全通过；boundary 973 production files / 0 violations；全量 unit **281 passed**。

## 仍未完成

- 未部署生产，未对真实 R2/真实活动完整下载并在离线浏览器打开验证；
- 仅当前/暂停的已发布站点归档，未把草稿预览打包入口接入后台；
- 项目备份已有 JSON（内容、成本、发布记录可选），本轮没有把图片二进制并入项目 JSON；图片+项目完整迁移仍是后续 Round76；
- 超大站点流式 ZIP、下载进度/取消、后台任务、ZIP 解压恢复 UI 仍待做；
- 标准 Zip 存储未压缩（图片已压缩）；HTML CSS 内联保留，但外部字体/第三方网络资源不抓取，只归档本站 `/media/uploads` 原图。
