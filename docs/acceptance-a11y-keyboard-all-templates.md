# 无障碍：8 模板键盘标题可达性

- 候选版本：Worker `7.28.74` / Studio `8.54.74`。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000，headless（非屏幕阅读器/真机）。
- 方法：从页面初始焦点连续按 Tab（每次约10ms），检测 `document.activeElement`（iframe 内取 contentDocument.activeElement）的内容可编辑 `data-oe-field`，直到 `eventName`。

| 模板 | 首次到 eventName 的 Tab 次数 | 聚焦标签 | 焦点 outline |
|---|---:|---|---|
| 01 | 30 | A | solid 2px |
| 02 | 30 | B | solid 2px |
| 03 | 21 | H1 | solid 2px |
| 04 | 22 | H1 | solid 2px |
| 05 | 21 | H1 | solid 2px |
| 06 | 23 | H1 | solid 2px（第22次先到日期date，可编辑） |
| 07 | 27 | A | solid 2px |
| 08 | 27 | A | solid 2px |

- 8/8 Title 字段都可由纯 Tab 聚焦，焦点样式为 solid2px，未出现不可达；0 Console error/pageerror。
- 之前07已验证：在该可编辑框直接键入，状态保存、刷新保留；Enter打开主视觉/分享、Esc关闭分享。本轮其它模板仅验证可达与焦点，不重复真实编辑全部模板。

## 未覆盖

- 未测全过程只用键盘是否能完成任务（每模板 Tab 步数不少；需继续检查深层字段/上传/裁剪/确认的键盘完成）。
- 屏幕阅读器可读名称、dialog内焦点陷阱、颜色对比、焦点顺序对低熟练度用户是否合理未测。
- 手机虚拟键盘/真机触摸、文本缩放200%、浏览器真实缩放未覆盖。
