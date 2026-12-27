# OnlyEvent 四项后续交付证据（2026-12-27）

仅使用隔离 staging 做在线验证；没有部署生产、没有修改生产数据。最终 staging Worker 版本 `a4e20dc8-b2a9-4278-9fb5-3b57040fb549`（staging 已显式开启 `MEDIA_PRIVATE_DRAFTS=1`）。

## 1. SEC-01/02/03

- **SEC-01 已实现但未开启**：`MEDIA_PRIVATE_DRAFTS=1` 时，未发布媒体只允许已登录项目 owner/member；已发布 site 的 `page_media` 引用仍公开。`private,no-store` 仅用于草稿认证响应。单测 `media-private-drafts.test.mjs` 覆盖匿名404、无关账号404、成员200、发布后匿名200。
  - **真实 staging 已验证（2026-12-27）**：新上传但尚未发布的草稿图匿名 GET=404、无关账号 GET=404、所有者 Bearer GET=200 且 `cache-control: private,no-store`；发布到 active site 后被 page_media 引用，匿名 GET=200 且 `public,max-age=31536000,immutable`。证据 `staging-media-privacy.json`。flag 仅在 `wrangler.staging.jsonc` 开启，生产未部署。
  - **尚缺**：未在真实 staging 浏览器走完“编辑器显示草稿图/跨域 Pages 预览/保存后重载” UI 路径；本地代码通过同源 cookie/Bearer 模型，仍需产品浏览器验收。
- **SEC-02 已审核并更正**：复查表明 publish/update/rollback/delete 已经是 owner-only；协作者仅编辑配置/上传、查看版本元数据，未发现越权。报告已改为文案/角色矩阵改进，无需收紧权限。完整说明在 `docs/security-privacy-audit-2026-12-27.md`。未修改权限。
- **SEC-03**：新增 `scripts/encrypt-backup.mjs` AES-256-GCM 离线加密备份工具（口令只读环境变量、不落盘；scrypt盐、随机IV、认证加密、拒绝覆盖、篡改/错口令不产出明文）。已实测往返一致和篡改拒绝。它是手动离线工具，**不会自动导出/上传/删除备份**，实际 D1 导出仍需人工运行加密并保管口令、权限和保留期。

## 2. CSV 批量导入

代码提交 `35e28fe4`：

- 摊位集合：`批量导入摊位 CSV` + `下载模板`
- 单摊位制品管理：`批量导入 CSV` + `模板`
- 支持 UTF-8 BOM、逗号、双引号内的逗号和换行、双引号转义
- 中文或英文表头：摊位 `编号/街道/名称/分类/简介`；制品 `名称/标签/价格/说明`
- 导入前显示数量+最多8条样例；错误文件（缺名称列、空名称等）在改状态前整批拒绝
- 一次导入是一个检查点，可撤销；制品名称/标签/价格/说明保留
- **不处理图片批量上传/文件名匹配**，也不导入图片；摊位导入制品列表为空；仅当前摊位制品，不支持跨摊位一个 CSV；不提供 Excel .xlsx 解析（需另存 CSV）。
- 验证：`quality/tests/csv-batch-import.spec.mjs` **2 passed**；有效导入新增2制品，错误CSV不改变列表；`node --check`通过；全量单元 **299 passed**。

## 3. 真实断网 Service Worker

真实 staging 租户 URL（公开测试站点，独立测试账号创建，仅含一张封面图/文本）：
`https://review-offline-my57kjtd.staging.onlyevent.cn/`

验证步骤：Chromium 390×844 mobile 在线打开→`serviceWorker` ready + controller→缓存 `oe-visitor-v3`、`oe-visitor-images-v3`→`context.setOffline(true)`→`reload`。

观测：

- 在线：标题“分享与弱网验收”，1张图片，SW controller true，无 pageerror
- 离线 reload：仍显示活动标题/正文，**图片1张 naturalWidth>0**，controller true，缓存仍在，无失败页
- 证据：`staging-visitor-online-mobile.png`、`staging-visitor-offline-reload.png`、`staging-offline-observation.json`
- 说明：这是真实 staging 同步/离线浏览器网络模拟，不是实体手机或运营商弱网；仅验证首页+图片。没有测试场地图/收藏/心愿单/日程专有缓存、缓存淘汰、网络恢复提示；当前 SW 不缓存跨域/opaque图片且仅缓存导航 `/` 与图片请求，其他子页/JS依赖浏览器通常缓存。未新增 SW 代码，仅完成验收。

注意：首次 deploy 将 staging 的临时 wildcard route 覆盖掉了，导致新租户 URL 返回主站 admin；已把 `*.staging.onlyevent.cn/*` 持久加入 `cloud/wrangler.staging.jsonc` 并重新部署确认租户路由返回 staging 站点。生产 untouched。

## 4. 社交分享/默认封面/绝对 URL

- 默认封面回退：用户分享封面→heroImage→mobileHeroImage→当前模板 `admin/covers/template-01…08.png`
- 发布时 server 将 og:image、twitter:image、og:url、canonical 相对值改绝对；模板默认封面使用发布 API 的资产 origin（不落到访客子域不存在的 /admin 路径）
- 已添加 `og:site_name=OnlyEvent`、`twitter:card/title/description/image`
- 真实 staging HTML 文件 `staging-share.html` 实测：HTTP200，`og:site_name=OnlyEvent`，`og:image` 与 `twitter:image` 都为 `https://staging.onlyevent.cn/admin/covers/template-01.png`，canonical 为 `https://<slug>.staging.onlyevent.cn/`。
- 该发布探针用手写HTML+真实 Worker发布路径验证 meta 绝对化；产品导出器的默认/OG/Twitter meta 由 `production-features.spec.mjs` 6 passed兜底；**未在本轮完成实际模板浏览器点击发布到公网页面，也未调用微信/X/Twitter真实爬虫验证卡片渲染**。`og:url` 在该手写探针未设置，不能声称实测；生产未验证。

## 回归

- Cloud suite：通过
- Quality unit：299 passed
- `production-features.spec.mjs`：6 passed
- `csv-batch-import.spec.mjs`：2 passed
- `media-private-drafts.test.mjs`：1 passed
