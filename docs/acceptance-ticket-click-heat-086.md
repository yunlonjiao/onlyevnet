# 全量验收：购票链接真实点击热度、临时URL设置/恢复与陈旧本地态冲突保护（.86）

- 2027-01-01；线上 Worker `7.28.86` / Studio `8.54.86`；test 账号原件 `prj_448d530…`（已发布）；本轮无代码改动/无新部署。
- 补上 stats.clicks.ticket 之前因ticketUrl为空而无法造数的缺口；测完把购票URL恢复为空并重新发布，公开站不再有可见购票链接；统计历史记录保留。

## 设置临时购票URL（Studio真实UI）

- admin进入原件Studio→`button[data-page-tool="ticketSettings"]`「购票平台」。inspector文字：票务／购票平台／自动保存／按钮文字／外部购票链接／打开购票平台↗。
- 输入：`#ticketLinkLabelInput`初始值「前往官方售票平台」；`#ticketUrlInput`初始空、type=url。
- 第一次尝试填 `https://onlyevent.cn/robots.txt?ticket-acceptance=1`：saveState变成「云端有更新，已暂停同步」，无PUT请求，云端ticketUrl仍空；没有强行覆盖云端。说明本地缓存版本过期时保存会暂停，冲突保护有效。
- 重新打开Studio后（显示「已保存」、ticketUrl空）再按干净加载重试：填同URL并blur→ `200 PUT /api/config`，saveState「已保存 · 云端已同步」，GET config ticketUrl等于临时URL，version更新。
- 点 `#publishBtn`→对话框primary「更新网站」→ `200 PUT /api/sites/site_6626dfc358444b97a840ce15a2a4ce67` 200，结果区原URL。
- 第一次清空尝试也遇过同样陈旧本地态冲突：input显示空但云端temp URL，save「云端有更新，已暂停同步」，无PUT。为避免破坏云端，改用认证API把当前云端config的ticketUrl清空（`PUT /api/config`200，version更新），清除/绕过陈旧本地草稿后从云端重新载入Studio：input空、saveState「已保存」、`#publishBtn`「更新网站」；再点发布 `200 PUT /api/sites/site_6626…`。公开站票务页 `.ticket-purchase-link:visible`由2变 **0**。恢复完成，未强推旧本地状态。

## 公开购票链接点击 → stats.clicks.ticket

- 普通 Chrome UA（避免Headless UA被BOT_UA排除）打开 `https://test-20270101.onlyevent.cn/`，跳过入场，导航「票务」。
- `.ticket-purchase-link:visible` 2个（同一购票URL的两个入口），文案「前往官方售票平台 ↗」，href=`https://onlyevent.cn/robots.txt?ticket-acceptance=1`，target=`_blank`。
- 实际点击一个链接：新标签打开该同源robots URL（ctx pages1→2），原页面 `/api/track` 发出view + ticket click两次POST，响应均200。请求postData浏览器未暴露为null，但stats服务端记账确认目标类型。
- GET `/api/projects/prj_448…/stats`：`clicks.ticket=[{key:"ticket",label:"前往官方售票平台 ↗",views:1}]`；total访问9；clicks.booth b1/D各1、clicks.product图片徽章1仍保留。购票链接点击热度已真实造数。

## 现有统计边界

- 已真实验证view/booth/product/ticket四类或类别（view在total，其他在clics），渠道xhs/wechat/direct-test/直接访问，设备desktop/mobile、tablet0历史。
- 未测跨日/跨月北京时间重置、prefetch/bot各类边界、重复点击同一目标>1的递增（本次仅views1）、购票链接ticket被删除后排名清理等。全量目标保持active。

## 统计报告CSV确认（同批追加）

- ticket点击热度造数后从后台「数据统计」选原项目刷新，页面「点击热度」显示「购票链接／前往官方售票平台 ↗／1 次」。
- 点下载统计报告保存临时CSV：包含行 `星屑工房,社团,1`、`全量验收社团D,社团,1`、`图片徽章,制品,1`、`前往官方售票平台 ↗,购票链接,1`；证明 booth/product/ticket 点击热度均进入导出报告。
- 同时GET cloud config确认 `ticketUrl=""`、`tickets[0].image=""`、`heroImage=""`、`venueMap.image=""`，临时美术测试状态均已回空；报表证据保存在系统临时/备份目录不入库。
