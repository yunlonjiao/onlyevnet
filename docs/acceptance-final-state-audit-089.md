# 全量验收：最终账号/原件状态审计（.89）

- 2027-01-01；线上 Worker `7.28.89` / Studio `8.54.89`；test账号。多轮验收修复后的只读复核；本轮无代码改动/无部署。
- 云端 `/api/projects`：**仅1个项目** `prj_448d530a9a4e4141bda5d14d83e6d0e3`，名称 `test验收-20270101-标题规则`。其他验收副本/带图副本/临时导入副本已永久删除，回收站空（前轮）。
- admin卡片：已再次「更新网站」PUT200 后显示「已发布」，站点URL `https://test-20270101.onlyevent.cn`。

## 原件关键字段（GET /api/config）

- eventName `test验收活动-20270101`；projectName/brandName `test验收-20270101-标题规则`；version `2027-01-01T05:28:08.908Z`。
- 媒体/临时字段全部清空：heroImage=""、mobileHeroImage=""、venueMap.image=""、ticketUrl=""、tickets[0].image=""、guide.items[0].image=""。
- booths count=6：原3 `星屑工房` / `薄荷书室` / `白昼制品` + 收集验收 `全量验收社团` / `全量验收社团B`（Z99，product验收徽章¥25） / `全量验收社团D`（Z98，logo/制品图2张）。原收集A无摊位号、B/D有号。
- 这些内容为已发布验收数据，保留作证据；未还原为正式产品默认。最终状态不是空白正式项目。

## 功能开关/提交资料

- `/api/projects/prj_448…/signups`：forms=0（0个报名表）。
- `/api/projects/prj_448…/questions`：enabled=false，items=0（入口关）。
- `/api/projects/prj_448…/collect`：form.open=false；entries=3，均status approved：D（logo=true、productImg=true）、B、A（无logo/制品图）。关闭后不再接受新提交，已提交资料保留。
- 旧报名链接 `https://onlyevent.cn/signup/?t=ba7ab…` 和旧收集token `9fc97a…` 的HTTP壳返回200（SPA/静态页面）；前轮关闭收集/删除报名表实测分别显示「收集已结束」「报名链接无效/已删除后的空状态」，最终以 API forms0/openfalse为准。

## 公开站与检查边界

- GET `https://test-20270101.onlyevent.cn/` HTTP200，含01-ip-only模板HTML；本轮未重新做全站视觉巡检，已有0.80/0.95离线与published检查覆盖。
- 残留未测项仍见master checklist/pending（不能因最终状态干净而称全量完成）：真实手机/微信/屏幕阅读器、未来跨日/30天到期、损坏图/并发上传等未覆盖。全量目标保持 active。
