# Round 64C–64F：单次筛选定位与独立导出页轻量首屏（2026-12-25）

状态：**page-only 仍为显式 gated 原型，不默认启用、不部署生产、不改数据库。**

## 64C/64D 跨页定位算法

- 新增 `studio/renderer/directory-query.js`：`directoryMatches()` 一次遍历生成匹配索引；`directoryPageFromMatches()` 只做分页切片；`visibleDirectoryPage()` 保留原签名并改为上面的组合；`locateDirectoryPage()` 只筛选一次，用 `Math.floor(position / perPage) + 1` 直接算目标页。
- `directory-view.js` 的 `reveal` 不再 for 循环逐页调用 `visiblePage`。传入共享 `directoryQuery.locateDirectoryPage` 时一次筛选后直接渲染预计算结果；无模块的序列化调用 fallback 也用一次大页计算，不再重复扫描。`reset`、搜索、收藏、街区、摊位筛选语义未变。
- 回归：`quality/tests/directory-query.test.mjs` 用 10,000 条带计数 getter 的记录验证定位 p9999 只读取 `search` **10,000 次**（旧最坏 5,000,000），末页/倒数第二页/被过滤/不存在/负索引；浏览器测试从首屏 gated 的 10,000 制品中 reveal 最后一件到第 500 页、倒数第二页第 499 页、被搜索过滤返回 false 且页面/输入不变、`reset:true` 清除过滤回到第 500 页。

## 64E/64F 导出与游客运行时

- 新增 `studio/templates/component-adapters/directory-markup.js`：摊位/制品 adapter 渲染从大的 `ip-only-component-adapters.js` 拆出并复导出；新增 `studio/renderer/directory-cards.js`（`createDirectoryRenderer`）是纯数据卡片渲染器，编辑器目录、导出首屏和游客运行时共用。`visitor` 模式不输出 `data-oe-field/contenteditable/spellcheck/data-oe-item/data-oe-index/data-oe-image`，保留模板专属 class、图片放大、收藏/心愿、摊位/制品关联、空图占位与懒加载错误处理。
- `studio/renderer/directory-export.js` 从完整 `VisitorSnapshot` 直接构建 `DirectoryModel`，只渲染第一页摊位 HTML（16 或全部）；不再 `__oeDirectoryExpand()` 展开全部卡片。`export.js` 删除旧 expand/repaint 路径，编辑器 DOM 不再被临时改成全量目录。`__oeDirectoryExpand/__oeDirectoryRepaint` 已移除。
- `studio/visitor/directory.js` 对 gated 导出页在首次 paint 前用内嵌快照创建 `__oeDirectorySource`（model + 共享 renderer）。`paintDirectory` 不再从完整卡片 HTML 的 dataset/outerHTML 反推模型；`__oeDirectorySource` 仍保留作为 controller/view 桥接。
- 完整数据仍在导出 HTML 内嵌的 `OnlyEventVisitor.mountVisitor({document:<snapshot>})` JSON 中；后页由快照按需生成。**gated page-only 导出的静态 HTML 只有首屏目录卡片，不提供无 JS 的全目录访问/全部卡片 SEO HTML**；默认非 gated 导出路径不变，仍保留完整静态卡片，直到独立产品决策要求改变默认。现有默认导出回归全绿。
- 运行时体积：inline visitor source 由 83,249 增至 93,811 bytes（33 modules），trimmed 01/02/03 约 +10.4KB；换来正式页面不再携带/解析数 MB 全量目录卡片。未引入新依赖、虚拟列表或服务端分页。

## A/B：预览默认完整 DOM vs page-only（最终代码，3 轮中位数）

`quality/scripts/measure-page-only.mjs` → `tools/page-only-performance-probe.json`。本地 headless Chromium 390×844、template01、128px HTTP PNG、每档 3 个全新 context，从首屏门控开启；50/300/1000/3000/10000 制品对应 10/50/150/300/500 摊位。

| 制品 | 模式 | wall ms | DOM 节点 | forced-GC JS heap MB | products tab sync ms | 唯一搜索 sync ms |
|---:|---|---:|---:|---:|---:|---:|
| 50 | 基线 A | 451 | 1,140 | 3.6 | 0.5 | 0.8 |
| 50 | page-only B | 441 | 640 | 3.6 | 2.6 | 1.2 |
| 300 | 基线 A | 480 | 4,083 | 4.0 | 1.0 | 1.2 |
| 300 | page-only B | 427 | 709 | 3.9 | 2.8 | 1.2 |
| 1,000 | 基线 A | 642 | 12,183 | 5.0 | 4.3 | 4.1 |
| 1,000 | page-only B | 456 | 709 | 4.5 | 2.1 | 1.2 |
| 3,000 | 基线 A | 801 | 33,833 | 7.5 | 15.5 | 18.4 |
| 3,000 | page-only B | 520 | 709 | 6.2 | 2.8 | 2.3 |
| 10,000 | 基线 A | 2,894 | 106,033 | 15.7 | 61.5 | 97.3 |
| 10,000 | page-only B | 603 | 709 | 12.0 | 3.6 | 4.8 |

