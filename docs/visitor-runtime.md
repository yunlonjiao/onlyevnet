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
await runtime.ready; // resolves after optional feature modules have mounted
runtime.destroy();
```

- `mountVisitor` 在挂载时读取同一份项目快照并绑定游客交互，返回 `{destroy, ready}`。
  `ready` 在 feature 模块挂载并完成 readable-type measure 后 resolve；preview 不再轮询
  `data-oe-visitor-ready`。
- `destroy` 目前会移除入口自身绑定的 document/target 监听器、停止发布时间刷新定时器，
  并调用已经具备清理返回的 helper：地图轮播、readable-type 观察器、hero 轮播定时器、
  product spotlight/tiles、图片灯箱，以及画册 `mountCatalogueBook`（AbortController
  解除监听、断开 ResizeObserver、清理定时器、恢复 `__oeBookOpen` / `__oeCatalogueReplay`）。
  `visitor-runtime-lifecycle.spec.mjs` 验证销毁后再次挂载不会重复触发收藏切换，并验证
  画册全局钩子在 destroy 后消失、再次挂载恢复。
- 导出 HTML 内不再依赖任何编辑器模块或外部脚本；独立 HTML 仍可离线打开。
- 15C–15D 后，`/preview` 与 `embed=preview` 的 iframe 以 `visitorPreview=1` 加载 render.html：
  renderer 只生成 DOM（`interactive:false`），不再绑定旧交互，也不再用浏览器 API 捕获来清理。
  `OE_INIT_ACK` 携带 state/eventStatus，`mountVisitorPreview()` 在同一 document 直接注入
  visitor runtime，并以 `runtime.ready` 事件作为唯一就绪契约。

## 最新边界状态（15C–15D 收尾后）

1. 手机编辑器隐藏界面的 `OE_SET_MODE preview` 现在通过 sessionStorage handoff + iframe 重载切换到
   visitor-only 文档，由 Visitor Runtime 接管；返回 `edit` 也重载回 main + Editor Bridge。
   焦点/选区等瞬时 DOM 状态不保存在 handoff 中（state/page/scroll 保存）。
2. 纯渲染已拆出 `renderer/page-renderer.js`（模板/CSS/DOM/图片优化）与
   `renderer/page-state-renderer.js`（快照/生命周期/entry DOM 状态）；main 只保留消息与模式编排。
   `interactive:false` 仍用于 collections/booth-directory/participation 的交互绑定开关。
3. 已有 `quality/tests/visitor-animation-frames.spec.mjs` 对 01 loader 做 requestAnimationFrame
   逐帧采样（>30 帧、playing→hidden、opacity 下落）；非 loader 动画仍无逐帧/录屏。
4. `quality/scripts/analyze-visitor-export.mjs` + `tools/visitor-export-analysis.json` 已记录真实
   inline IIFE 字节归因与各模板潜在裁剪空间（当前 IIFE 仍包含全部可选特性，未执行裁剪）。
5. `tools/check-architecture.mjs` 的模板特殊分支仍以基线锁住；未完成所有模板能力声明化。

完整回归与每一步的证据会继续记录在
`docs/onlyevent-architecture-closing-2026-12-19.md`。
