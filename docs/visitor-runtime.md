# Visitor Runtime（第二阶段）

目标：导出网站、独立预览和编辑器预览共用一套独立游客运行时；移除
`Function#toString` 函数序列化。范围只限游客运行时，不同时做 CSS 工程化、
数据模型统一、编辑器按业务装配和历史兼容层。

## 当前状态

- 已记录改造前基线：`node quality/scripts/capture-visitor-baseline.mjs` 生成
  `tools/visitor-runtime-baseline.json`，对八套模板记录预览就绪时间、JS 请求数/字节、
  DOM 节点数、hero 尺寸，以及导出 HTML 的 CSS/内联脚本字节和 DOM 规模。
- 已建立共用入口：`studio/visitor/entry.js` 导出 `mountVisitor(options)`。
- 已建立独立构建：`node cloud/scripts/build-visitor-runtime.mjs` 用 esbuild 产出
  `studio/visitor/visitor-runtime.generated.js`（IIFE，全局 `OnlyEventVisitor`）。
  当前是单 bundle（core 与可选特性尚未拆包）。
- `studio/renderer/export-runtime.js` 只内联构建产物并调用
  `OnlyEventVisitor.mountVisitor(...)`，导出链路不再使用 `visitorSource()` 或函数字符串。
- `tools/check-architecture.mjs` 已改为拦截导出链路重新引入函数序列化，并检查入口导出与
  `{destroy}`；`quality/tests/visitor-runtime-bundle.test.mjs` 检查生成物是否最新。
- `cloud/scripts/sync-web.mjs` 在复制前端资源前重建同一份 bundle。
- 第一轮验证：全量浏览器回归 385 通过，quality 单元 172、cloud 71，全部静态门禁通过。
  用同一基线脚本重测（记录在 `quality/test-results/visitor-runtime-after-r1.json`）：
  八套模板导出 HTML 大小下降 5%–9%，最大内联脚本下降 23%–24%（93,562 → 71,586 字节等），
  导出 DOM 节点数与正文长度不变；预览路径未改，预览的就绪时间样本属于噪声波动。

## 调用契约

```js
const runtime = OnlyEventVisitor.mountVisitor({
  root: document,          // 运行时所在文档（独立页与预览 iframe 内均为 document）
  document: projectSnapshot,
  eventStatus: 'upcoming', // upcoming / live / ended
  services: {}             // 预留给需要外部依赖的能力；目前运行时尚未依赖任何 service
});
runtime.destroy();
```

- `mountVisitor` 在挂载时读取同一份项目快照并绑定游客交互，返回 `{destroy}`。
- `destroy` 目前会移除入口自身绑定的 document/target 监听器、停止发布时间刷新定时器，
  并调用已经具备清理返回的 helper：地图轮播、readable-type 观察器、hero 轮播定时器、
  product spotlight/tiles、图片灯箱，以及画册 `mountCatalogueBook`（AbortController
  解除监听、断开 ResizeObserver、清理定时器、恢复 `__oeBookOpen` / `__oeCatalogueReplay`）。
  `visitor-runtime-lifecycle.spec.mjs` 验证销毁后再次挂载不会重复触发收藏切换，并验证
  画册全局钩子在 destroy 后消失、再次挂载恢复。
- 导出 HTML 内不再依赖任何编辑器模块或外部脚本；独立 HTML 仍可离线打开。
- 从编辑器「预览」打开的新标签页（`/preview`）现在先用旧 renderer 生成导出 HTML，随后把 iframe
  替换为同一次导出的 visitor HTML（带一个仅在预览页存在的 `OE_EXPORT_HTML` 回包桥）。测试看到的
  收藏、目录、轮播、画册、排版和页面路由都在 built visitor runtime 上运行。

## 仍未完成（不得当作已完成）

1. 编辑器内 live iframe 的 `mode === 'preview'` 路径（`OE_SET_MODE preview` / `embed=preview`）
   仍走 `main.js` 的旧 preview bindings；`/preview` 新标签页虽然已经切换到导出的 visitor HTML，
   但首次 DOM 仍借旧 renderer 生成后再导出替换。尚未做到渲染完全独立于旧预览链路。
2. 还没有拆成 `visitor-core` / `visitor-features` / `template-runtime` / `editor-bridge`
   四个构建产物；当前单 bundle 约 60 KB（minified），包含画册、轮播等可选特性。
3. destroy/remount 行为测试目前覆盖收藏切换与画册全局钩子，还没有逐个 helper 的独立计时器/
   观察器数量断言。
4. 模板专属交互仍留在统一入口里（05/06 的分支及模板 helper）。
5. 首屏性能与八套模板的视觉/动画专项目标值还没有专项对比报告；导出体积已在基线 JSON 与
   closing 文档中记录了第一轮改造后的结果。

完整回归与每一步的证据会继续记录在
`docs/onlyevent-architecture-closing-2026-12-19.md`。
