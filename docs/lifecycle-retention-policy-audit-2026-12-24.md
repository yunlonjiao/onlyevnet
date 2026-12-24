# 53A · INACTIVE_DAYS=60 与历史活动网站保留政策审计（2026-12-24）

性质：源码/现有测试审计，未修改策略、未删除生产数据。

## 60 天休眠调用链

1. `cloud/wrangler.jsonc`: `INACTIVE_DAYS="60"`，cron `17 3 * * *`（每天一次）。
2. `cloud/src/cleanup.js#inactiveDays`: 读取 env，无效/非正数回退 60。
3. `cleanupInactiveSites` → `retireSites`：
   - 只选 `status='active'`，且 `COALESCE(last_viewed_at,updated_at,created_at) < 现在-60天` 的 sites；
   - 更新为 `status='inactive'`，写 `removed_at`, `updated_at`；
   - 若 `site_versions` 中不存在该 current page 的归档记录，则 `env.SITES.delete(current object_key)`；已有归档版本保留，图片资源不在此处删除。
4. `serveSlug`：inactive 直接返回 HTTP 410 “网站暂时下线”，不再读取 R2 页面。
5. 复访不能自动唤醒；inactive 仍不满足 active 条件。根据 publish 代码，owner 重新发布可把站点状态改回 active（真实 staging 未演练）。
6. 在线访问每次命中 Worker 页面路径会 `UPDATE sites SET last_viewed_at=now()`（是否因缓存不执行取决于边缘缓存）。

## 已确认影响

- 不依赖网站活动是否已经结束，只看最近访问/更新/创建时间；一场历史活动即使内容仍重要，在 60 天无访问后也会休眠。
- 二维码/旧链接不会 404，而是 410，并显示“主办方重新发布即可恢复”。
- 草稿项目不会因站点休眠被删；账号不因不登录被自动删。
- 仅当 current page 未归档时删除该 R2 HTML；site_versions 中的历史页面不在此逻辑中批量删除，图片删除走独立 media release。
- 旧的 slug 别名解析指向同一 site，因此也会得到 inactive 410 状态。

## 产品建议（待审核，不执行）

- 免费非商业平台宜区分“停止动态业务”与“删除静态档案”；建议活动结束后默认保留静态网站，而不是用60天未访问一刀切休眠。
- 若需要自动成本控制，建议先测量 R2 存储与访问成本，再考虑低频冷归档/仅压缩保存；是否取消60天休眠需产品决定。
- 历史网址应长期稳定：不把旧 slug 分配给无关活动；删除后仍应保留 tombstone/301/410 的明确规则。
- 复活动作应可恢复网站原HTML或从草稿重建，需真实 staging 演练并通知主办方。
- 不擅自把 INACTIVE_DAYS 改成更长/无限，也不自动回滚长休眠站点。

## 待补验证

- inactive → owner republish 恢复 active 的专项 API/browser 测试。
- 60/61 天边界与 INACTIVE_DAYS 无效值行为测试。
- 有 site_versions 时 current page 删除逻辑与历史图片保留的真实 R2 staging 测试。
- 长期保存成本（R2对象数、访问成本、历史版本增长）需生产/ staging 实测。
