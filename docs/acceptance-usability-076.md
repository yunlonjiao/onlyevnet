# 产品规则修改进度（一）：键盘焦点与手机操作入口

- 发布日期：2027-01-01；线上 Worker `7.28.76` / Studio `8.54.76+31d5ca9b3d9e`。
- 测试账号：`test` 已成功登录生产后台，当前账号有 0 个项目。只登录查看，没有创建/改写项目。

## 已修复：键盘进入图片编辑器后焦点

- 07主视觉：键盘 Tab 16 次到「主视觉」→ Enter，打开后焦点落在「活动名称」输入框；再 Tab 1 次到「＋上传」→ Enter 可打开文件选择器 → Esc 关弹窗后焦点回到上传按钮。
- 01主视觉：打开后焦点在第一行 `heroTitle1`；Tab 1 到第二行，2 到第三行，3 到上传；Enter/Space 原生可用；Esc 同样回到上传。
- 03「横幅」、04「封面图」：打开后焦点直接落在「＋上传」/ `#replaceImage`，0 Tab 即可 Enter。
- 其它 `image.js` 图片编辑面板打开时也聚焦 `#replaceImage`/`#removeImage`。
- 变更文件：`studio/editor/inspectors/page-entry.js`、`page.js`、`image.js`（提交 `97df481e`）。

## 已修复：手机触控目标 + 同页预览切换

> 2027-01-01 后续：用户明确「图3可以删了」，原先新增的「点按页面，展开可编辑内容」提示条（`.mn-pages-hint`）已从手机页面移除，见 `.79` 变更记录；触控与同页预览改善保留。

- 手机顶栏返回按钮：实测44×44；撤销/重做/预览/发布均为46×44；按钮间距8px；8模板×390下 .mn-actions buttons 最小宽高44、头部可滚宽390=客户宽390，无横向溢出，0错误。
- 顶栏「预览」以前打开 `/preview` 新标签（本地404）。现在进入已有的同页预览：隐藏编辑面板、iframe进入 `oe-preview`；预览栏显示「返回编辑」，点击回到原编辑页面（实测07）。
- 手机页面首页增加提示「点按页面，展开可编辑内容」；页面→内容的折叠导航仍然保留。
- 保持未启用按钮的 disabled 原样，仅把可点击尺寸扩大。
- 变更文件：`studio/mobile/mobile-native.js`、`studio/styles.css`（提交 `7c430556`）。

## 验证

- 03/04焦点：键盘打开后 active=`＋上传`/`#replaceImage` inInspector。
- 07 preview toggle：点击预览后 appHidden=true、viewVisible=true、`oe-preview`；点返回编辑后 appHidden=false、title=页面、无错误。
- 8模板390触控/溢出 smoke：8/16值（见下）：每模板5个头部按钮最小W/H=44，headW=headCW=390，document sw=cw=390，errors=0。
- `node --check` 修改JS通过，`sync-web`通过。

## 其它状态

- 版本已提升至7.28.76/8.54.76并部署，D1备份 `docs`和部署日志另记。
- GitHub推送仍可能受连接重置影响，待重试；本地已有旧待推提交+本批提交。
- 用户要求的产品规则其余部分（标题体系、术语、临时新增、320、双端主图独立/继承）仍在继续实施，不在本报告宣称已完成。
