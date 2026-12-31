# 引用清理：02 活动被活动精选引用后删除

- 候选版本：Worker `7.28.74` / Studio `8.54.74`。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、02-scrapbook。
- 默认02草稿的 `featuredActivities`: fa1→pa1、fa2→pa2、fa3→空；`schedule` 默认没有 `participationId` 引用。

## 真实 UI 路径与结果

1. 顶部页面切换「活动」→ 左侧「活动详情 2」→ 选择「舞台活动」→ inspector「删除」。
2. 删除后：`participation` 仅剩「嘉宾见面会」；`featuredActivities` 变为
   `fa1.participationId=""`、`fa2.participationId="pa2"`、fa3仍空。
3. 被删 pa1 的精选槽正确清空；无关的 pa2 引用没有被误清。
4. 点撤销后：两项参与活动恢复；`featuredActivities` 恢复 fa1→pa1、fa2→pa2。
5. Console error / pageerror：0。

## 未覆盖

- 日程 `participationId` 引用（默认草稿没有这类引用；需先通过UI建立）。
- 探索链接、摊位/制品、活动/嘉宾/指南等其它 collection 的删除清理与刷新后持久化。
- 删除后刷新/撤销后刷新、撤销重做多次分支。
