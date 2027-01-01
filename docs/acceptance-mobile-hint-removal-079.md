# `.79`：按用户要求删除手机页面编辑提示条

- 2027-01-01；用户来图明确指出图3「点按页面，展开可编辑内容」可以删了。
- 变更：`studio/mobile/mobile-native.js` 删除 `.mn-pages-hint` 的 DOM 注入；`studio/styles.css` 删除 `.mn-pages-hint` 规则（无其它消费者）。触控目标、同页预览切换和其它 `.76–.78` 改动保留。
- 提交 `367cc634`（fix(mobile): remove page edit hint; bump studio 8.54.79），部署为 Worker `7.28.79` / Studio `8.54.79+962cb30d83c5`，Worker version `c59b8471-dc57-4fe3-abdb-2b68c15bfdeb`，回滚 `02f13ab1-93db-42e5-9a9d-969df33b04ab`；部署前 D1 备份 `Documents/OnlyEvent-backups/2027-01-01/d1-2027-01-01_085407.sql`。
- 本地390与生产390真实 Chromium 均验证：`.mn-pages-hint`=0、提示文案不存在、`#mNativeApp` 正常显示、顶栏按钮最小44、无横向溢出、0 console/pageerror。
- 关于08顶栏：实测顶部带蛋糕图标字标绑定 `brandName`，位于 `position:sticky` 的 `header.nav` 内，滚动后仍固定在顶部；下方大号 `h1` 绑定 `heroTitle`，会随页面滚走。本轮未改08绑定，待用户明确是保持独立品牌还是要求跟随活动名称。
