# OnlyEvent 验收结果

> 当前权威清单之一 · 最后整理：2027-01-01 · **冻结基线 Worker `7.28.97` / Studio `8.54.97`**。
> 本文件只写实际做过的验证、环境和结果；未验证/不做项见[已接受限制](acceptance-accepted-limitations.md)，已确认行为见[产品决策](acceptance-product-decisions.md)。

## 冻结状态

- 运行时代码冻结提交：`68eaae2b`（studio/visitor inline guest link fix，最后部署 `.97`）。验收文档整理提交在其后，不改运行时代码。
- 线上 Worker version：`9e987e37-107c-4295-a4b0-06e34c2f4702`；回滚 `.96` `dd148d9c-6ce4-4419-bb0b-c631c8193685`；部署前D1备份 `d1-2027-01-01_173558.sql`。D1 schema required20/current20 ready。
- 线上入口：`https://onlyevent.cn` / `/admin/` / `/studio/` / `/preview`；test游客站 `https://test-20270101.onlyevent.cn/`。GitHub `preview/guide-sakura-access` 已与本地文档提交同步。
- 2027-01-01进入验收冻结：暂停集中修改和功能扩展，等待第一批真人测试反馈；不是停止服务。冻结后不把未验证项写成通过。
- 方法：安装版 Chrome + Playwright 真实 Chromium；真实test账号云端往返与匿名访客页；本地预览只用于不污染账号的模板/八模板测试。125/150缩放为CDP等效视口/DPR而非原生菜单zoom（限制清单已注明）。

## test账号 / 原件最终盘点（测试后清理）

- 云端 active **仅1个项目** `prj_448d530a9a4e4141bda5d14d83e6d0e3`；其它副本、导入恢复副本、带图副本均已永久清理，回收站空。
- 原件 `test验收-20270101-标题规则`：admin卡片已发布；公开站HTTP200；eventName `test验收活动-20270101`，projectName/brandName正确。
- 临时字段空：`heroImage`、`mobileHeroImage`、`venueMap.image`、`ticketUrl`、`tickets[0].image`、`guide.items[0].image` 均为`""`。
- booths6：原3（星屑工房/薄荷书室/白昼制品）+收集验收A（无号）、B（Z99，验收徽章¥25）、D（Z98，logo+制品图已发布）。
- 报名表0；观众问题enabled=false/items0；社团收集open=false，entries3均approved（D带logo+制品图，B/A无图）；旧报名/收集链接不可提交。
- 最后核对config version仍 `2027-01-01T09:10:25.435Z`，测试未改变最终业务数据。保留这些验收内容作为证据，未还原为空白正式项目。

## 实际验收结果（按业务域）

