# 收尾第5轮 B12：补齐本地预览 `/preview` 路由并独立验证线上预览

- 2027-01-01；线上仍Worker `7.28.95` / Studio `8.54.95`；本轮只改本地开发预览脚本 `cloud/scripts/preview-server.mjs`，不改生产Worker/浏览器代码、无需部署、无版号变更。
- 起因：第3轮真实预览发现本地顶部「预览」打开 `/preview?...` 返回 `not found: /preview`404。生产原本已有路由且正常；本地server只有静态文件映射。

## 根因/线上对照

- `cloud/src/entry.js`：`/studio/preview.html` → redirect `/preview`+search；`/preview`或`/preview/` → 从ASSETS取 `/studio/preview`（即 studio/preview.html），保留query并加 nosniff/referrer-policy/SAMEORIGIN/CSP/no-cache 等响应头。
- 旧 `cloud/scripts/preview-server.mjs` 仅 `normalize(join(root, decodeURIComponent(url.pathname)))` 读静态文件；仓库根下没有`preview`文件，所以404。`/studio/preview.html`能200但顶部预览生成的`/preview`不能。
- 本次server补等价本地映射（只此文件）：
  - `/studio/preview.html` → 302 `Location:/preview` + 原query（cache-control:no-store）。
  - `/preview`、`/preview/`、以及生产静态可用的 `/studio/preview`、`/studio/preview/`别名 → 读取 `root/studio/preview.html`；仍先做root越界检查。其它不存在路径仍404。

## 本地HTTP/浏览器验证

- 起本地server新进程（修改后重启），HTTP：
  - `/preview?template=02-scrapbook&project=default&v=123` → `200 text/html; charset=utf-8`、`cache-control:no-store`。
  - `/preview/?template=02-scrapbook` → 200。
  - `/studio/preview?template=02-scrapbook` → 200。
  - `/studio/preview.html?template=02-scrapbook&project=default&v=123` → 302，Location保留 `/preview?template=02-scrapbook&project=default&v=123`。
  - `/preview-does-not-exist` → 404 `not found: ...`（没有把未知路径乱映射）。
- 真实Chromium（1440×900，无登录、本地default模板态）回到原操作：Studio顶部点`#previewBtn`→popup `/preview?template=02-scrapbook&project=default&v=…`，响应200，title `预览 · OnlyEvent`；`#previewFail display:none`、`#pvLoading.hidden=true`；iframe `/studio/render.html?...visitorPreview=1`；`window.__oePreviewRuntime` true、body template02、cue存在、hero约814（旧100svh设计修复后）。0pageerror。
- **八套模板**同一顶部预览流程均成功（只验路由/预览启动，不代替第7轮核心流程）：
  - 01-ip-only、02-scrapbook、03-creator-market、04-creator-catalogue、05-live-poster、06-band-live、07-tea-party、08-birthday：popup path `/preview`、`template` query正确、title `预览 · OnlyEvent`、fail none、loadingHidden true、iframe `window.__oePreviewRuntime` ready且模板匹配；仅02有scroll cue，其它无cue；0pageerror。
- 直接浏览器打开 `/studio/preview.html?template=02-scrapbook&project=default&embed=1`：最终URL `http://127.0.0.1:4321/preview?template=02-scrapbook&project=default&embed=1`、body class `embed`、title正确（模板图库/嵌入路径仍可用）。

## 线上独立验证（test账号原件）

- 用test真实登录态在admin点原件「继续编辑」→顶部`#previewBtn`：popup `https://onlyevent.cn/preview?template=01-ip-only&project=prj_448d…&v=…`，该 `/preview` HTTP200。
- title `预览 · OnlyEvent`；`#pvName`为`test验收活动-20270101`；fail none；等待后`#pvLoading.hidden=true`；iframe `frameSrc=/studio/render.html?template=01-ip-only&project=prj_448d…&visitorPreview=1`、高848；frame内`window.__oePreviewRuntime` true、body template01、cue false；0pageerror。
- 验证前后云端config version均 `2027-01-01T09:10:25.435Z`（只读，未改内容）；线上 `.95` 无新部署。

## 备注

- 首次线上打印时 `pvLoading.hidden=false`，是runtime ready刚发生、hideLoading在下一tick；继续等待即hidden true，不判缺陷。
- 未修改生产预览路由，也未把未知路径做成fallback；其它模板核心业务行为留第7轮。
