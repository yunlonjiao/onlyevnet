# Playwright 失败分类

运行时间：2026-12-01  
命令：`npx playwright test`（本地 Python 静态服务器，Chromium 1223）

```text
完整结果：252 passed / 33 failed
对 13 个失败文件单独重跑：30 个失败可复现
```

## 2026-12-04 更新

```text
命令：npx playwright test --workers=2
完整结果：278 passed / 23 failed
已修复：organizer-flow 8 个、studio-save 2 个
```

已修复原因：

- `organizer-flow` 的 `waitForName` 只读 URL 里的项目键；云项目解析后实际写入的是云端项目键。改为扫描所有 `onlyevent-studio-v8:*` 键。
- `studio-save` 的旧断言期待“保存失败”；现在 localStorage 满会回退 IndexedDB，断言改为“已保存到本机大存储”。

剩余失败主要是：booth-navigation 的检查器、editability-parity、手机 catalogue、发布/备份、模板工具契约。下一步先按文件单独重跑，区分产品回归与旧测试假设；在降到 0 之前不再做大范围样式搬家。

这份文档只做分类，不通过 `test.fixme` 遮挡失败。下一步按类别处理。

---

## A. 预览改新标签后的旧测试（优先更新测试）

应用现在点击「预览」打开 `/v8/preview.html` 新标签，不再把编辑 iframe 切到 `oe-preview`。

| 文件 / 用例 | 失败表现 | 判断 |
|---|---|---|
| `booth-navigation` favorite booth and product wishlist | 等 `body.previewing` 超时 | 旧交互假设 |
| `checklist-complete` nav, CTA, tabs... | `#loader` 在编辑态 hidden | 旧交互假设 |
| `checklist-complete` hover/keyboard | 在编辑 frame 找 `.gate` | 旧交互假设 |
| `checklist-complete` visitor controls... | `.gate` 点击超时 | 旧交互假设 |
| `checklist-complete` no admin copy leaks | 编辑态 `#loader` hidden | 旧交互假设 |
| `checklist-complete` mobile CTA | `#previewBtn` 点击后仍检查原 frame | 旧交互假设 |
| `production-features` lifecycle... | 编辑态 `.gate` 不可点 | 旧交互假设 |
| `template-02-scrapbook` 部分旧预览用例 | 新旧预览方式混用 | 逐个确认 |

处理方式：统一用 `openPreview(page)` 打开 popup，再在 popup 的 `#previewFrame` 内断言。

---

## B. 手机壳重构后的旧测试

当前手机编辑器使用 `#mNativeApp`，旧测试仍找：

```text
#mobilePagesBtn
#mobileInspectorBtn
#studioSidebar
```

| 文件 / 用例 | 判断 |
|---|---|
| `production-features` mobile Studio exposes drawers | 旧手机壳 |
| `production-features` mobile KV... | 旧手机壳 + KV 字段 |
| `production-features` new production inspectors | 旧 DOM 选择器 |

处理方式：改成 `#mNativeApp [data-mn-*]` 或删除已被新手机壳覆盖的重复用例。

---

## C. 旧默认内容 / 模板标签假设

| 文件 / 用例 | 失败表现 | 判断 |
|---|---|---|
| `admin-platform` product entry | 期待「流行嘉年华」，实际 01 综合活动站 | 模板顺序/文案已变 |
| `admin-platform` create from Template 01 | 期待 `STARDUST ONLY`，实际 `BILIBILI ONLY` | 默认活动名已变 |

处理方式：更新测试中的默认值，不要改产品默认内容。

---

## D. 旧组件 / 旧模板结构假设

| 文件 / 用例 | 失败表现 | 判断 |
|---|---|---|
| `component-adapters` / `template-component-systems` 03 spotlight | 找 `[data-oe-mount="product-spotlight"] .spotlight-tile`，03 已改为 `product-tiles` / market grid | 03 结构已重构 |
| `design-distinct` desktop streets | 找 `#pageContentNav [data-page-tool="streets"]`，04 已改为场刊书页 | 旧工具入口 |
| `design-distinct` 03 inspector rhythm | 期待 8，实际 20 | 需要确认是间距回退还是测试旧值 |
| `design-distinct` no two look alike | 多个模板首屏被判同构 | 需人工确认扫描算法 |
| `template-parity` 04 keeps shared pages | 找 `#booths`，04 已改为 `#catalogue` 书页 | 旧结构 |
| `booth-navigation` guest type count | `[data-guest-type]` 0 个 | 字段选择器可能已变 |

处理方式：按当前结构更新测试；`03 inspector rhythm` 和 `design-distinct` 需要先看截图再决定。

---

## E. 真实布局问题（优先修产品）

