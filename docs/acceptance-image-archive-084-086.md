# 全量验收：带图片完整项目包导出/导入恢复，及 `.84–.86` 三层缺陷修复

- 2027-01-01；线上由 Worker `7.28.83` 经 `.84`、`.85` 到 `.86`；账号 `test`；工作区 `C:\Users\32224\Documents\GitHub\onlyevnet`。
- 范围：为一个可丢弃云端副本 `prj_67f2cb1fc3ae4197a47ac3a6a7f0339b` 上传主图，导出完整项目包 ZIP，再导入验证恢复。此前 0.57–0.60 的“完整包”测试明确无图，本次补齐带图边界。
- 关键结论：ZIP 导出本身正确；第一次真实带图导入暴露了三个独立缺陷，分别由 `.84/.85/.86` 修复，最终在同一生产、同一归档上真实通过。

## 上传原图与导出 ZIP

- 在副本 `prj_67f2…` 的 Studio 打开「主视觉」→「主图（桌面）＋上传」，用真实 filechooser 选 2730-byte `oe-red.png`。出现真实裁切弹窗「选择图片的截取位置／首页主视觉」；第一次脚本没点「确定」所以未应用。重做点「确定」后出现 `201 POST /api/upload`、`200 PUT /api/config` 两次；面板显示「手机沿用桌面主图／主图（桌面）／移除」。保存状态「已保存 · 云端已同步」。
- 只等4秒/关闭上下文不足以算落库；最终等云 `GET /api/config` 返回 `heroImage=https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/6191d683-d078-4ad9-8cc1-299288c10037.webp`、`mobileHeroImage=""`、version变化后确认成功。早先一次未等云同步就关上下文导致云端仍空，未计为通过。
- 后台点 `#exportEditableArchiveBtn` 下载 `onlyevent-editable-projects-2027-01-01.zip`：79,610 bytes（无图版约19KB），magic 504b0304。ZIP内容：`manifest.json`、`project.json`（74,871 bytes、sha256 `3a6d0af2…`）、`media/uploads/usr_e836…/6191d683….webp`（3,492 bytes、sha256 `4d9f703b33833108c8db15d4abd41ed546e3c2ff4d59df159015fc892e97980e`）。
- manifest：`format=onlyevent-editable-project-archive, version=1, entry=project.json, records=4, privateDataIncluded=false, containsPublisherCredentials=false`；媒体项 bytes/sha256/contentType image/webp 与内嵌文件相符。project.json 含该副本 record 及相对 `media/uploads/usr_e836…/6191d683….webp` 引用。解压出的WebP头为 RIFF/WEBP。

## 缺陷1：`.84` 导入后被模糊去重吞掉

- 真实从后台 `#importEditableArchiveFile` 选上述ZIP：confirm「从完整项目包导入 4 个可编辑项目？…」→ alert「已恢复 4 个项目（1 个图片资源已内嵌）。请进入 Studio 核对内容，后续上传时会重新登记图片。」但 alert 后1.5秒 DOM仍4卡、localStorage `onlyevent-admin-projects-v1` 仍4条（原4）。
- 在页面挂钩 `localStorage.setItem` 追踪：导入先正确写8条，同一事件处理链里立即又写回4条。调用栈来自 `renderProjects`→`renderProjectList`；后者开头 `dedupeProjects` 把 `templateId+name+updatedAt` 当模糊重复键。新导入副本有不同稳定 ID，但保留原 name/updatedAt，被误判重复；随后 `writeProjects(unique)` 把8写回4。
- 历史提交 `026ae799` 曾用此模糊键兜底“云自动导入重复”。后续 `project-sync` 已用cloudProjectId/localProjectId稳定关联；且易变 metadata 可合法相同（导入同一副本/同批数据），按它删项目会丢真实用户副本。修复 `.84`：`admin/project-list.js` 只保留 `cloudProjectId / localProjectId / id` 三稳定键，移除 `n:` 模糊键。
- 部署 `.84`：提交 `5c725857`，Worker `7.28.84` / Studio `8.54.84`，Worker version `09344436-7312-49a9-9571-7eca618320a5`，回滚 `.83` `96a89f30-5ba1-4685-8c05-37c350a36855`，D1备份 `d1-2027-01-01_114234.sql`。
- 回归：在整页 `cloudImport=done` 后导入，alert后 localStorage/DOM立即8（4原+4新 `oe-…`）；同context reload后8，云自动创建4新项目，说明去重修复有效。

## 缺陷2：`.85` 同步未注入图片上传，内嵌 data URL 被直接保存云端

