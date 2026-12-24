# 55A 大型活动真实 DOM/浏览器探针（2026-12-24）

范围：本地 headless Chromium，390x844，template01 preview，真实 visitor runtime；
使用合成摊位/制品，图片字段为空（只测 DOM/runtime，不测图片下载/解码）。
脚本：`quality/scripts/measure-large-dom.mjs`（`npm run measure:large-dom`）
结果：`tools/large-dom-probe.json`

| 规模 | 摊位 | 制品 | 输入 JSON | 到 visitorReady 墙钟 | DOM 节点 | 可见 section | 文档高度 | JS heap used/total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 小型聚会 | 10 | 50 | 5.7KB | 417ms | 1,040 | 7 | 5,904 | 10/11MB |
| 小型 Only | 50 | 300 | 32.4KB | 247ms | 3,483 | 7 | 5,904 | 10/12MB |
| 中型 Only | 150 | 1,000 | 105.7KB | 352ms | 10,183 | 7 | 5,904 | 12/20MB |
| 大型 Only | 300 | 3,000 | 297.9KB | 447ms | 27,833 | 7 | 5,904 | 33/43MB |
| 极限 | 500 | 10,000 | 918KB | 970ms | 86,033 | 7 | 5,904 | 30/73MB |

说明：文档高度/可见 section 未变化，说明这些合成集合内容主要存在于隐藏页面或未激活的
展示区域；DOM 节点数真实增长约 86k，是本次最关键证据。

## 初步判断

- 在本地暖 CPU 下 visitorReady 墙钟仍低于 1 秒，但 DOM 节点随制品数量明显增长。
- 500/10,000 达到约 86k DOM 节点，浏览器内存与后续滚动/搜索/图片解码可能承压，
  不能仅凭 visitorReady 时间判定移动端可用。
- 图片字段为空，所以本次未测图片网络/解码、LCP、INP、CLS、长任务、FPS 或真实移动内存。
- 未对数据做性能优化或限制，不把本地结果外推到生产。

## 后续

- 为大规模集合增加真实图片（缩略图/原图）与懒加载/解码测量。
- 测试 01/03/04 等不同模板的大型 DOM 与搜索/分页/滚动。
- 记录长任务、INP、heap 峰值、GPU/内存压力及低端手机实际结果。
- 如发现 DOM 过大，优先考虑虚拟列表/延迟渲染；先测量用户可见交互，不先加限制。

## 55B 初步：每个制品带内联图片的探针

脚本增加 `--images` 模式：每个制品 image 使用同一个 1x1 GIF data URI（实际发出 `<img>`，
但不代表真实上传大图/网络条件），输出 `tools/large-dom-images-probe.json`。

| 规模 | 制品/图片 | DOM 节点 | 墙钟 | heap used/total | 图片数量 | `loading=lazy` |
|---|---:|---:|---:|---:|---:|---:|
| 小型聚会 | 50 | 1,140 | 265ms | 10/11MB | 50 | **0** |
| 小型 Only | 300 | 4,083 | 314ms | 10/13MB | 300 | **0** |
| 中型 Only | 1,000 | 12,183 | 302ms | 14/21MB | 1,000 | **0** |
| 大型 Only | 3,000 | 33,833 | 545ms | 17/36MB | 3,000 | **0** |
| 极限 | 10,000 | 106,033 | 1,573ms | 65/125MB | 10,000 | **0** |

重要发现：制品图片目前全部是 eager 默认，没有 `loading="lazy"`；在10,000制品时
生成10,000个 `<img>` 节点且 DOM 超10万、heap used约65MB。该探针图片是1x1内联占位，
不测真实网络/大图解码，但足以显示需要优先检查不可见列表图片的加载策略。

未修改图片渲染或加载策略；下一步需要用真实尺寸图片、低端手机、滚动/搜索/INP、
network/decoded image memory 测量后再决定 lazy-loading 或虚拟列表。

## 63B 优化后（2026-12-24）

- 制品目录图片、摊位 logo、嘉宾图片加原生 `loading="lazy" decoding="async"`；
  首页主视觉、首张轮播、场地图、图片放大主图保持原加载；不降清晰度、不改比例/上传限制。
- 同一 10,000 制品 DOM 探针：10,000 个图片全部 `loading=lazy`。
- 新增 `--network-images`：每个制品独立 HTTP URL，route 返回 1×1 GIF；模板01的摊位目录
  位于隐藏子页，首屏 50/300/1000/3000/10000 档实际图片请求均为 **0**（优化前未测同条件，
  但浏览器原生懒加载允许隐藏页不请求）。
- 仍为本地探针、微小 GIF，不能代表真实大图解码/滚动后请求/真实网络；DOM 节点仍为
  106k，尚未做按页渲染，所以 64A/64B 仍未完成。
- 回归：visual-baseline 16 passed（53 screenshots）；visitor-export-trims +
  booth-navigation 20 passed；visitor runtime 重建后尺寸未变。

