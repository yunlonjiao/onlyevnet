# 收尾第4轮：01模板日程空日期显示DAY序号（.94–.95）

- 2027-01-01；线上最终Worker `7.28.95` / Studio `8.54.95`；真实Chromium + test原件 `prj_448d…`。B11裁定：空日期自动显示DAY1/DAY2，填写5月1日显示真实日期，清空恢复DAY1；输入placeholder「留空时自动显示 DAY n」；DAY1不得自动写入真实`schedule[].day`，也不改写已存在真实值。

## 根因与实现（`.94`）

- 旧`studio-state-normalize.js`把缺失day设为`'DAY 1'`；`renderer/collections.js` renderSchedule把所有空day都fallback成DAY1，导致第二条空日程也显示DAY1且分组同日；首页时间线镜像仍按raw空day分组；`renderer/participation.js`关联活动meta也固定DAY1。编辑器`item-html.js`只有url/registrationUrl placeholder，day无提示。
- 新共享`studio/shared/schedule-day.js`：
  - `scheduleDayFallback(index)` → `DAY ${index+1}`。
  - `scheduleDayLabel(item,index)` → `String(item.day??'').trim()`非空则原样，否则fallback；纯展示，不回写。
- `collections.js`：renderSchedule normalized.day用helper（按state数组其index）；`renderHomeMirrors` timetable也先用helper给每个item推导day再分组/排序/渲染h3，空日不再合并成无名一组。
- `participation.js`：关联日程meta的`<span>`用`scheduleDayLabel(row,index)`。
- `studio-state-normalize.js`：day不再填'DAY 1'，保留字符串；缺失/非字符串归空`''`。不改已有`'DAY 1'`值（可能真是用户输入）也不改starter默认。
- `item.js`调用itemFieldsHtml传入collection/index；`item-html.js`只对`collection==='schedule' && key==='day'`给placeholder，用fallback序号而非当前日期值。
- `.94`提交 `28fd3ce1`；Worker `7.28.94` version `6cdbd372-a8d0-4683-b5f8-32e2c139a018`，回滚 `.93` `98749b16…`，备份 `d1-2027-01-01_170016.sql`。

## `.94`真实UI发现：清除日期后placeholder残留旧日期 → `.95`

- 真实Studio原件4条日程初始实际都存`'DAY 1'`（starter默认，不是空）。进入「现场企划」→「活动日程4」→点第1/2条。
- `.94`清空第2行后云端day1已`""`、canvas显示DAY2、tabs为DAY1/DAY2；重新打开该条placeholder变DAY2。但从`5月1日`清空第1行时，同一次渲染placeholder仍残留「留空时自动显示 5月1日」，因为placeholder用scheduleDayLabel取了当前值；需要修。
- `.95` `schedule-day.js`独立导出`scheduleDayFallback(index)`，item-html placeholder只用该序号函数，永不取item.day当前日期值。提交 `9d2420bc`；Worker `7.28.95` version `050ddd47-d122-4708-9608-9dd67e1e56ce`，回滚 `.94` `6cdbd372…`，备份 `d1-2027-01-01_170813.sql`（.95首次部署在只读inspect-db遇瞬时失败，Worker未上传；等待30s重试成功）。

## `.95` 生产真实UI回归（Studio + cloud config逐次轮询）

原件基线day `["DAY 1","DAY 1","DAY 1","DAY 1"]`。页面用生产Studio的liveFrame `/studio/render`（非本地render.html）真实DOM读值：

| 操作 | 真实输入/placeholder | cloud `schedule[].day` | 画布timetable `em` / 日tabs |
|---|---|---|---|
| 初始第1条 | value DAY 1；placeholder 留空时自动显示 DAY 1 | DAY1,DAY1,DAY1,DAY1 | DAY1；tabs可能单日隐藏 |
| 清空第1条 | value ""；placeholder DAY1 | "",DAY1,DAY1,DAY1 | row0 **DAY 1** |
| 第2条初始（尚未清空，真实值DAY1） | value DAY1；placeholder **留空时自动显示 DAY 2** | 未变 | row1真实值DAY1 |
| 清空第2条 | value ""；placeholder DAY2 | "", "", DAY1,DAY1 | row1 **DAY 2**；tabs **["DAY 1","DAY 2"]**；重开该条仍placeholder DAY2 |
| 第1条填 `5月1日` | value 5月1日；placeholder DAY1 | "5月1日","",DAY1,DAY1 | row0 **5月1日**；tabs **["5月1日","DAY 2","DAY 1"]** |
| 再清空第1条 | value ""；**placeholder立即 DAY 1**（不再残留5月1日） | "", "", DAY1,DAY1 | row0 **DAY 1**；tabs **["DAY 1","DAY 2"]**；重开第2条placeholder仍DAY2 |
- saveState每次最终「已保存 · 云端已同步」；0pageerror。清空后的cloud raw严格是空字符串：证实normalize未把DAY1写回真实字段。
- 测试finally用认证API恢复4条原始DAY1（与基线逐项一致），随后Studio「更新网站」200 PUT，admin卡回「已发布」；最终cloud days全DAY1/version约09:10:25.435Z。

## 范围与未验证

- 本轮真实UI只针对01模板主日程+tabs+编辑器placeholder。`timeline` mirror只在08模板body存在；原件的participation与schedule未关联，因此`renderHomeMirrors`/`participation.js`共享fallback改动本轮未实机触达，仅同一helper逻辑+syntax检查，将在八模板复核留意。已有真实DAY1字符串不改写；新建/清空空date才展示自动编号。
