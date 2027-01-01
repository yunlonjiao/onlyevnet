# 全量验收：通用图片 inspector 的撤销重绘收敛（.89）

- 2027-01-01；线上 `.88` 已对map加了 `#addMoreMap` 特例；本轮把 `.87/.88` 的按面板补齐收敛成通用路径跟踪。线上最终 Worker `7.28.89` / Studio `8.54.89`。原件 `prj_448d…` 测后 `venueMap.image=""`；无新数据/无发布更新。
- `.87/.88`历史缺陷：undo后状态/云恢复但图片inspector仍停留旧DOM。hero与venueMap先分别补了data-hero-image/#addMoreMap分支；其它通用 `#replaceImage` 图片面板未覆盖，且每加一种面板就加特例不可持续。

## 实现 `.89`

- `studio/editor/studio-collection-media-actions.js`：在 `openImageInspector(path)` 入口记录模块内 `lastImageInspectorPath=path`（包括hero路由和所有通用image inspector调用）；返回 `getImageInspectorPath()`。
- `studio/app.js`：调用 `bindHistoryRestore` 时传入 `currentImageInspectorPath: collectionMedia.getImageInspectorPath`。
- `studio/editor/studio-history-restore.js`：保留 hero 的 `[data-hero-image]` 分支；把原来的 `#addMoreMap` map特例改成：若当前 inspector 有 `#replaceImage` 且 `currentImageInspectorPath()` 非空 → 调既有 `openImageInspector(该path)` 重绘并return。这样统一覆盖 map/guide item图/tickets/sponsors/guests/socialLinks/booths/products/updates 等所有使用通用image inspector的面板（代码路径一致；仅map做了真实浏览器回归）。
- 版本升 Worker `7.28.89` / Studio `8.54.89`；提交 `336ae130`；Worker version `e3eefc4e-dd78-4cdc-b86e-bb1e4308c0f4`；回滚 `.88` `80fd4bf5-8434-4eb6-b2b1-116d0740d257`；D1备份 `d1-2027-01-01_123937.sql`；部署wrapper/health/schema20全通过。

## `.89` 回归（通用路径的代表：map）

- 首次新context打开又遇一次「云端有更新，已暂停同步」、上传未落云；脚本按安全条件停止，云端未覆盖。重开重试成功：上传 `oe-red.png`，云端 map=`https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/7c978a1c-c438-4a2a-9359-8c6bd35f45f6.webp`，save「已保存 · 云端已同步」，inspector「移除」`#removeImage`/`#addMoreMap`。
- 移除→cloud map空、save同步、inspector「＋上传」。
- 撤销→cloud map恢复同一URL、version变、save同步；**inspector重新显示「移除」，`#removeImage`和`#addMoreMap`按钮都恢复**（说明 `getImageInspectorPath()`=venueMap.image起作用）。0pageerror。
- 再移除清理→cloud map空、save同步。最终恢复原件无场地图状态。
- 未逐一手测其它通用槽位（guide item图、票务图、嘉宾图、社团制品图、公告图等）；它们代码走同一`openImageInspector`记录/History重开路径，但需后续真实UI复核。Hero分支此前`.87`已单独回归，仍保留。
