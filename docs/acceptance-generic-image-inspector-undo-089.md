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

## 追加真实回归：guide item图片（同 `.89`，非map槽位）

- 在Studio页面导航 `.page-nav [data-page="guide"]`→侧栏 `button.sidebar-content-row[data-open-item="0"]`「交通到达」。Item inspector有 `data-media-path="guide.items.0.image"` 上传/`data-remove-media="guide.items.0.image"` 移除（通用collection媒体按钮，撤销由historyRestore的collection selection路径重开）。
- 真实上传 `oe-red.png`→裁切弹窗标题「交通路线图 / 入口示意图」→确定：cloud `guide.items[0].image=https://onlyevent.cn/media/uploads/usr_e836…/370d6515-d40e-45e7-8d89-0305c6dba696.webp`，save「已保存·云端已同步」，inspector显示「移除」。
- 点移除→cloud img空，save同步，inspector「＋上传」。
- 点 `#undoBtn`→cloud恢复同URL，version变，save同步；**inspector正确重新显示「移除」按钮**，按钮带 `data-remove-media="guide.items.0.image"`，0pageerror。再点移除清理→cloud img空、save同步。
- 说明`.89`不仅map，一个非map的指南item图片也通过了撤销重绘。其它票务/嘉宾/社团制品图等仍未逐一确认。
- 当时票务「普通票」赠品图item尝试不稳定：多次从 `data-media-path="tickets.0.image"` 上传后，有一次面板变「移除」但save状态显示暂停同步、cloud空；加入诊断日志/重开后几次又表现为保存普通已保存、面板回＋上传、无config PUT。当时暂不判缺陷、不列通过；随后下节已解明为测试等待/缓存并确认通过。当时测试后cloud tickets[0].image="" 且guide0.image=""。

## 票务赠品图 item 最终确认（同 `.89`，追加）

- 后续查明前几次不稳定主要来自测试时序/缓存，不是产品行为已证实失败：打开「票务」管理后需要等 `button[data-open-item="0"]` 可见；点击后需等 inspector 文本含「普通票」才可操作；另外云版本已前进时，state里的 `onlyevent-cloud-config-version:prj_448…` 必须刷新为云端version，否则Studio保存会短暂按旧版本暂停。
- 真正等item inspector就绪后再次上传 `oe-red.png`→裁切「票务赠品图」→确定：**成功**，cloud `tickets[0].image=https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/3fd9fdeb-96eb-4a6a-99b4-75b962586e18.webp`，version前进，save「已保存·云端已同步」，inspector显示带 `data-remove-media="tickets.0.image"` 的「移除」。
- 随后用云端ticket图重新载入并刷新本地version：移除→cloud img空、save同步、inspector「＋上传」；撤销→cloud恢复同一URL、version变、save同步、**inspector正确重新显示「移除」按钮**；再移除清理→cloud空、save同步，0pageerror。
- 结论：票务赠品图item的上传、移除、撤销重绘、清理均真实通过；此前“未定论”是测试等待/缓存问题，不列产品缺陷。其它未测槽位仍未一一验证。
