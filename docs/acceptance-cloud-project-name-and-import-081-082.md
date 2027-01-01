# 全量验收续跑：云端 projectName 一致性、备份/完整包导入、复制、回收站

- 2027-01-01；起始线上 Worker `7.28.80` / Studio `8.54.80`；验收账号 `test`。
- 发现并修复：
  1. Worker 保存配置时 `projects.name = cfg.eventName`，每次云保存把独立 projectName 覆盖，重新登录后台列表变活动名。修复 `cloud/src/projects/config.js`：优先 `cfg.projectName||cfg.eventName||p.name`。提交 `aa00da41`，部署 `.81`。
  2. 云端复制 `duplicatePlan` 只改 eventName 没改 projectName；已同时设 `cfg.projectName=name`。见 `cloud/src/projects/lifecycle.js`。
  3. admin「复制」写本地副本 state 只改 eventName，没改 projectName；已同时 `projectName:name`。见 `admin/project-actions.js`。提交 `c9218923`，部署 `.82`。品牌名称仍保留源值（独立）。
- `.81` 最终由官方 `cloud/scripts/database.mjs release --apply` 成功部署（系统 Node 24.16.0 的 Windows libuv 断言多次打断 wrapper 的子步骤，换 bundled Node 24.22.3 后通过）；Worker version `6926ce36-aac3-4d20-bf13-1e84425b1149`、schema20 ready。`.82` 用 bundled Node PATH 正式 wrapper 部署成功（Worker `7.28.82`，health 与 `/studio/version.js` 核验）。
- D1 备份：`d1-2027-01-01_102952.sql`、`_103026.sql`、`_103101.sql`、`_103210.sql`、`_103511.sql`（最后为 .82 前）；均在系统备份目录，未提交。

## projectName 云端回归证据

- `.81` 后：原项目 `prj_448d…` 从 projectName=`test验收-20270101-标题规则` 经 UI 改为 `test验收-项目名独立验证` → `PUT /api/config` 200、已保存·云端已同步；后台卡片从 eventName 改显示独立项目名，eventName 仍=`test验收活动-20270101`。
- 用真实 admin 卡片「复制」：先产生本地副本 `oe-mycduwj4-9x0uv`，`201 POST /api/projects/prj_448d…/duplicate`。第一次脚本关闭太早，UI当时仍是本地ID；重开后服务端已有 `prj_e333aaac4f064a2fa30cf21ad8911d2f`，名称=`test验收-项目名独立验证 - 副本`。用全新登录并点后台「继续编辑」进入：eventName/projectName 均为副本名，heroTitle1–3 为空继承三行=`test验收 / -项目名独立 / 验证-副本`，brandName 仍是源 `test验收-20270101-标题规则`（品牌独立），0错误。
- 用 cookie 的 `ctx.request /api/config` 直查时三个 projectId 都返回同一项目，是测试方法没切换当前项目 cookie 的误读；用真实「继续编辑」确认正确。不能据该误读判数据串。
- `.82` 后在后台进入副本 `prj_e333…` 改 projectName 为 `test验收-副本独立项目名`、不改 eventName：云同步后重新登录服务器列表显示新项目名，eventName 仍=`test验收-项目名独立验证 - 副本`。确认服务端保存不再回退。

## 导入备份（JSON）真实 UI

- 浏览器文件选择 `#importProjectBackupBtn` → `#importProjectBackupFile` 上传发布后备份 JSON（18,663 bytes）。
- confirm：「从备份导入 1 个活动项目到当前浏览器？不会覆盖已有项目；重复 ID 将自动重命名。不包含发布记录的项目将作为草稿导入，不会自动连接或替换线上网站。」；alert：「已导入 1 个项目。请进入 Studio 核对页面数据。」
- 后台 1→2：原项目 `prj_448d…` 保留；新增本地 ID `oe-mycdhg5i-3f2m4`，名称同源。关闭前本地状态落 localStorage；重开后台后它自动 `201 POST /api/projects`、`PUT /api/config`，成为云端 `prj_df063814620a4428ace00bca4ad66b04`。本地ID→云端ID迁移后原项目和副本的 Studio 字段一致：eventName=`test验收活动-20270101`、projectName=`test验收-20270101-标题规则`、brandName 同名、三行继承正确。0 pageerror。
- 导入副本当前 admin 名仍 `test验收活动-20270101`（它未被再次开启/保存，保持旧服务端名）；打开它不会自动改服务器名；后续保存才会走 .81 修正。记录为观察，不是丢数据。

## 完整项目包（ZIP）真实 UI

- 后台「下载完整项目包」：`onlyevent-editable-projects-2027-01-01.zip`，19,209 bytes，签名50 4b 03 04。解压仅 `manifest.json` + `project.json`，不是独立静态网页包；manifest format=onlyevent-editable-project-archive/version1/records1/files含 project.json bytes18592及sha，project.json 为 onlyevent-project-backup，state含最新活动名。
- `#importEditableArchiveBtn`/`#importEditableArchiveFile` 真实上传该 ZIP：confirm 说明不覆盖已有项目、不恢复账号/发布凭证/私人报名资料、图片内嵌保存可在上传时重新登记；alert 显示恢复1个、0个图片资源已内嵌（本次源备份无图）。
- 导入后本地 `oe-myce0jl0-9sfi9`名=`test验收-20270101-标题规则`；reload 后自动 `201 POST /api/projects`+`PUT /api/config`，成为云端 `prj_67f2cb1fc3ae4197a47ac3a6a7f0339b`，名称正确（projectName）。
- 通过后台真正「继续编辑」打开该云端项目：eventName=`test验收活动-20270101`、projectName/brandName=`test验收-20270101-标题规则`、heroTitle1–3空继承、实际三行 `test验收 / 活动-202 / 70101`，`已保存`。恢复保真。未做带图片的完整包导入（本次备份0图）。

## 复制 / 回收站剩余验证

- 复制提交时已生成第三云端项目 `prj_e333…`；复制规则在 .81/.82 后：活动名+项目名均为源名追加 ` - 副本`，品牌保留源值，主视觉继承副本活动名。副本仅改 projectName 保存后云端仍独立，已验证。
- 回收站真实流程：用副本 `prj_e333…` 点 `.delete-project` → confirm「把 1 个活动移入回收站？\n30 天内可以恢复。」→ `200 DELETE /api/projects/prj_e333…`；活动2个、回收站显示1项/30天。回收站页显示恢复/永久删除/清空，选中 checkbox 后 `200 POST /api/projects/prj_e333…/restore`，宝箱清空、活动回3，卡片名 `test验收-副本独立项目名` 保持。未点永久删除/清空（不破坏测试项目）。0错误。
- 当前 test 账号有4个云端草稿：原件 `prj_448d…`（projectName现为test验收-项目名独立验证）、备份导入 `prj_df063…`、手动复制 `prj_e333…`、完整包导入 `prj_67f2…`。均为本次测试创建，尚未清理；原项目保留。

## 仍未完成

- 带图片的完整包内嵌/恢复；永久删除/自动到期清理；报名/统计/问卷/收集；离线网站归档下载；真实缩放/屏幕阅读器/真机等。全量验收尚未完成，目标保持 active。