| 领域 | 已验证内容 | 证据入口 |
|---|---|---|
| 编辑器/模板基础 | 八模板桌面+手机加载、基本信息/活动标题/主视觉/项目品牌/活动日期等字段与画布同步；双端独立主图与恢复、三行标题继承/自定义/重置；多步撤销重做与分支；手机编辑/预览；键盘标题/上传。 | `acceptance-round1-templates.md`、`acceptance-round2-templates.md`、`acceptance-product-rules-077-078.md`、`acceptance-usability-076.md`、`acceptance-a11y-keyboard-upload.md`、`acceptance-multistep-undo-086.md` |
| 新建/保存/生命周期/发布 | test账号注册登录、新建、改名云同步、刷新/重开；手动进行中→自动；保存；草稿/已发布导出；更新网站重新发布；下线/恢复；公开站HTTP200、旧slug/错slug。 | `acceptance-test-account-lifecycle-078.md`、`acceptance-offline-save.md`、`acceptance-final-state-audit-089.md` |
| 复制/回收站/备份 | 复制项目/复制下一届流程；移入回收站→恢复；永久删除/清空；30天提示；备份JSON导出/导入恢复；项目列表并发/去重。 | `acceptance-recycle-bin-and-click-stats-086.md`、`acceptance-image-archive-084-086.md`、`acceptance-cloud-project-name-and-import-081-082.md` |
| 完整项目包与离线站 | 无图/1图/单项目2图/两项目共享2图导出→同context导入：manifest sha256、project.json字段、内嵌data→上传登记、云URL GET200 WebP；带图离线ZIP index/source/assets相对路径，file:// Chromium运行，0外网请求/0横向溢出。 | `acceptance-image-archive-084-086.md`、`acceptance-multi-image-archive-089.md`、`acceptance-multiproject-images-089.md`、`acceptance-offline-site-assets-089.md` |
| 报名/候补/图片 | 自定义报名表字段、匿名提交、后台查看、通过/拒绝/取消/恢复/删除记录/删除报名表；名额上限、候补、候补转通过、满额拒绝；报名图片转WebP、缩略图/导出链接；CSV。 | `acceptance-admin-forms-stats-083.md` |
| 观众问题/FAQ | 提问→回复→公开→FAQ显示→关闭/重开无需重发布→删除；最终入口关闭。 | `acceptance-admin-forms-stats-083.md` |
| 社团收集/审核/图片 | 开启→换链/关闭、旧链接失效；A/B/D提交、拒绝/恢复/删除、带摊位号、制品、logo与制品图、图片校验；审核通过写booth；公开站显示与更新；大图/坏PNG/伪图拦截与中文化。 | `acceptance-admin-forms-stats-083.md`、`acceptance-collect-images-and-republish-086.md`、`acceptance-corrupt-image-localization-090.md` |
| 统计/CSV | 普通UA访问PV、总访问；booth、product、ticket点击热度；重复导航；统计页与CSV导出包含各行。未验证跨日/重复点击更多边界。 | `acceptance-admin-forms-stats-083.md`、`acceptance-recycle-bin-and-click-stats-086.md`、`acceptance-ticket-click-heat-086.md` |
| 图片上传/裁剪/撤销 | 有效PNG/JPG/WebP/GIF各槽位上传裁剪；透明/超大/伪图；hero/map/guide/ticket item移除→撤销面板恢复；`.91–.92`直接更换、取消/失败/撤销；内容校验提示中文。 | `acceptance-image-uploads-more-slots.md`、`acceptance-image-upload-heroes-all.md`、`acceptance-image-remove-undo-087.md`、`acceptance-map-undo-088.md`、`acceptance-generic-image-inspector-undo-089.md`、`acceptance-image-direct-replace-092.md` |
| 八模板最终复核 | 8模板×desktop1366×768/mobile390×844=16页visitor ready/模板ID/docW=视口/实际横滚0/broken0/pageerror0；04场刊实际翻页；06内部滚动；08空日镜像。 | `acceptance-eight-templates-core-097.md` |

> 表中“已验证内容”是实际执行并留下结果的子集；不能外推为所有字段×所有模板×所有设备。未验证边界集中在限制清单。

## 八轮收尾（2027-01-01）逐轮结果

|轮次|任务|结果|版本/提交|
|---|---|---|---|
|1|已有图片直接更换、失败保留原图、撤销|完成。替换按钮/撤销/独立主图通过；发现`.91`上传失败回退dataURL污染hero→`.92`修为抛错中止、原图保留|`.91` `0f75d5dc`；`.92` `215c8d1c`；最终Worker version`8ba1f58c…`|
|2|重新裁切可行性|按约束结论：无原始图/裁剪几何，不新增永久原图存储，不提供重裁，只保留更换；清理测试hero并重新发布|无代码；`acceptance-image-recrop-decision-092.md`|
|3|02首屏轻量引导|完成。确认100svh全屏KV是设计；原生向下浏览按钮、最多42px事实栏露出、点击滚事实栏、首次滚动隐藏；桌面/手机真实visitor通过；其它模板无cue|`.93` `fd722e3b`，version`98749b16…`|
|4|01日期/DAY自动编号与placeholder|完成。normalize不写DAY1；空第1/2条DAY1/DAY2，填5月1日原样显示，清空回DAY1；`.94`发现placeholder残留旧日期→`.95`修；0pageerror，原件恢复|`.94` `28fd3ce1`；`.95` `9d2420bc`，version`050ddd47…`|
|5|本地预览路由|完成本地server `/preview`映射与302，HTTP/八模板浏览器/线上test预览均通过；无生产部署|`f38ed1b6`（仅本地工具）|
|6|1366×768、125%/150%等效缩放|发现严重缺陷`.95` Studio画布高0且inspector相对x-10→`.96`修CSS specificity；admin/Studio/公开站三档复测；公开站raw80px为clip装饰实际X0|`.96` `d6d216ab`，version`dd148d9c…`|
|7|八模板最终核心流程复核|16页smoke通过；发现05/06点击日程嘉宾名进入guests无返回→`.97` inline分支只滚首页嘉宾；本地+生产复测目标top0；补08镜像空日期回退|`.97` `68eaae2b`，version`9e987e37…`|
|8|四清单整理/冻结|本清单集+真人测试交接；运行时代码冻结`.97`|文档提交见Git历史；无新部署|

