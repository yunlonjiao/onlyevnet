# 全量验收：含收集图片的离线网站归档 file:// 独立运行（.89）

- 2027-01-01；线上 Worker `7.28.89` / Studio `8.54.89`；test账号仅原件 `prj_448d…`。本轮无代码改动。
- 0.66之前只验证了无图离线包；本轮当前已发布站含收集D两张媒体，补测离线包是否能携带assets并独立显示。

## 后台下载离线网站ZIP

- admin原项目卡片点「下载离线网站」→临时备份 `offline-with-collect-onlyevent-offline-test-20270101-2027-01-01.zip`：458,217 bytes，magic504b0304。
- ZIP列：`index.html`、`source.html`、`manifest.json`、`assets/uploads/collect/prj_448…/cdb6a311….webp`（D logo，520bytes）、`assets/uploads/collect/prj_448…/d1aee8fc….webp`（D制品图，520bytes）。
- manifest：format onlyevent-offline-archive/version1/entry index.html/source source.html/sourceName public-site-test-20270101.html；4个files逐项字节与sha256实算均匹配：index 227,431 bytes、source 227,485 bytes、两WebP 520 bytes。
- index/source HTML（字符217,989）含「全量验收社团D」、引用相对 `assets/uploads/collect/…`；不含原云 `https://onlyevent.cn/media/uploads/collect/…` 绝对URL；不含data:image内联，说明外置assets路径改写成功。

## file://真实浏览器（1440/390）

- 解压至临时目录，Chromium直接打开 `file:///…/offline-final-with-assets/index.html`。
- 1440：title=test验收活动-20270101，跳过入场→点摊位 nav→`[data-booth-id]`含全量验收社团D；D卡logo加载 naturalWidth800×600，src为相对 `./assets/uploads/collect/…/cdb6a311….webp`。点开 `#oeBoothDetail`：logo和制品图 `d1aee8fc….webp` 两图均natural800×600，文本显示Z98/带图社团/图片徽章。
- 390：最初忘记点`#skip`导致loader遮挡导航（测试时序问题，不是产品）；补点skip后D卡/详情一致显示，两图natural800×600，scrollWidth=390=clientWidth无横向溢出。
- 两端均0pageerror/0console error、0 `http(s)`外网请求。离线文件完全本地assets。

## 最终发布一致性与账号状态

- 后台原件在长期测试后显示「有未发布修改」：因多次保存/撤销/临时图上传清理改变了版本时间，字段已恢复原状态但更新时间晚于上次发布记录。点击Studio「发布网站」对话框「更新网站」→`200 PUT /api/sites/site_6626…`；重新打开admin卡片变回「已发布」。云端/已发布最终一致，内容无变化（hero/map/ticket图空，boothsA/B/D含图，ticketUrl空，收集closed）。
- 云端active仍仅原件1个；无新增项目/提交。
