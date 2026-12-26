# OnlyEvent 前端架构收敛 — P3 验收报告

日期：2026-12-07  
范围：前端架构收敛工程 P1–P3

## 1. 结论

```text
P1 唯一来源           已完成
P2 模块契约           已完成
P3 长期质量约束        已完成工程侧门禁
P3 模板 09 实际验收    按用户决定暂缓
```

代码侧已经达到“新增模板只改模板目录 + 注册表”的结构。用户决定暂不创建模板 09，因此本目标以工程侧收敛完成收口，模板 09 验收路径与自动门禁保留。

## 2. 量化结果

| 指标 | 收敛前 | 当前 |
|---|---:|---:|
| 渲染器 `main.js` template id 分支 | 多处 | 0 |
| 运行期直接写 `state` | 12+ 处 | 0 |
| 01 专属 CSS `!important` | 0 | 0 |
| 01 共享 CSS `!important` | 71 次 / 29 规则 | 71 次 / 29 规则 |
| 跨模块完全重复规则 | 4 | 0 |
| 活动 CSS 双份加载 | 02–08 双份 | 已消除 |
| 模板专属活动 CSS | 01 特例 | 05/06/08 各自独立副本 |
| 编辑器 bundle | 202,981 B | 203,289 B |
| page-inspectors | 9,046 B | 8,184 B |
| 懒加载包复制状态单例 | 存在 | 构建门禁禁止 |
| 启动阶段 | 靠超时/消息推断 | `data-oe-boot` + 事件 |
| 模板注册完整性 | 无检查 | 单测强制 |

说明：

- 编辑器 bundle 略增，是模板配置和类型收口的结果；没有为了指标拆分。
- `!important` 没有清零；其中 50 次在共享前缀，21 次在 suffix/工具层（lightbox、social、hidden 等）。
- 4 条重复规则已清理；去重时保留最后一次出现，避免改变中间规则的层叠。

## 3. 已落地的结构

### 3.1 唯一模板归属表

```text
v8/renderer/template-style-plan.js
```

包含：

```text
通用活动样式
05/06/08 各自的活动 CSS 副本
05/06 runtimeFixes
01 componentAdapters
04 catalogue
07 mobileTemplate
02 entryTicket
```

`runtime-style.js` 和 `renderer/main.js` 不再写 template id 分支。

### 3.2 产物边界

```text
runtime-style/*.js                    人工维护源
runtime-style/generated/*-stripped.js 生成产物
runtime-style/generated/templates/*   模板专属生成副本
```

生成文件带：

```text
/* AUTO-GENERATED ... Do not edit. */
```

### 3.3 状态入口

运行期直接写 `state` 已归零：

```text
Street Manager        → projectStore.update
Simple Inspectors     → projectStore.update
Entry Animation       → setDeep
Item Mutations        → projectStore.update
```

启动迁移（startup/state-migration/chrome）仍是直接写，属于初始化，不算旁路。

### 3.4 启动阶段

```text
boot → state-ready → editor-ready → renderer-ready
```

页面写入：

```html
<html data-oe-boot="editor-ready">
```

并派发 `oe-boot-state`。

### 3.5 构建门禁

```text
懒加载包禁止包含 lazy-registry / project-store / template-editor / state-migration
编辑器 bundle ≤ 250KB
首屏 modulepreload 数量受控
```

## 3.6 CSS 例外制度

71 处 `!important` 已按模块固定预算，每类只能下降、不能增长：

| 类别 | 预算 | 原因 |
|---|---:|---|
| responsive | 38 | 手机断点覆盖桌面布局 |
| social | 19 | 第三方嵌入/分享控件 |
| fixMobile | 6 | 手机壳与安全区修正 |
| scrollbars | 5 | 滚动条隐藏 |
| hidden | 1 | `[hidden]` 工具规则 |
| hClip | 1 | 横向溢出保护 |

当前 01 公共样式实际 70 处（去重后少 1 处），全部落在上述类别。

## 3.7 生产构建冷启动实测

本地生产构建（无 TLS/无压缩，桌面 Chromium）：

```text
state-ready      263 ms
editor-ready     285 ms
renderer-ready   591 ms
LCP              376 ms
DOMContentLoaded 213 ms
资源数            7
传输量            431 KB
```

结论：编辑器 203KB 不是当前启动瓶颈，暂不拆。真实 4G/弱网和线上字段数据仍需补。

## 3.8 邮件注册与找回

产品决定：注册不发验证邮件，邮箱只用于找回密码。

已实现：

```text
邮箱注册（不发送验证邮件）
忘记密码邮件（30 分钟单次 token）
设置页修改找回邮箱（需当前密码）
Resend 发送通道
```

不再提供：

