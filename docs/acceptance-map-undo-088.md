# 全量验收：场地图上传→移除→撤销后 inspector 同样未重绘（.88）

- 2027-01-01；线上 `.87` 发现，`.88` 修复；test账号原项目 `prj_448d…`。测后原项目 `venueMap.image=""` 已恢复空，未重新发布公开站（公开站本轮未变）。
- 延续 `.87` 主视觉撤销bug，检查其它图片inspector：page-tool中「场地图」`button[data-page-tool="map"]` 打开 `#inspector`：场地图／场地图／自动保存／场地图／＋上传（`#replaceImage`）／更多场地地图／`#addMoreMap`。它与hero面板不同，不含 `[data-hero-image]`，所以 `.87` 定向修复未覆盖。

## 在 `.87` 真实复现

- 首次尝试因陈旧本地态 `saveState="云端有更新，已暂停同步"`，上传不落云（cloud venueMap.image保持空）；未判功能通过，重新打开后再测。
- 干净重试：点 `#replaceImage` 选真实 `oe-red.png`，出现裁切弹窗标题「场地图」→确定。`201 POST /api/upload`后 cloud `venueMap.image=https://onlyevent.cn/media/uploads/usr_e836…/39d95640-ea70-47af-b552-e88b05584ba6.webp`，save「已保存·云端已同步」，inspector显示「移除」`#removeImage`。
- 点移除→cloud venueMap.image空、save同步、inspector「＋上传」。
- 点撤销→cloud venueMap.image恢复同一URL、version变，save同步；但 inspector **仍是「＋上传」**，按钮仍只有 `#replaceImage/#addMoreMap`，无 `#removeImage`；1.5秒后仍陈旧。与主视觉bug同类，state/云已恢复而DOM派生图片控件不刷新。

## `.88` 修复

- `studio/editor/studio-history-restore.js`：`bindHistoryRestore` 增加接收 `openImageInspector`。在回填文本inputs/renderCustomPageRows后，新增：若当前 inspector含 `#addMoreMap`（venueMap图片面板唯一控件）→ `openImageInspector('venueMap.image')` 重开，然后return。保持已有hero分支在前。
- `studio/app.js` 调用 `bindHistoryRestore({…,openImageInspector})` 传入已有的集合媒体openImageInspector。
- 版本升 Worker `7.28.88` / Studio `8.54.88`；提交 `aa6dbfa1`；Worker version `80fd4bf5-8434-4eb6-b2b1-116d0740d257`；回滚 `.87` `8b48380e-dc4e-4d8a-b8ef-f0576deaa8ff`；部署前备份 `d1-2027-01-01_123552.sql`；wrapper/health/schema20通过。

## `.88` 生产回归

- 云端初始map为上次撤销恢复的 `…/39d95640….webp`；打开Studio场地图 inspector正确显示「移除」，`#removeImage` count1。
- 移除→cloud map空、save同步、inspector变「＋上传」。
- 撤销→cloud map恢复同一URL（sameURL）、version变、save同步；**inspector重新显示「移除」，`#removeImage` count1，同时#addMoreMap保留**；0pageerror。
- 再点移除清理→cloud map空、save同步，最终恢复原项目无场地图状态。
- 仍未测其它图片面板（guide item图片、票券/嘉宾/社团制品图等）的撤销重绘是否同样需要通用化；本轮只修复并验证已复现的场馆地图 path。