| 文件 / 用例 | 报告 |
|---|---|
| `layout-review` desktop | `03-creator-market`: `div.meta > span.pill 90px wide, 3 lines` |
| `layout-review` phone | `06-band-live`: guest info block 中 `oe-secondary-copy` 与 `b` 文本重叠 |

这两条不是选择器问题，是实际视觉问题。应先修 CSS，再考虑是否放宽扫描阈值。

---

## F. 发布 / 统计 / 增长工具

| 文件 / 用例 | 失败表现 | 判断 |
|---|---|---|
| `admin-stats` statistics page | `#statToday` 期待 5，实际 0 | 访问统计未写入或测试环境 |
| `growth-tools` tagged links | 渠道列表为空 | 统计链路 |
| `growth-tools` cost estimate | 找不到 `[data-amount]` | 字段 DOM 可能已改 |
| `growth-tools` staged reveal | 提前发布的 HTML 含「浮光工房」 | 阶段可见性需复核 |
| `growth-tools` share settings | 仍显示“使用默认” | 保存/重置交互需复核 |
| `production-features` SEO lifecycle | 导出 HTML 与期待值有 3 处差异 | 需看 diff 具体字段 |
| `venue-maps` ticket link | 导出 HTML 未匹配旧 class/href | 01 票务链接结构可能已改 |

处理方式：先看发布快照与表单保存状态，不直接改测试。

---

## G. 已开始处理

```text
新增 tests/preview-utils.mjs
booth-navigation favorite：通过
production-features lifecycle：通过
checklist 多个预览用例：通过
```

移动端预览已确认可用：

```text
[data-mn-preview] 能正常打开 preview 标签
checklist mobile CTA 已通过
```

已修复：

```text
票务外链在预览里被 [data-ticket-settings] 样式隐藏
→ 移除无差别的预览隐藏规则
→ checklist 10 / 10 通过
```

对应提交：

```text
9d9b0700 show the ticket link in visitor previews
```

其他已清理的旧测试：

```text
admin-platform：6 / 6
admin-stats：3 / 3
production-features：6 / 6
growth-tools：12 / 12
venue-maps：10 / 10
design-distinct：7 / 7
layout-review：4 / 4
template-02 自定义页：单跑通过

完整套件（workers=2）：281 passed / 4 failed。4 个失败单跑全部通过，属于并行时序抖动，不是产品回归。

02 手帐的“活动未开始”重复：模板自身已有 `data-oe-status`，`main.js` 又插入 `.event-status-badge`。已改为模板已有状态时不再自动插入，移动端 02 基线同步更新。
growth-tools 渠道统计：通过
component-adapters：4 / 4
template-component-systems：4 / 4
template-parity：3 / 3
checklist-complete：10 / 10
```

统计类失败的原因不是统计链路：测试只直接 fetch HTML，没有执行页面 tracker。已改为发送真实的 `/api/track` view 事件。

`production-features` 里另有两个真实缺口：

```text
heroFocalDesktop / heroFocalMobile 有状态和 CSS，但 inspector 没有入口
01 的 mobileHeroImage 被 onlyOneHero 分支隐藏
```

已补手机主图字段和焦点输入，并让焦点字段实时写入 CSS 变量。

分享设置的摘要一直显示“使用默认”也是真实 bug：

```text
renderPublishShare(state) 需要 state
close/input 监听器把 Event 当成了 state
```

已改为显式传 `state`，分享修改后摘要立即变为“已自定义”。

成本估算也修了真实持久化 bug：`mountCost` 调用了不存在的 `keyFor(projectId)`，异常被吞掉，刷新后数据全丢；已改用 `costKey(projectId)`。

阶段发布也修了真实逻辑 bug：`revealStages` 需要模块 key 数组，但传入的是 `[key,label]` 二元组，过滤结果永远为空，导致阶段发布根本没触发。现在逻辑用 keys，UI 仍用 pairs。

嘉宾 inspector 也补了缺失的类型选择：`guestTypes` 早就定义，但从未渲染，测试找不到 `[data-guest-type]`。现在提供个人/双人/乐队/团体/官方团队五个按钮。

## H. 建议顺序

```text
1. 修 E：03 pill 挤压、06 嘉宾信息重叠
2. 更新 A：统一 openPreview(popup)
3. 更新 B/C/D：旧手机壳、旧默认值、旧结构
4. 复核 F：统计、阶段发布、SEO、票务链接
5. 再跑完整 smoke
```

验收：

```text
完整 Playwright 全绿
phone-layout + content-stress 保持 53/53
视觉基线 2/2
```

---

## 备注

- 本文档不把失败项标成 `fixme`，避免掩盖真实回归。
- 预览 popup 的 helper 可复用 `content-stress.spec.mjs` 的 `openPreview`，建议抽到 `tests/preview-utils.mjs`。
- 所有截图基线为 Windows，跨系统需重新生成。