```text
邮箱验证链接
邮箱登录（仍用主办方名称登录）
注册验证邮件
```

安全与成本：

```text
token 只存 SHA-256 哈希
单次使用
重置 30 分钟过期
重置后清空所有会话
找回请求不暴露邮箱是否存在
注册每 IP 5/小时、20/天
找回每 IP 10/小时、20/天，每邮箱 5/小时、5/天
```

远端 D1 已迁移：

```text
users.email
users.email_verified_at（保留字段，不再作为找回前提）
auth_email_tokens
```

Resend 配置已完成：

```text
RESEND_API_KEY
EMAIL_FROM = OnlyEvent <no-reply@onlyevent.cn>
```

已做真实 smoke：注册、修改邮箱、请求重置、删除临时账号全部通过；品牌找回邮件 emailSent=true。

### 3.9 人工视觉抽检

2026-12-09：人工查看 02–08 桌面/手机首屏总览。

- 02 桌面首屏大面积浅绿留白：确认为设计，不是 bug。
- 03–08 首屏未发现断裂、遮挡或异常留白。
- 06 活动区可正常滚动展示。
- 02–08 内页尚未逐页人工验收。

结论：首屏无模板代码修复项；不因视觉抽检重构共享层。

## 4. 自动约束

```text
quality/tests/runtime-css.test.mjs             !important 预算、生成物同步
quality/tests/css-duplicates.test.mjs          重复 CSS = 0
quality/tests/css-importance-policy.test.mjs    !important 分类预算
quality/tests/dependency-boundaries.test.mjs   模板不依赖编辑器、渲染器不依赖具体模板
quality/tests/template-registration.test.mjs   目录/preview/registry/样式计划必须齐全
quality/tests/project-store.test.mjs           update 单一写入路径
quality/tests/state-write-boundaries.test.mjs  运行期模块禁止直接写 state
quality/tests/boot-state.spec.mjs              三阶段都出现
quality/tests/startup-budget.spec.mjs          state-ready <3s、editor-ready <6s
quality/tests/visual-baseline.spec.mjs         8 模板桌面/手机基线
quality/tests/email-auth.test.mjs             邮箱校验/token 哈希
quality/tests/email-auth.spec.mjs             邮箱注册/找回 UI
```

## 5. 验证结果

```text
typecheck             PASS
typecheck:editor      PASS
unit                  PASS
build budgets         PASS
8 模板视觉基线        2/2 passed（含启动/阶段用例 4/4）
```

全量 E2E（workers=1, retries=0）：

```text
单进程第一遍：309 passed / 1 failed
单进程第二遍：307 passed / 3 failed（20.8 分钟）
4 分片最终：310 passed / 0 failed（12.1 分钟）
```

已处理：

```text
phone-layout 摊位网格：等待 iframe 渲染
production-features boot：接受 editor/renderer 两种终态
04 票图：等待图片加载后再量垂直居中
断图测试：先滚动到 lazy 图片
截止日期表单：draw() 不再关闭已打开表单，保留草稿
```

cloud-boot-timeout 还暴露了真实日志问题：有本地项目时云端查询超时仍 warn；已改为 quiet。

状态注入已改到导航前，mobile KV 连续 5 次通过。最终分片全绿。

## 6. 模板 09 验收清单

创建模板 09 后必须满足：

```text
1. v8/templates/09-xxx/ 目录存在
2. 有 styles/ 目录
3. 有 09-xxx-preview.js
4. preview-registry.js 增加 09-xxx 条目
5. template-style-plan.js 有显式 plan 或明确使用 fallback
6. 运行 template-registration.test.mjs
7. 运行 visual-baseline（新增 09 基线）
8. 运行 startup-budget
9. 编辑/保存/发布/导出/统计继承检查
10. 全模板视觉无回退
```

如果模板 09 需要专属活动样式：

```text
复制生成副本到 generated/templates/09-xxx-activities.js
在归属表写 activity: activities09
不修改共享渲染器
```

## 7. 仍需用户决策

```text
A. 是否现在创建模板 09（需要设计/内容输入）
B. 4 条重复规则已完成 media-aware 清理
C. 是否试点把一个模板整体迁入 @layer（不建议现在做）
D. 是否需要继续拆 203KB 编辑器（建议先测真实冷启动）
E. 全量 E2E flaky 是否作为下一阶段专项
```

## 8. 不建议现在做

```text
推倒重写
为了清零 !important 硬删
一次性全量 @layer
为了文件数继续拆编辑器
为了消灭 templateId 造大型插件系统
```

## 9. 最终判断

```text
架构收敛工程：工程侧完成
新增模板成本：已从“改多个共享文件”降到“目录 + 注册表 + 测试”
模板 09：验收流程已准备好，等待模板本身
```
