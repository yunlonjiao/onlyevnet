# 08模板手机导航吸顶修复（.80）

- 2027-01-01 用户反馈：08顶部的四项导航「首页 / 安排 / 协力 / 须知」滚动时没有吸附。前一轮只测了顶部字标本体 sticky，漏看了手机宽度下这排导航实际来自 `.mobile-dock` 且位于页尾。
- 复现（修复前，390预览，scrollY=1353）：`header.nav` top=0（字标 sticky），但 `.mobile-dock` 是 `main` 之后页尾的 `position:static` 元素，滚到页中时不在视口；761–820px 因为只设≤760 display:flex 还会退化成 block 链接。
- 修复：
  - `studio/templates/08-birthday/body.js`：把 `.mobile-dock`（首页/安排/协力/须知）从 `<main>` 后移入 `header.nav` 内、`.wrap` 字标之后，删除页尾旧节点；没有复制第二份导航。
  - `studio/templates/08-birthday/styles/style.css`：该移动导航显示断点统一到≤820px（与08手机隐藏 `.nav .links` 一致），宽度内四等分；>820px 显式隐藏重复 dock（桌面用原顶栏链接）；`html.oe-edit .mobile-dock{display:none}` 仍生效，编辑态不显示。
  - 重新运行 `cloud/scripts/generate-template-style-sources.mjs` 更新 `styles/generated.js`。
- 修复后本地与生产390预览、滚到 scrollY=1353：`header.nav` `position:sticky` top=0/bottom=134、`wrap` top16-bottom74、`.mobile-dock` 父节点HEADER top74-bottom122（紧贴字标下）、宽390、document scrollWidth=390；无 console/pageerror。564、768、820同样通过，dock高48。821/1440检查 dock `display:none`，原 `.nav .links`显示，无重复导航。
- 导航点击实测（本地390预览）：首页回到scrollY0/top；安排→当前页activities；协力→guests；须知→guide。切页后目标区 `#activities` top194，sticky header bottom134，目标不被遮挡；本地与生产0错误。
- 发布：提交 `4d5f5cca`（fix(08): dock mobile navigation under sticky header; bump studio 8.54.80），部署为 Worker `7.28.80` / Studio `8.54.80+bf8db5cffc4c`，Worker version `046963b2-bd7a-4257-9246-133592e2245d`，回滚 `c59b8471-dc57-4fe3-abdb-2b68c15bfdeb`；部署前 D1 备份 `Documents/OnlyEvent-backups/2027-01-01/d1-2027-01-01_090315.sql`。
- `test` 账号下已下线草稿项目 `test验收-20270101-标题规则` 保持原样，本轮未修改生产项目内容。
