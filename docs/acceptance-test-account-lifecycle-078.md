# 生产测试账号验收：登录、云端保存、生命周期、发布下线与导出

- 日期：2027-01-01；环境：`https://onlyevent.cn`，线上 Worker `7.28.78` / Studio `8.54.78+fb1f820f258d`。
- 账号：`test`（登录密码未写入本报告）。从登录态/`/api/me` 确认当前主办方 test；开始验收时 0 项目。
- 验收项目：`test验收-20270101-标题规则`，projectId `prj_448d530a9a4e4141bda5d14d83e6d0e3`，模板 `01-ip-only`。
- 未改任何源代码/数据库 schema；本轮仅通过生产后台/Studio 的正式 UI 操作 test 账号测试数据，并写本记录。

## 创建与云端保存

- 登录后后台 `/api/me`、`/api/projects`、`/api/overview` 均 200；「新建活动 → 综合活动站 → 使用此模板」打开命名对话框，确认后后台出现 1 个项目，状态草稿。第一次提交的页面导航因 onlyevent 页面 load 超时未返回，经重新读取后台发现项目已创建，未重复创建。
- 后台项目卡片给出 `继续编辑`；Studio URL 形如 `/studio/?template=01-ip-only&project=prj_448d…`。实际导航后地址被应用规范化，`#saveState=已保存`、`#canvas/#liveFrame` 存在、无 pageerror。
- 在「基本信息」改活动名称为 `test验收活动-20270101`、项目名称为 `test验收-20270101-标题规则`，页面显示 `已保存`，等待后显示 `已保存 · 云端已同步`；网络记录有 `200 PUT /api/config`，0 页面错误。
- 新建一个只带登录态的新浏览器上下文（storageState 仅 session cookie、云会话、后台项目列表元数据；不携带 IndexedDB 项目正文），重新打开同项目：前端重新请求 `200 GET /api/config`，读回的 eventName=`test验收活动-20270101`、projectName=`test验收-20270101-标题规则`、brandName=`test验收-20270101-标题规则`；01 三行显示 `test验收 / 活动-202 / 70101`，项目显示为改名后的名称。确认不是本地缓存假通过。
- 测试项目写入完成后的活动名与项目名已保留在云端；备份 file `state.eventName/state.projectName` 与上面一致。

## 生命周期

- Studio 中打开「活动状态」检查器，初始为自动判断，编辑预览徽标「活动未开始」。
- 点击「手动 · 进行中」：检查器 active=「手动 · 进行中 强制显示进行中状态」，编辑预览徽标=`活动进行中 · 查看当天日程`；等待后显示 `已保存 · 云端已同步`，发出 `200 PUT /api/config`。
- 全新上下文重开：active 仍为「手动 · 进行中 强制显示进行中状态」，徽标仍为 `活动进行中 · 查看当天日程`，说明状态已跨上下文从云端读回。
- 随后点击「自动判断」恢复，检查器 active=自动判断、云同步成功，0 errors。公开游客站最终显示由日期自动判断的「活动未开始」。
- 发布后备份里的 `state.eventStatusMode=auto`；其旧 eventStatus 值仍为 live，但公开站按自动判断展示未开始。这里只记录实际备份值，不把它宣称为手动状态。

## 发布 / 公开访问 / 下线

- 点击 Studio「发布网站」：对话框建议 slug `test-20270101`，分享标题默认继承 `test验收活动-20270101`，发布前提示缺主图/票务链接/场地图/指南占位等不阻断项。
- 点击最终「发布网站」：Studio 收到 `201 POST /api/sites`，对话框显示「线上网站 https://test-20270101.onlyevent.cn」，顶部按钮变「更新网站」；之后 admin 显示 1 活动 / 已发布 1。
- 公开站 HTTPS 200（约 225KB HTML），包含 `test验收活动-20270101`、三行 `test验收 / 活动-202 / 70101` 和 `活动未开始`。
- 真实 Chromium（无登录态）：1440 与 390 两个视口均 HTTP200、0 console/pageerror、document scrollWidth=clientWidth（1440/1440、390/390）；页面 title=`test验收活动-20270101`，三行文字与默认自动状态正确。
- 验收后通过 admin「下线网站」：确认框说明下线后公开链接不可访问、项目内容仍保留；确认后 API `200 DELETE /api/sites/site_08e567f91f9148daa54075d4abd2d271`，admin 变回 1 活动 / 已发布 0，卡片状态「草稿 / 尚未发布游客网站」，游客 URL 实测 404。
- 测试项目保留在 test 账号（未移入回收站、未删除），当前为下线草稿，供查看；避免留下公开测试站。

## 导出备份

- 默认 `包含发布记录` 未勾选，导出下载 `onlyevent-projects-2027-01-01.json`（18,595 bytes），kind=`onlyevent-project-backup`、version=1、records=1、containsPublisherCredentials=false；record `project.id=prj_448d…`、name 正确、templateId=01-ip-only、status=draft，state 有 49 个字段，`state.eventName=test验收活动-20270101`、`state.projectName=test验收-20270101-标题规则`。
- 发布后再导出 `test-account-verify-20270101-after-publish.json`（18,663 bytes，位于系统备份目录，不提交仓库）：records=1、project.status=published、state 名称/项目名仍是新值，发布后的活动在备份里可识别。默认不含发布凭据，record 没有发布记录对象。
- 没有把导出文件/账号 Cookie/密码/登录态提交到仓库；仅写验收说明。

## 仍未验证（不宣称）

- 导入备份/恢复、完整项目 ZIP 导入导出、回收站恢复、复制下一届、报名/统计/观众问题/社团收集、多角色协作、双标签页/跨设备冲突、定时发布等仍不在本次验证范围。
- 未测试真实游客报名提交或支付；测试站已下线，当前公开 URL 404。