## 64A/64B 原型：当前分页仅 `hidden`，新增“仅挂载当前页”gated 原型

审查 `directory-view.js`：当前 pagination 会查询全部 `[data-directory-card]`，
只切换 `.hidden`，因此 10,000 制品仍创建全部卡片、图片节点并进入 DOM/布局。

新增 gated 原型 `box.dataset.directoryPageOnly='1'`（默认不启用，不影响现有行为）：

- 首次 paint 把全部卡片节点保留在 `box.__oeDirectoryPagingStore`；
- 只把当前页的卡片重新挂到 grid；其余节点从 document 移除但保留 dataset/事件；
- 搜索、分类、收藏仍扫描完整 dataset 数组，分页结果再只显示当前页；
- 不引入第三方虚拟列表；默认当前实现/全部行为暂不改。

本地 `--images --page-only` 对比（先在默认模式记录基线，再开启 gated 原型）：

| 规模 | 当前 DOM | 原型 DOM | 当前图片节点 | 原型初始图片节点 |
|---|---:|---:|---:|---:|
| 10/50 | 1,140 | 640 | 50 | 0 |
| 50/300 | 4,083 | 709 | 300 | 0 |
| 150/1000 | 12,183 | 709 | 1000 | 0 |
| 300/3000 | 33,833 | 709 | 3000 | 0 |
| 500/10000 | **106,033** | **709** | **10,000** | **0** |

说明：原型首屏停在摊位视图，所以制品图片节点为0；切到制品页时只出现当前页
（20个产品卡及图片）。这个对比证明节点/初始图片节点目标可达，但 gated 原型
尚未变为默认、还未测量搜索/滚动/INP/内存峰值、真实大图或编辑器交互定位；
不把原型数当成已默认上线的收益。

新增 `directory-page-only-prototype.spec.mjs`：gated 原型下分页 DOM=16/20、
搜索唯一制品、愿望加入、切回摊位、点击打开摊位详情通过。
回归：content-stress + visitor-export-trims **26 passed**，renderer-export unit **9 passed**。

## 64B 跨页定位首步：统一 `__oeDirectoryReveal`

gated 原型现提供统一入口 `box.__oeDirectoryReveal({view,id})`：

- 在完整 paging store 中按稳定 `boothId` / `productId` 查找；
- 用当前 view/query/saved/boothFilter 计算目标页（不擅自清空条件）；
- 写入 view/page、重新 paint 当前页后才滚动目标（smooth center）；
- 目标不在当前筛选结果中返回 false，保留现有搜索/筛选规则。

已接入 visitor：

- `a[data-booth-id]`（街区/地图等 booth 跳转）在支持时调用 reveal；
- `data-spotlight-product/booth` 内部链接在支持时 show booths 后 reveal 对应制品/摊位。

测试 `directory-page-only-prototype.spec.mjs` 新增：从当前页面 reveal 第100个摊位
`b99` 到末页、reveal 第78个制品 `p77` 到制品第4页，DOM只保留20卡且两目标存在。
仍待接入：编辑器 goBooths/右侧面板/撤销重做、收藏与心愿单入口、全部模板的跨页定位。
当前 reveal 仍基于保留节点store而非纯数据模型；数据/DOM彻底分离是后续重点。

## 编辑器 Spotlight 跨页定位接入（gated）

`collections.js` 的 `goBooths` 制品定位分支：切换到 products view 后若当前页找不到目标
`data-product-id`，且目录 box 提供 `__oeDirectoryReveal`，改调用统一 reveal 并返回；
未启用 page-only 时保持原 DOM 查找与 productName 搜索兜底，不改变旧行为。
回归：renderer-export unit 9 passed；directory-page-only-prototype + booth-navigation
13 passed。右侧属性面板选中、撤销重做、地图/收藏入口尚未接入，gated 原型仍未默认启用。

## 收藏/心愿单跨页验证（gated）

扩展 page-only 原型测试：第4页的制品 `p77` 加入心愿后点击“心愿制品”，只显示该卡；
切回摊位并 reveal 到末页 `b99`，收藏后再点击“收藏社团”，只显示 `b99` 一页一卡。
说明当前完整数据 store + visiblePage(savedOnly) 在 page-only 下可跨页筛选收藏。
仍待验证：收藏列表是否提供独立直达按钮、游客浏览器返回/刷新状态、编辑器侧栏入口。

## Directory Model 首步（仍在 gated 原型内）

page-only store 现在额外保存 `store.model = {booths: dataset[], products: dataset[]}`。
分页、搜索、saved筛选与 `__oeDirectoryReveal` 的查找均只读 model，不再扫描 DOM
dataset/节点；DOM cards 仅用于当前页渲染与滚动目标。

这只是“数据与 DOM 操作分离”的首步：model 初始仍由全量卡片 dataset 提取，数据源
还不是 ProjectDocument 的纯业务数据；store 仍保留全部节点，未达到最终要求的
“只保留数据、按页重新生成 DOM”。gated 原型仍未默认启用，也未在八套模板全量验证。