## 修复过的真实缺陷（已关闭）

- admin 报名/问题旧异步响应覆盖新项目（`.83`）。
- 带图完整包导入三层：模糊去重吞副本、sync未注入上传/内联dataURL存云端、CSP阻止dataURL fetch（`.84–.86`）。
- 撤销后hero/map/通用图片inspector陈旧，恢复云图但panel无控件（`.87–.89`）。
- 公共表单损坏图英文错误泄露，改中文且不伤有效上传（`.90`）。
- `.91` 替换上传失败变dataURL留坏值→`.92` 原图保留。
- `.94` placeholder清空后残留旧日期→`.95` 修正。
- `.95` ≤1180缩放宽Studio画布塌陷空白→`.96` CSS specificity。
- `.96` 05/06单页日程嘉宾链接进无返回guests→`.97` inline滚动修复。
- 更早的projectName被eventName覆盖/复制错名、保存刷新等修复见`acceptance-cloud-project-name-and-import-081-082.md`及各专题。所有已确认缺陷已修复；当前待修列表为空。

## 本次八轮最有力的实际数字（便于复核）

- `.92`上传abort回归：cloud hero/mobile URL与img缩略图全部保持原值，`sameHero=true/sameMobile=true`，不再写7,387字dataURL。
- `.93`真实visitor：桌面hero814/848（露34px）、cue99×44，点击scrollY814/facts top0/cue is-hidden，回顶仍hidden；手机hero760.312/792，点击scrollY760、overflow0，0pageerror。
- `.95`真实cloud raw清空：`["","", "DAY 1","DAY 1"]`，tabs `["DAY 1","DAY 2"]`，填`5月1日`后 `["5月1日","","DAY 1","DAY 1"]`，清空回DAY1；最终原件四DAY1恢复。
- `.96`生产Studio：125 frame566×464/inspector fixed x796w286h530；150 frame384×362/inspectorx614w286h428；overflowX0/pageerror0。修复前对应frame566×0、384×0。
- `.97`生产preview：05嘉宾点击 y3404→2502、target top0、pagehome；06 target top2105→0、pagehome，0pageerror。
- 八模板16初始页：docW=innerWidth、实际横向scrollX0、broken img0、pageerror0；唯一console404为本地favicon.ico。

## 证据索引/历史

- 快速入口：[四清单入口](acceptance-README.md) · [产品决策](acceptance-product-decisions.md) · [当前待修复](acceptance-open-issues.md) · [已接受限制](acceptance-accepted-limitations.md) · [真人测试交接](human-usability-test-handoff-097.md)。
- 本轮报告：`acceptance-image-direct-replace-092.md`、`acceptance-image-recrop-decision-092.md`、`acceptance-template02-scroll-cue-093.md`、`acceptance-schedule-day-fallback-095.md`、`acceptance-local-preview-route-095.md`、`acceptance-zoom-1366-096.md`、`acceptance-eight-templates-core-097.md`。
- 2027-01-01之前的逐轮账本/待决讨论已归档到 `docs/archive/acceptance-master-checklist-history-097.md`、`docs/archive/acceptance-pending-decisions-history-097.md`；旧编号不再作为当前待决。所有专题报告保留作证据。
