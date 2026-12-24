# 54D R2 存储与重复图片成本分析（2026-12-24）

性质：本地 R2 double 探针 + 源码审查，不等于真实 Cloudflare 账单。
脚本：`cloud/scripts/measure-r2-duplication.mjs`（`npm run measure:r2-duplication --prefix cloud`）
结果：`tools/r2-duplication-probe.json`

## 已确认行为

- `cloud/src/media/upload.js` 的对象键为
  `uploads/<userId>/<randomUUID>.<ext>`，没有内容哈希去重。
- 本地探针连续上传 3 次完全相同的 10 字节 GIF：3 个 201、3 个不同 URL、
  R2 uploads 对象 0 → 3，新增 30 字节。说明重复上传会产生多份对象。
- `cloud/src/forms/collect.js` 的投稿图片键同样使用 randomUUID。
- 发布 7 次完全相同的 62 字节 HTML：R2 sites 对象 **6 个**（current + 5 个历史版本），
  共 **372 字节**；`site_versions` 保留 5 条。历史版本上限为 5，且相同 HTML 不去重。
- 客户端 `studio-cropped-image.js` 只对大于 600KB 的 blob 尝试转为最多 2400px 的 WebP；
  小于等于 600KB 原样上传。裁剪器本身可能输出 WebP；没有在服务端看到通用缩略图生成。
- 图片被项目/页面/历史版本/收集记录引用时，media release 会保留；旧版本删除或引用消失后
  才进入待释放/宽限期。相关本地测试已有覆盖。

## 成本含义

- 重复上传同一图片会线性增加 R2 存储与后续对象操作；当前没有内容去重。
- 每次发布都会新建页面对象，即使 HTML 完全相同；历史最多保留 5 个旧版本，
  所以最多约为 current + 5 个页面的存储。
- 图片不随发布复制，只有新上传/转码/临时 recycle copy 才新增对象；但旧版本引用会延长保留。
- 大图、列表缩略图、移动端加载和带宽成本的真实规模仍取决于实际用户上传内容；
  当前没有生产上传样本统计。

## 建议（未实施，须产品审核）

1. 先在生产/ staging 统计重复上传比例、对象大小分布、每次发布新增字节、历史引用图片量。
2. 若重复率高，可设计按内容哈希的对象去重，但必须同时改引用计数/释放语义，不能直接删对象。
3. 可在上传入口提供服务端图片变体/缩略图，但会新增存储与处理成本，需先测量收益。
4. 不需要擅自限制上传大小、自动降清晰度或删除旧版本图片。
5. 对重复发布可评估相同 HTML/content hash 复用 current 对象，但历史/回滚与缓存失效语义需同步设计。
