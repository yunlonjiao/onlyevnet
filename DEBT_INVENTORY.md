# OnlyEvent 屎山分布清单

> 历史快照（2026-12-05，v8 时期）。`!important` 的现状以
  `tools/important-baseline.json` 和 `tools/check-important-baseline.mjs` 的输出为准
  （2026-12-19 已降至 17 处，含 vendor）。当前执行记录见
  `docs/onlyevent-architecture-closing-2026-12-19.md`。

统计时间：2026-12-05  
统计口径：`v8/` 源码，不含 `vendor/`。
`!important` 以 `tools/important-baseline.json` 为准。

## 总量

```text
!important 总数：3239
涉及文件：69
```

历史变化：

```text
最初：6134
你指出问题时：5239
现在：3239
```

## 按模板样式目录

| 模板 | 样式文件 | 字节 | !important |
|---|---:|---:|---:|
| 02-scrapbook | 15 | 189,523 | 537 |
| 08-birthday | 9 | 60,548 | 386 |
| 07-tea-party | 11 | 51,889 | 286 |
| 03-creator-market | 10 | 61,012 | 263 |
| 04-creator-catalogue | 10 | 37,974 | 142 |
| 06-band-live | 11 | 44,838 | 92 |
| 05-live-poster | 7 | 50,843 | 72 |
| 01-ip-only | 6 | 30,911 | 67 |

02 一个模板占全部样式体积约 35%，是最大单体。

## 按文件的热点

| !important | 文件 | 说明 |
|---:|---|---|
| 395 | `v8/styles.css` | 编辑器 + 预览全局，1248 条规则 |
| 345 | `v8/templates/08-birthday/styles/style.js` | 08 主样式 |
| 136 | `v8/renderer/runtime-style/activities-program.js` | 活动日程覆盖 |
| 135 | `v8/templates/02-scrapbook/styles/qa-base.js` | 02 QA 覆盖层 |
| 134 | `v8/templates/03-creator-market/styles/overrideStyle.js` | 03 覆盖层 |
| 109 | `v8/templates/07-tea-party/styles/menuStyle.js` | 07 菜单 |
| 95 | `v8/renderer/runtime-style/activities-detail.js` | 活动详情 |
| 83 | `v8/renderer/runtime-style/activities-overview.js` | 活动总览 |
| 80 | `v8/renderer/runtime-style/fixes05.js` | 05 补丁 |
| 80 | `v8/renderer/runtime-style/late.js` | 后置覆盖 |
| 79 | `v8/renderer/runtime-style/fixes06.js` | 06 补丁 |
| 79 | `v8/templates/02-scrapbook/styles/components.js` | 02 组件 |
| 79 | `v8/templates/02-scrapbook/styles/qa-tickets.js` | 02 票务 QA |
| 77 | `v8/templates/02-scrapbook/styles/qa-social.js` | 02 社交 QA |
| 74 | `v8/templates/04-creator-catalogue/styles/fullBookStyle.js` | 04 画册 |
| 71 | `v8/templates/02-scrapbook/styles/pages.js` | 02 页面 |
| 71 | `v8/templates/03-creator-market/styles/marketStyle.js` | 03 集市 |

## 体积热点（JS）

| 行数 | 字节 | !important | 文件 |
|---:|---:|---:|---|
| 836 | 141,292 | 0 | `v8/templates/ip-only-visual-variants.js` |
| 712 | 62,633 | 10 | `v8/renderer/collections.js` |
| 496 | 39,800 | 0 | `v8/app.js` |
| 431 | 26,491 | 43 | `v8/renderer/main.js` |
| 307 | 33,328 | 3 | `v8/renderer/catalogue-book.js` |
| 281 | 32,588 | 5 | `v8/renderer/export.js` |
| 276 | 37,494 | 345 | `v8/templates/08-birthday/styles/style.js` |
| 264 | 13,804 | 0 | `v8/publisher.js` |
| 263 | 8,043 | 0 | `v8/templates/ip-only-core-contract.js` |
| 262 | 35,575 | 0 | `v8/templates/ip-only-variant-bodies.js` |
| 243 | 31,806 | 71 | `v8/templates/02-scrapbook/styles/pages.js` |
| 216 | 32,524 | 0 | `v8/renderer/ip-only-component-adapters.js` |

`ip-only-visual-variants.js` 是最大单文件，但当前 `!important` 已为 0，属于“大而不脏”，优先级低于样式覆盖层。

## 仍然存在的精确重复

### 1. visual-core（保留，已消除重复实现）

```text
03/04/05/06/07/08 styles/visual-core.js
每个 136B，全是 re-export
```

这不是债，是各模板入口。

### 2. visual-body（真正待处理）

```text
05-live-poster/styles/visual-body.js
06-band-live/styles/visual-body.js
07-tea-party/styles/visual-body.js
08-birthday/styles/visual-body.js
```

四份逐字节相同：

```text
每份 10,117B
重复总量约 30KB
```

这是当前最明确的重复删除目标。

## runtime-style 汇总

```text
18 个文件
154,446 字节
848 个 !important
```

热点：

```text
activities-program    136
activities-detail      95
activities-overview    83
fixes05                80
late                   80
fixes06                79
guide-access           58
```

这些是“运行时后置覆盖”，和模板覆盖层叠加，是 02/05/06 动画与布局难删的根源之一。

## 为什么 02 剩余 537 难删

实测失败点：

```text
删 display      → booth 搜索、收藏、心愿单交互失败
删 transform    → 自定义页面壳失败
删 responsive   → 02 入场动画失败
删 shared       → 02 入场动画失败
整表加 layer    → 390 / 1440 视觉全变
整表加作用域    → 390 / 1440 视觉全变
```

也就是说，02 剩余部分不是“冗余声明”，而是当前覆盖链的承重结构。

## 建议核对的顺序

### 第一优先：visual-body 四份合并

```text
收益：约 30KB 重复
风险：低
验证：05–08 视觉 + 模板一致性
```

### 第二优先：08 的 345

```text
单文件最大
已证明 size/spacing 不能整组删
需要按 section 逐块验证
```

### 第三优先：02 的 QA 覆盖层

```text
qa-base 135
qa-tickets 79
qa-social 77
```

这三层是 02 覆盖债的核心，应该合并/重写，而不是继续删属性。

### 第四优先：runtime 的活动三件套

```text
activities-program 136
activities-detail 95
activities-overview 83
合计 314
```

它们和模板样式互相覆盖，适合先画“谁覆盖谁”的层图，再合并。

### 第五优先：v8/styles.css 的 395

```text
编辑器 UI
没有游客视觉基线
但会破坏手机编辑器布局
```

上一轮整组删 451 导致 5 个手机编辑器用例失败，已回退。

## 不建议再做的事

```text
1. 按属性大类全模板批删
2. 给 02 整表加 @layer
3. 给 02 整表加作用域
4. 把 display / transform / overflow 当冗余删
5. 为降数字修改视觉断言
```

## 当前测试状态

```text
最近全量：300 passed / 1 failed
失败：venue-maps 02 eventName（顺序 flake）
单跑 venue-maps：10 passed
更早基线：301/301 无重试
```
