# 反向操作：编辑中切换视图

- 候选版本：Worker `7.28.74` / Studio `8.54.74`。
- 环境：本地预览、Chrome 159.0.8154.113；07-tea-party。

## 07 桌面 1440

- 首页内容 → 主视觉 → 在活动名称 inspector input 输入「切页中测试」后**不等待失焦/保存计时**，立即点顶部「活动」页。
- 约700ms后：IndexedDB `eventName=切页中测试`，saveState「已保存」；当前画布标题「活动」，0错误。
- reload后 `eventName` 仍是「切页中测试」，保存状态已保存。

## 07 手机 390×844 DPR2

- 点「首页」展开 → 主视觉 → 活动名称输入「切页中测试手机」→ 立即点顶栏返回箭头。
- 约700ms后：IndexedDB `eventName=切页中测试手机`，保存状态已保存，0错误；返回后仍显示首页内容宫格。
- reload后 `eventName` 仍为「切页中测试手机」，状态已保存。

## 边界

- 只测07的活动标题输入、切换页面/返回；未测其它字段、在编辑其它对象（如嘉宾）时切到摊位、浏览器后退/前进。
- 不替代 beforeunload 离开保护（`docs/acceptance-save-reload-guard.md`）。
