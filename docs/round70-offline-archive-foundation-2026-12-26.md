# Round70 离线网站归档基础（2026-12-26）

范围：新增正式归档原语并本地验证，**尚未接导出按钮/CLI打包/远端备份下载；不包含任何私有报名数据**。

## 正式模块

`cloud/src/archive/site-archive.js`：

- `buildSiteArchive({html,getObject})` 只接收**公开导出的 HTML** 与按引用读取的对象字节；不访问 DB/草稿/账号/报名表。
- 归档包含：
  - `index.html`：把活动 HTML 中 `/media/uploads/...`（含绝对 URL）改写为 `./assets/uploads/...`，保留内联 CSS/运行时，离线打开可按相对路径加载；
  - `source.html`：未经改写的公开导出原文用于追溯；
  - `assets/uploads/...`：公开 HTML 中 `mediaKeysFromValue` 引用的原始媒体字节；
  - `manifest`：格式版本、entry、每文件 bytes/sha256、mediaKey/contentType；缺任何引用对象时直接失败并列 missing，不生成“貌似成功但不完整”的备份。
- `verifySiteArchive(archive)` 重新计算大小/SHA-256，并报告缺失文件、被篡改文件、未列入 manifest 的额外文件。

## 验证

`quality/tests/offline-archive.test.mjs` 4项通过：

1. 公开 HTML/原图字节/相对路径/manifest/checksum 完整；
2. 缺失媒体明确失败；
3. 篡改字节与额外未登记文件被检出；
4. 归档仅取给定公开HTML及其引用媒体，不含密码/collectEntries/私有对象。

**边界**：这里是本地纯函数基础，未验证真实 R2 导出、ZIP/目录写入、跨环境恢复、离线浏览器实际打开、压缩包下载或 checksum 上链；`source.html` 可能含公开活动简介但不应含私有报告，导入源必须是正式公开导出物。下一步需接导出流程并以真实活动完整归档/恢复演练验证。
