# 全量验收：回收站永久删除/清空、制品点击热度（.86）

- 2027-01-01；线上 Worker `7.28.86` / Studio `8.54.86`；test 账号。本轮无代码改动。
- 范围：此前只测试过移入回收站与恢复；本轮用可丢弃的旧导入副本验证 UI 永久删除/清空，并补统计 product 点击热度。回收站清理也减少测试副本到原项目+带图副本2个。

## UI 移入→永久删除（单卡）

- 目标：此前备份 JSON 导入产生的副本 `prj_df063814620a4428ace00bca4ad66b04`。
- admin 原项目卡片点「移入回收站」：confirm「把 1 个活动移入回收站？\n30 天内可以恢复。」→ `200 DELETE /api/projects/prj_df…`，项目卡4→3。
- 点侧栏「回收站」显示 `.bin-card` 1张：`已删除 / 还可恢复30天 / 综合活动站 / 删除了01/01 12:08`，按钮「恢复」「永久删除」。
- 点该卡「永久删除」：confirm「永久删除 1 个活动？图片也会一起删掉，无法恢复。」→ `200 DELETE /api/projects/prj_df…/purge`；回收站卡0，active=3。
- 对已purge ID请求 `GET /api/config?projectId=…`：404 `PROJECT_NOT_FOUND`「活动不存在」。0pageerror。证明永久删除不是仅移除本地卡。

## UI 清空回收站（批量）

- 目标：旧admin手动复制副本 `prj_e333aaac4f064a2fa30cf21ad8911d2f`（不是原件/带图副本）。
- 同法移入回收站：confirm「把 1 个活动移入回收站？\n30 天内可以恢复。」→200 DELETE，active3→2；回收站1卡。
- 点 `#binEmptyBtn`「清空回收站」：confirm「永久删除 1 个活动？图片也会一起删掉，无法恢复。」→ `200 DELETE …/purge`，bin cards0；active最终只剩 `prj_448d530a…`（原件）与 `prj_67f2cb1f…`（带图副本）。
- 0错误；操作确认文案与单卡purge相同（数量=回收站列表数）。自动到期/purgeExpiredTrash未做时间旅行或改服务端时间，仍不声称已验证；被拒确认取消操作也未另测。

## 制品点击热度（stats.clicks.product）

- 用普通 Chrome UA（避免 Headless UA被BOT_UA排除）打开已发布原站 `https://test-20270101.onlyevent.cn/`；跳过入场，点导航「摊位」。
- 点 `[data-directory-view-btn="products"]`切换到制品目录，页面出现6张制品卡（`[data-catalogue-product]`或`.directory-product-card`），第一张「新刊…¥45 现场首发 A01·星屑工房」。
- 实际点击「图片徽章」制品卡：`/api/track` 2次200（view + product click）。再GET `/api/projects/prj_448…/stats`：
  - clicks.booth：b1星屑工房 views1；collect-ce_4216…D views1（此前已点过D）。
  - **clicks.product：`{key:"oe-mych09ky-ji3cj",label:"图片徽章",views:1}`**
  - click.ticket：[]；total访问8（本轮新访问增加）。
- ticket 热度仍未造数：票务视图 `.ticket-purchase-link:visible` 为0（测试活动未填可用购票URL，没有可见购票链接）。产品/横幅/其它点击目标未造数。
- 跨日/跨月北京时间重置、搜索引擎/prefetch排除等都未时间旅行验证；此前Headless UA排除与xhs/wechat/direct-test渠道已测见083报告。
