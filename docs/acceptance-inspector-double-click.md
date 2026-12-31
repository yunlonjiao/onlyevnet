# 反向操作：双击删除后的“穿透点击”

- 候选版本：Worker `7.28.73` / Studio `8.54.73`（提交 `17ebc591`）。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、07-tea-party。

## 修复前复现（稳定复现两次）

1. 打开「同席的人」→ 选择小夏 g1（被 2 条应援内容和 2 条活动日程引用）。
2. 对 inspector 的「删除」按钮执行真实 `dblclick`。
3. 第一次点击删除了 g1，inspector 重渲染为下一位白雪 g2。
4. 同一双击的第二次点击落在 g2 的「签名小卡抽选」复选框上：该复选框原本已勾选，被取消。
5. 结果：`guests=[g2]`（正确，只删了 g1），但 `participation[3].guestIds` 从 `["g2"]` 变为 `[]`（错误，g2 还活着，却意外失去参与活动引用）；其它 g1 引用被正确删除。
6. Console error/pageerror：0；toast 空。两次运行结果一致。

对照：单击删除后 `guests=[g2]` 且 `participation[3].guestIds=["g2"]` 保留，说明意外变化来自第二次点击穿透，不是清理逻辑正常行为。

## 修复

在 `studio/app.js` 顶部 inspector 捕获阶段加最小防护：

```js
let lastInspectorClickTarget=null;
inspector.addEventListener('click',event=>{
  const repeated=event.detail>1&&event.target!==lastInspectorClickTarget;
  lastInspectorClickTarget=event.target;
  if(repeated){event.preventDefault();event.stopImmediatePropagation();}
},true);
```

- 只对 inspector 内、属于同一双击序列（`detail>1`）且目标已不同于上一次点击的 click 拦截。
- 删除按钮第一击仍正常执行；重渲染后同坐标的新控件不再收到第二击的默认动作/业务处理。
- 正常双击同一控件、键盘 Enter（`detail=0`）不受此规则影响。

## 修复后实测

| 操作 | guests | participation[3].guestIds | Console/pageerror |
|---|---|---|---|
| 双击删除小夏 | `[g2]` | `[g2]` | 0 |
| 单击删除小夏 | `[g2]` | `[g2]` | 0 |

8 模板 × 1440/390 smoke 16/16 通过（0 错误、无横向溢出、初始状态已保存）。

## 附带观察（未定性）

同一标题连续两次编辑（两次输入之间分别等 280ms、1 秒）再按一次撤销，会直接回到初始标题，历史按钮随即禁用；不是“两次单独撤销”。这可能是有意的输入会话合并，也可作为后续 UX 决定；本轮不修改。

## 未覆盖

- 其它删除入口/连续快速点击添加/保存等双击场景。
- 移动端触摸双击、两次独立快速点击（detail 不为 2）与键盘删除。
- 回退/重做后同一双击防护的状态。
