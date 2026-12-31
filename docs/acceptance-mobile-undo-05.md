# 05 手机撤销/重做输入框不同步修复

- 候选版本：Worker `7.28.74` / Studio `8.54.74`（提交 `aee671fd`）。
- 发现来源：第三轮独立盲测 05 手机（报告见 `docs/acceptance-blind-round3-01-05.md`）。
- 环境：本地预览、Chrome 159.0.8154.113、390×844 DPR2、触屏上下文。

## 复现（05 手机）

路径：390 打开 05 → 点底部高亮「首页」展开宫格 → 「主视觉」→ 在 inspector 的活动名称输入框改为「舞台星夜2027」→ 等「已保存」→ 点顶栏「撤销」。

| 时刻 | input.value | IndexedDB / 画布 |
|---|---|---|
| 改完 | 舞台星夜2027 | 舞台星夜2027 |
| 点撤销后 | **舞台星夜2027（旧 UI 残留）** | BILIBILI ONLY（实际已撤销） |
| 点重做后 | 舞台星夜2027 | 舞台星夜2027 |

撤销/重做按钮的 disabled 状态正常切换，0 错误。刷新后 state 与输入值都正确，说明数据是恢复了，只是当前 inspector 的输入框未重绘。

## 根因

之前的 R1-03 修复只检查 `#fieldInput` 并调用 `openFieldInspector(fieldPath)`。05 手机「主视觉」是普通 page inspector，其活动名称输入框带 `data-sync-path="eventName"`，不是 `#fieldInput`，用状态替换后没有人刷新它的 value。

## 修复（`.74`）

`studio/editor/studio-history-restore.js` 的 restore() 在 `replace(next)` 后用新 state 同步 `#inspector [data-sync-path]`：

- 支持 input/textarea/select 的 value；checkbox 用 checked；
- 不确定路径时赋空串/取消勾选；
- 保留原有 `#fieldInput` 重新打开逻辑。

## 验证

| 用例 | 结果 |
|---|---|
| 05 手机撤销 | input、state、画布全部 = `BILIBILI ONLY` |
| 05 手机重做 | 三者全部 = `舞台星夜2027`；0 错误 |
| 05 桌面主视觉 inspector 输入→撤销→重做 | input = BILIBILI ONLY → 舞台星夜2027，0 错误 |
| 08 手机条目 `data-key="title"` 输入→撤销→重做 | input、state、列表均正确切回/恢复，无回归 |
| 8 模板 ×1440/390 smoke | 16/16 通过，0错误，无横向溢出 |

## 边界

- 仅验证 `data-sync-path` 文本输入（含 checkbox 逻辑实现但未单测 checkbox）；其它动态字段/列表由原有 `openCollectionManager` 路径重建，抽查了08条目标题。
- 不涵盖同时打开多标签、网络中断或保存失败时撤销。
- 已部署 `.74`，线上 `/health` 7.28.74，Studio `8.54.74+7c14a2474685`。