- `.84` 回归中，reload后新4项目创建为 `prj_…`，但含图项目云config的 `heroImage` 仍是 4,679字符 `data:image/webp;base64,…`，其余3个无图config正常。不是等待不足（数秒后复查仍inline）。
- 根因：`admin/project-sync.js` 的 `replaceInlineImages` 设计调用 `uploadImage({blob,projectId,filename:'migrated.webp'})`；但 `admin/app.js` 创建 `createProjectSync({…})` 时没有注入 `uploadImage`，默认null使函数直接原样返回。已有 `uploadCloudImage` from `studio/publisher.js` 会上传R2并返回绝对URL。
- 修复 `.85`：`admin/app.js` 导入 `uploadCloudImage`，在 `createProjectSync({…})` 注入 `uploadImage:uploadCloudImage`。部署提交 `5f840041`，Worker `7.28.85` / Studio `8.54.85`，Worker version `c7cc48bd-f187-40a7-896e-c5793ef3238c`，回滚 `.84` `09344436…`，D1备份 `d1-2027-01-01_114541.sql`。
- `.85` 首次现场回归又暴露第三层，见下。

## 缺陷3：`.86` `fetch(data:image…)` 被 admin CSP 阻断

- `.85` 再导入：3个无图项目正常config PUT；含图项目一直无config、无 `/api/upload`，最终卡片「尚未上传／重新上传」。等待90秒并查console发现：
  - `Fetch API cannot load data:image/webp;base64,…`
  - `Refused to connect … Content Security Policy directive: connect-src 'self' https: https://cloudflareinsights.com`
  - `[project-sync] upload failed oe-… TypeError: Failed to fetch` in replaceInlineImages
  - 重试点按钮alert「仍然上传失败：本地数据缺失…」是因为测试关闭浏览器后该草稿较大的state在IndexedDB丢失，属测试关闭后的次生现象；不是首错原因。
- 根因：`.85` 已注入上传函数，但 `replaceInlineImages` 先用 `fetch(value)` 把 data URL 变成 Blob；admin 的 CSP `connect-src` 不允许 `data:`，fetch 必抛错，所以永远到不了 `uploadCloudImage`。
- 修复 `.86`：`admin/project-sync.js` 增加 `inlineImageBlob(value)`，解析 `data:` MIME/base64（base64用atob转Uint8Array；非base64用decodeURIComponent）直接 new Blob，不产生网络请求；替换 fetch。`uploadImage`后置上传/URL替换逻辑不变。
- 部署提交 `cb08cf4b`，Worker `7.28.86` / Studio `8.54.86`，Worker version `a48e27d7-fe59-4f8f-a520-5185cfd81a22`，回滚 `.85` `c7cc48bd-f187-40a7-896e-c5793ef3238c`，D1备份 `d1-2027-01-01_120038.sql`。部署 wrapper/health/schema20全通过。

## `.86` 最终真实回归（同一带图归档）

- 先清理前几次失败导入的非原项目：DELETE→purge后 active恢复原4，state过滤回4；再导入同一79,610-byte ZIP。
- confirm/alert同上（恢复4项目、1图片内嵌）；导入后 localStorage项目数4→8、DOM8卡。同context reload后cards8/ls8。
- 自动上传响应：4× `201 POST /api/projects`、`201 POST /api/upload`×1、`200 PUT /api/config`×4；4个remote new最终 config 全部完整。
- 含图项目 `prj_bf17ed399cbb422184fabc8d1a84b21d` 的 `heroImage=https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/342ac2ca-b66d-424f-a348-1f3c3f9caa12.webp`（113字符，不是data:）。GET该URL：200 `image/webp` 3,492 bytes，sha256 `4d9f703b33833108c8db15d4abd41ed546e3c2ff4d59df159015fc892e97980e`，与归档内嵌图完全一致。
- 该恢复项目字段：eventName `test验收活动-20270101`，projectName/brandName `test验收-20270101-标题规则`，heroTitle1–3 `["","活动-202","70101"]`；projectName等未回退/丢。其余3个新项目也恢复各自eventName/projectName/brandName（其中副本项目eventName带“- 副本”、projectName独立）。console warning/error=0、pageerror=0（favicon404为普通静态资源，不影响）。
- 回归证据后已再次DELETE→purge这4个新remote副本；active回原4；临时media文件按统一清理宽限策略保留，后续可回收；state localStorage项目4。测试图片、ZIP、截图均在系统临时目录/备份目录，不入库。

## 覆盖边界与仍未完成

- 本次验证了ZIP单张WebP图片的导出/导入/自动重新上传/媒体可取回及数据哈希一致；未用多张图片/多项目多图压力包、未测GIF/PNG/JPEG变体内嵌、未测导入后重发布页面实际显示（只验证config/media/恢复）。未测被压缩的zip bomb等恶意包；未跑全自动套件（按仓库规范无需每次全跑）。
- 可复用经验：导入后的浏览器上下文必须保持到所有异步上传/保存完成；`storageState` 不携带 IndexedDB，大图项目草稿关闭浏览器后不可恢复（测试限制，不据此判产品坏）。生产只有页面刷新/重开才触发自动同步。
- 全量目标保持 active；其余未完成项见 master checklist/pending。
