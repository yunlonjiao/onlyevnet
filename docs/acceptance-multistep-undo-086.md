# 全量验收：多步撤销、重做与撤销分支（.86）

- 2027-01-01；线上 Worker `7.28.86` / Studio `8.54.86`；test 账号；仅用带图副本 `prj_67f2cb1fc3ae4197a47ac3a6a7f0339b` 的 Studio，不动原件。本轮无代码改动。
- 对应覆盖账旧行 4.7「连续多步撤销、撤销分支」未开始；本轮首次实测并记录编辑会话分组行为。

## 首次测试发现：同字段连续输入会合并成1个历史点（按设计，不判缺陷）

- 打开副本 Studio → `button[data-page-tool="hero"]` 主视觉。初始 `#undoBtn` aria-label「撤销」/`#redoBtn`「重做」，均disabled。三行基线 `heroTitle1=""`、`heroTitle2="活动-202"`、`heroTitle3="70101"`。
- 在同一 inspector 中连续3次 fill `heroTitle1` 为「撤销步骤一」「撤销步骤二」「撤销步骤三」（每次等1.4s）。按钮变可撤销，但点撤销1次直接回空白、`undoDisabled=true`。
- 读 `studio/editor/inspectors/field.js`：同一次 inspector 会话内第一个 `input` 时 `checkpoint(); started=true`，之后同会话 input 继续复用这一个快照；`studio-history.js` 的 backward/forward 为简单不可变快照栈，undo/redo 本身正常。故同字段连续输入合并是一次编辑会话策略，不是多步历史栈丢失。该次点一次撤销已回基线。

## 分步骤真实编辑 → 逐步撤销/重做

- 为形成多个独立编辑会话，每次输入并保存后重点一次 `button[data-page-tool="hero"]` 重新打开 inspector，再输入下一步（等价于真实先结束一次编辑再继续编辑）。
- 输入后状态：
  1. 「撤销步骤一」：undoEnabled。
  2. 「撤销步骤二」：undoEnabled。
  3. 「撤销步骤三」：undoEnabled。
- 逐步点 `#undoBtn`：
  - undo1 → `heroTitle1="撤销步骤二"`，undo/redo均enabled。
  - undo2 →「撤销步骤一」，undo/redo均enabled。
  - undo3 → `""`，undoDisabled=true、redoEnabled。
- 逐步点 `#redoBtn`：
  - redo1 →「撤销步骤一」。
  - redo2 →「撤销步骤二」。
  - 重做栈按快照顺序正确回放（redo2后redo仍可继续到步骤三但未再点；随后故分支验证）。

## 撤销分支

- 在 undo 到「撤销步骤二」状态下重新打开 inspector，输入「新分支值」：当前值「新分支值」，undoEnabled，**redoDisabled=true**（分支丢弃了可重做到的「撤销步骤三」）。
- 点撤销 →回到「撤销步骤二」（不是旧分支步骤三）。再继续撤销1 →「撤销步骤一」，撤销2 →基线空。无pageerror/0console error。

## 恢复与落库

- 最终 `heroTitle1=""`、undoDisabled=true、redoEnabled；`#saveState`显示「已保存」。脚本结束后用云端 `GET /api/config` 复核该副本：`eventName=test验收活动-20270101`、`heroTitle1=""`、`heroTitle2="活动-202"`、`heroTitle3="70101"`、`heroImage`仍为原先 `https://onlyevent.cn/media/uploads/usr_e836…/6191d683….webp`，version变为 `2027-01-01T04:10:15.773Z`。没有留下撤销测试文本或破坏主图。
- 边界：只测同一 `heroTitle1` 文本字段的多步+分支；未测80步上限、4MB字节预算淘汰、跨刷新/重开历史持久（当前内存栈预期不持久）、多字段交错撤销、删除后多步撤销、同时协作者分支。未测的内容仍不声称通过。
