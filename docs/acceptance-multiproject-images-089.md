# 全量验收：多项目 + 图片完整包导出/导入恢复（.89）

- 2027-01-01；线上 Worker `7.28.89` / Studio `8.54.89`；test原件 `prj_448d…` 已发布。本轮无代码改动/无部署。
- 补组合边界：此前0.78多项目归档只有无图/1图、0.93单项目2图。本轮创建第二个带2图的副本，导出2记录+2唯一媒体归档并导入恢复。

## 创建第二个带图项目并导出

- admin原项目卡片点「复制」：云端创建副本 `prj_241ee610ed694a6484b14e88569b57b9`（name「test验收-20270101-标题规则 副本」）。异步脚本关闭略早，本地还留下pending `oe-mycjs63k-4p9me`；此后仅移除这个本地pending元数据并reload，admin从云端拉回`prj_241…`（2项目均可用）。该测试时序不是产品故障。
- 两项目均含原始D两张媒体（复制由 cloud duplicate 共享相同2个media key）。导出完整包：43,288 bytes。
- 解压清单：manifest/project.json（40,309 bytes、sha256 559bc872bb0de0d7…）+2张媒体WebP各520bytes（hash ffa0aafc… / 1b26cd8e…），逐项校验通过。
- manifest `records=2, version=1`；project.json record count2：
  - `prj_241…`副本：eventName/projectName均为副本名、booths6、引用2个collect媒体；
  - `prj_448…`原件：eventName test验收活动-20270101、projectName标题规则、booths6、引用同一2媒体。
  即**2条项目记录均引用2张图**，但归档只含2个唯一media文件（按key去重）。

## 真实导入（2项目、每项2图）

- 同一admin上传43,288-byte ZIP：confirm「从完整项目包导入 2 个可编辑项目？…」→ alert「已恢复 2 个项目（2 个图片资源已内嵌）…」；卡片2→4。
- reload后自动上传新云端项目2个：
  - `prj_d055e96bd8af480f8de028a431ea098a`（名称 test验收-20270101-标题规则）
  - `prj_c1c86029b3e1400bbde6b66d7960877f`（名称 ... 副本）
- 网络记录 **`201 POST /api/upload`×4**（每个恢复项目内两张内嵌data各上传一次），随后`PUT /api/config`。
- 等两新config拍照：`hasData:false`，无data:image残留。每个D booth图片：
  - d055: logo `…/ddce406d-9456-489d-9288-978e8e029ec8.webp`，product `…/c724c20b-fbe0-4a4f-a5e3-e026ad8de03f.webp`；eventName原活动。
  - c1c8: logo `…/58898d66-119e-49ac-989c-91011db9a689.webp`，product `…/fd3161a5-bbb6-4fe7-bbc6-7fbce929eebe.webp`；eventName副本名。
- 两项目各自logo/product均https、GET200 image/webp520；0 console warning/error、0 pageerror。
- 清理：将新导入2副本及先前复制副本 `prj_241…` 全部DELETE→purge200；active回1仅原件`prj_448…`；localStorage项目过滤回只原件。

## 收尾

- 测后原件再次因保存/测试时间戳显示「有未发布修改」；首次点发布未发请求，带dialog处理重试成功后 `200 PUT /api/sites/site_6626…`，卡回「已发布」（13:28）。云端/公开站一致；项目1，收集关门、无报名、问题关。
- 本轮已验证2项目×同2媒体的归档导出/导入/云上传，从"多项目多图"实际数据视角补齐；未验证每项目不同图片、更多记录/更多媒体、跨账号恢复、损坏/超大归档与安全限制。
