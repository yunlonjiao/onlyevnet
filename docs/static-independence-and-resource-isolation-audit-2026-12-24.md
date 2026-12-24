# 56A/56B 静态网站独立性与活动间资源隔离审计（2026-12-24）

## 56A 游客静态网站独立性

已验证的部分：

- 已发布页面本体保存于 R2（`sites/<site>/<id>.html` 或 stage 对象），不依赖编辑器 DOM。
- 浏览路径只读发布快照；页面 HTML 内联完整 visitor runtime/CSS；不执行编辑器或登录逻辑。
- 无填报/统计的纯静态访问路径不依赖 D1 业务 config 查询以外的编辑器服务。

仍存在依赖：

- 请求仍先到同一个 Cloudflare Worker：`entry.js → serveSlug → D1 currentSite → R2 GET`。
- 页面响应缓存是 `s-maxage=15, stale-while-revalidate=15`；没有长期静态 CDN 直出或独立对象域名。
- `sites` D1 中 status/inactive 决定 410；60 天休眠规则可让静态页失效。
- R2 图片仍为平台 `/media/...`，离开平台/离线失效；tracker、报名、征集、提问等仍走 Worker+D1。
- 真正独立的只有“导出的 HTML + data URI 图片 + 本地静态服务器”，其中 R2 图片仍需完整归档。

## 56B 活动间资源隔离

所有活动共享同一个 Worker、D1、R2 和 `rate_limits`/统计表：

- 静态页面 URL 按 slug 区分，Cloudflare cache key 及 Worker host 按活动隔离；R2 页面对象按 site/page key 分离。
- tracker `site_stats/site_device_stats/site_channel_stats/site_click_stats` 按 site_id 分组；`projectStats` 查询也按 site_id。
- rate limit keys：登录/注册按 IP/账号，上传按 user id，collect image 按 IP+form project，signup 提交按 IP，feedback 按 user；project 创建/发布按 user。
- 没有 per-project D1/CPU/concurrency quota；大型活动 10,000 制品、大 HTML、大量图片或多访客同时请求都共享同一个 Worker/D1/R2 配额。
- HTML 同缓存命中的15秒窗口可减少 Worker，但每个 visitor tracker 仍会写 D1；一次热门站突发流量可能占用共用的 D1 写入配额。
- 单场活动的大统计查询、清理任务、媒体扫描、发布/历史裁剪在同一 Worker 资源池中运行；目前没有实测隔离边界或 noisy-neighbor 压测。

## 结论

“独立 HTML”目前更准确地说是独立于编辑器的发布快照，不是独立于平台运行时的静态站点。
同租户数据按 slug/site_id/key 逻辑隔离，但性能/配额层面没有硬隔离。

## 建议（未实施）

1. 先做真实/ staging 压测：一个热点活动 + 普通活动同时运行，观察 Worker时延、D1写入、tracker失败率。
2. 评估 tracker 降低写入频率/浏览器批量统计；先测主办方数据价值损失。
3. 评估公开页面更长CDN边缘缓存、静态对象域名、tracker独立异步路径；不要先微服务化。
4. 评估为大型活动提供更长的静态缓存与历史归档独立存储，所有政策/缓存时长改动先审核。
5. 保留现有共享基础设施，不无依据新增队列、Durable Objects 或付费服务。