## 八套模板 gated 初探（40 摊位/80 制品，390×844）

新增 `quality/scripts/probe-page-only-templates.mjs`，结果 `tools/page-only-template-probe.json`：

| 模板 | 基线目录卡片 | gated 后目录卡片/可见 | 基线 DOM → gated DOM |
|---|---:|---:|---:|
| 01-ip-only | 120 | 16 / 16 | 1613 → 709 |
| 02-scrapbook | 120 | 16 / 16 | 1727 → 743 |
| 03-creator-market | 120 | 16 / 16 | 1525 → 493 |
| 04-creator-catalogue | 0（无标准 booth-directory box） | 不适用 | 73 |
| 05-live-poster | 0（无标准 box） | 不适用 | 377 |
| 06-band-live | 0（无标准 box） | 不适用 | 420 |
| 07-tea-party | 0（无标准 box） | 不适用 | 455 |
| 08-birthday | 0（无标准 box） | 不适用 | 471 |

这只证明共享标准目录的 01–03 在该合成规模下正确建 store/分页；04 画册和05–08
专属目录不使用此标准 box，仍需模板专属路径检查（不能声称已覆盖）；也未测交互、搜索、
图谱定位、编辑器或真实大图。未将 page-only 设为默认。

## 编辑器 gated 原型：跨页定位后直接编辑（2026-12-24）

新增第二条浏览器测试：编辑器模式、100 摊位/100 制品、手工开启 `directoryPageOnly`：

1. 初始只挂16个摊位卡；
2. `__oeDirectoryReveal` 到末页 `b99`，只保留4张末页卡；
3. `[data-oe-field="booths.99.name"]` 仍 `contenteditable=true`，直接 fill 修改成功；
4. 修改触发 renderer 重渲染后，`b99` 仍在、新名称在，说明重新生成的完整数据
   被 page-only store 接收后再次只挂当前页；
5. 再 reveal 制品 `p99` 切到 products 末页，只挂20张产品卡且目标在 DOM。

第二条测试通过，整个 spec 2 passed。仍缺右侧属性面板、新增/删除/排序/撤销重做、
模板切换/手机编辑/导出当前页隔离验证；真实 page-only 仍是节点 store 原型。

### 撤销/重做探查未通过（未固化断言）

在 gated 编辑器测试中，末页直接编辑成功后等待250ms，`#undoBtn`已 enabled，但点击撤销
后字段仍显示修改后的文字。该探索未确认是既有编辑器历史行为还是 pageOnly 原型差异，
因此没有保留失败断言；撤销/重做定位仍为未验收项，需要对照默认模式再定位根因。

随后在**默认完整 DOM 编辑器**运行同样的第一页 `booths.0.name` fill→undo 探查，
同样未恢复原文字（期望“星屑工房”，仍为探查文字）。说明该自动化 fill 流程的撤销
未恢复并非 page-only 独有，不能归因于 page-only 原型；仍未证明真实键盘输入/用户
撤销语义，不将该临时探查纳入门禁，也不修改历史实现。

进一步在默认完整 DOM 编辑器用真实键盘路径对照：聚焦并选中第一页摊位名称后
`page.keyboard.type()` 输入新名称，等待250ms点击撤销，文字同样未恢复原文。
因此键盘输入的撤销失败也在默认基线复现，**不是 page-only 引入的回归**；
临时测试已删除，撤销/重做作为既存问题单独保留，不降低既有门禁。

## page-only 导出业务一致性修复（2026-12-24）

原型下导出曾会克隆当前仅挂的一页 DOM。现在 `directory-view.js` 暴露 gated 的
`__oeDirectoryExpand/__oeDirectoryRepaint`；`export.js` 在 `visitorBody` 克隆前
临时把 store 中全部目录卡挂回完整 DOM，导出克隆完成后在 finally 恢复当前 page-only
视图。默认模式无这些函数，路径不变。

编辑器 gated 测试新增：位于 products 第4页、当前DOM20卡时发起 OE_EXPORT_HTML，
导出 HTML 含100个 product-id、100个 booth id、首/末页内容（编辑社团99/制品99）；
导出后 live 编辑器仍是 products 视图、20卡且 p99 存在。整个 spec 2 passed；
renderer-export unit 9 passed；visitor runtime重建81990B。

### 导出后新浏览器页面验收

同一测试把导出的 HTML 通过独立 HTTP URL 在新 page 打开：新页面无登录、无编辑器；
由于导出快照保留 gated `data-directory-page-only="1"`，独立页也自动是 page-only——
初始16张摊位卡，切到 products 后20张卡；搜索“编辑制品 99”得到1张产品卡且
`p99`在DOM。说明导出包含全部数据、独立访客页可以跨页搜索，同时没有临时展开的
120张卡；该行为只在 gated 原型开启时导出才有，默认路径未启用。
