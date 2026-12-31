# 无障碍与低熟练度：首批基础检查

- 候选版本：Worker `7.28.73` / Studio `8.54.73`。
- 环境：本地预览、Chrome 159.0.8154.113、headless。非屏幕阅读器、非真机。
- 本报告是首批，不代表 WCAG 合规评估。

## 键盘路径（07 桌面 1440）

- Tab 第 27 次到画布 `eventName` 可编辑标题（contenteditable 链接）；焦点为 `solid 2px` 轮廓。直接键入「 键盘K」后 500ms 保存：
  - IndexedDB `eventName` = `BILIBILI ONLY 键盘K`
  - 状态 = 「已保存」
  - 0 错误
- Tab 第 16 次到「主视觉」按钮，焦点 `auto 1px`；按 Enter 打开右侧 inspector，首行「主视觉」，含「活动名称、图片与裁切」「上传」。
- Tab 第 4 次到「分享」按钮，按 Enter 后 `#shareDialog.open === true`，按 Escape 后为 false。
- 首次连续 Tab 30 次：经过返回主页、桌面/手机、分享/预览/发布、顶层页面及显示开关、内容入口、iframe 内品牌/导航；未发现焦点陷阱，所有焦点项浏览器均给出 outline（auto1–2px 或模板紫色 solid2px）。
- 未测 26 步较长：只抽测至 eventName；未验证键盘到达全部深层 field 与所有模板。

## 缩放布局等效检查

headless Chromium 的 Ctrl+= 不会改变 innerWidth/DPR（实测两次不变），因此不能称为真实浏览器菜单缩放验证。改用 CSS 视口等效：

| 目标 | 模拟视口 | 结果 |
|---|---|---|
| 1440 的 125% | 1152×800 | 8 模板加载、无横向溢出、0 错误 |
| 1440 的 150% | 960×667 | 8 模板加载、无横向溢出、0 错误 |

合计16组。真实浏览器缩放、200% 重排、文字放大（只放大字号）未测。

## reduced-motion

- 通过 `page.emulateMedia({reducedMotion:'reduce'})`，8 模板 1440。
- 8/8：读取时运行中且 duration>0 的 Web Animations 数为 0；正文可见（01 902、02 1665、03 1118、04 94、05 2213、06 1483、07 616、08 810 字符）；无横向溢出；Console/pageerror=0。
- 仅说明已减少动画，不评价动画关掉后的视觉/功能完整性；390 未测 reduced-motion；未测 `prefers-contrast`。

## 其余未覆盖

- 屏幕阅读器可读名称、ARIA errors、键盘焦点顺序的所有深层字段、对话框内焦点陷阱。
- 颜色对比、输入错误可感知性、文字缩放200%、手机真机虚拟键盘、触摸目标尺寸（已知手机头按钮40×30，未作为本项结论）。
- 减少动态下动态内容自动轮播是否停止，仅统计当前可见动画。