10,000 档 DOM −99.3%，wall −79.2%，heap −23.6%，tab −94.1%，搜索 −95.1%。50/300 的 tab/搜索毫秒级差异是噪声，不作为收益结论。同步 `syncMs` 不等于真实 INP。

## C/D：page-only 导出全过程与独立页（2 轮中位数）

脚本 `quality/scripts/measure-directory-export.mjs`；C 读数来自基线 commit `9833a46e` 的 detached 工作树（`tools/directory-export-before.json`），D 来自完成 64C–64F 的候选工作树（`tools/directory-export-after.json`，JSON 中 revision 是基线 commit 且 `dirty:true`）。

| 制品 | C 导出 wall ms | D 导出 wall ms | C 导出 HTML bytes | D 导出 HTML bytes | C 导出峰值 live DOM | D 导出峰值 live DOM | C 克隆峰值节点 | D 克隆峰值节点 |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 50 | 45 | 33 | 265,751 | 229,684 | 1,172 | 672 | 1,163 | 663 |
| 300 | 83 | 49 | 561,178 | 263,487 | 4,115 | 741 | 4,106 | 732 |
| 1,000 | 134 | 56 | 1,381,829 | 345,482 | 12,215 | 741 | 12,206 | 732 |
| 3,000 | 355 | 54 | 3,650,364 | 568,177 | 33,865 | 741 | 33,856 | 732 |
| 10,000 | 1,381 | 55 | 11,339,566 | 1,318,459 | 106,065 | 741 | 106,056 | 732 |

10,000 档：导出 wall −96.0%，HTML bytes −88.4%，导出峰值 live DOM −99.3%，cloneNode 峰值节点 −99.3%；编辑器导出前后 DOM 均为 741。采样 `performance.memory` 峰值（非强制 GC）C 107MB → D 63MB（−41.1%）；导出后 forced-GC heap C 11MB / D 11MB（稳定状态相同）。采样峰值只作方向，不等于原生/GPU 峰值。

独立导出 HTML（JS 脚本剥离后的静态解析，以及正常 JS 首次加载）：

| 制品 | C 静态 DOM | D 静态 DOM | C 静态目录卡 | D 静态目录卡 | C 静态解析 ms | D 静态解析 ms | C visitorReady ms | D visitorReady ms | 稳定后 DOM C/D | 稳定后 heap C/D MB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 50 | 1,160 | 660 | 60 | 10 | 73 | 24 | 143 | 136 | 640 / 640 | 1 / 1 |
| 300 | 4,103 | 729 | 350 | 16 | 112 | 29 | 150 | 140 | 709 / 709 | 1 / 1 |
| 1,000 | 12,203 | 729 | 1,150 | 16 | 159 | 108 | 235 | 153 | 709 / 709 | 2 / 2 |
| 3,000 | 33,853 | 729 | 3,300 | 16 | 279 | 62 | 401 | 158 | 709 / 709 | 2 / 2 |
| 10,000 | 106,053 | 729 | 10,500 | 16 | 716 | 70 | 1,110 | 240 | 709 / 709 | 4 / 4 |

10,000 档：静态解析 DOM −99.3%、初始静态卡片 −99.8%、静态解析墙钟 −90.2%、visitorReady −78.4%。两种导出稳定后 DOM 均 709，因为旧运行时加载后也会裁剪；关键改进是**首屏解析/启动前不再承载全部卡片**。D 的独立页首次图片请求仍 0，打开摊位再切 products 后仍只请求当前页 20 张；搜索、心愿、收藏筛选、末页 reveal、摊位/制品详情通过，pageerror 0。A/B preview 同样初始图请求 0，切 products 20。

## 结论

- 采用 D（共享纯卡片渲染器 + 完整快照 + 仅首屏静态目录 HTML）作为 gated page-only 的导出一致路径；默认非 gated 正式运行时仍保持原路径，**不默认启用**。
- 暂停虚拟列表/增量渲染：64C/64F 已消除重复目录扫描和完整静态卡片膨胀，剩余主要风险是真实低端手机/大图解码，不是继续加渲染框架。
- 未做 64G 完整 controller/接口收敛（只移除了 expand/repaint 及 DOM→模型反推）；未做 04 专属画册大项目专项、真实手机/大图、数据库/平台成本优化；保持原报告后续项。

## 最终回归

- 预检全部 exit0；unit **243 passed**；6 组 typecheck、architecture、CSS 基线/补丁/重复检查、contract 通过；visitor runtime check **93,811B / 33 modules**。
- 浏览器 `--workers=1 --retries=0` 最终态：shard1 **116**、shard2 **120**、shard3 **114**、shard4 **114**，合计 **464 passed**。shard2 首跑有一个既有 `phone-layout` 入口媒体时序超时，单测与分片重跑均通过（未改该用例）。
- 无数据库/生产部署变更；没有正式启用第九模板；虚拟列表/增量渲染仍暂停。
