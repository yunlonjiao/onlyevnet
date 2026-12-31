# 无障碍：桌面撤销/重做可访问名称 + 8模板名称扫描

- 候选版本：Worker `7.28.75` / Studio `8.54.75`（提交 `527ac208`）。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、Chrome DevTools `Accessibility.getFullAXTree`。

## 发现

07桌面的可访问性树中，桌面 `undoBtn`/`redoBtn` 的按钮可读名称是 `↶` / `↷` 本身，而不是「撤销/重做」：虽然按钮有 `title="撤销"`，但可见符号文本优先被作为名称。此前 R2-04 只把手机按钮改成可见文字并保留 aria-label，桌面仍为纯图标。

## 修复（`.75`）

`studio/index.html` 桌面按钮增加显式 `aria-label`：

- `#undoBtn`：`aria-label="撤销"`
- `#redoBtn`：`aria-label="重做"`
- 视觉仍是 `↶` / `↷` 图标，不影响布局和 title。

## 修复后实测

- 07及全部8模板的 AX 树中按钮名出现「撤销」「重做」；不再以 `↶`/`↷` 作为可读名称。
- 8模板桌面无名称的交互角色（button/link/textbox/checkbox/radio/combobox/menuitem/tab/searchbox/spinbutton/switch）数量：

| 模板 | 交互节点数 | missing name |
|---|---:|---:|
| 01 | 50 | 0 |
| 02 | 49 | 0 |
| 03 | 41 | 0 |
| 04 | 41 | 0 |
| 05 | 41 | 0 |
| 06 | 42 | 0 |
| 07 | 47 | 0 |
| 08 | 47 | 0 |

- 所有检查页面 Console/pageerror 0（前轮已覆盖）。桌面撤销/重做功能本身未改，前轮已验证。

## 边界

- 这里只检查可访问名称是否非空、撤销重做名称是否清楚；不评估名称是否对每个角色都最佳。
- 未测屏幕阅读器实际朗读、对比度、ARIA 描述/状态（如 disabled 是否被读出）、dialog内焦点陷阱、键盘全流程。
- AX 树只取初始首页状态；打开 inspector/dialog 后新增的控件名称未全面扫描。
