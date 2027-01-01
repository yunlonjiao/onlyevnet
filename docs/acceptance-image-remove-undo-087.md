# 全量验收：主视觉上传→移除→撤销后 inspector 未重绘缺陷（.87）

- 2027-01-01；线上 `.86` 发现真实缺陷，修复部署 `.87`；test 账号原项目 `prj_448d530…`。测后原项目 heroImage恢复空、mobileHeroImage空；未重新发布公开站，公开站仍无主图（原项目本来也没有）。

## 在 `.86` 复现

- Studio原项目「主视觉」初始：「尚未设置主图／主图（桌面）／＋上传」。cloud `{hero:"",mobile:"",version:…04:23:16}`。
- 真实 filechooser 上传 `oe-blue.png`，裁切弹窗确定：出现 `201 POST /api/upload`、cloud hero=`https://onlyevent.cn/media/uploads/usr_e836…/b57007fb-300a-464d-bb79-3787a00b2640.webp`，mobile仍空，Save「已保存·云端已同步」，inspector：「手机沿用桌面主图／主图（桌面）／移除」。
- 点 inspector 内 `[data-hero-image-remove="heroImage"]`「移除」：cloud hero空、save「已保存·云端已同步」、inspector「尚未设置主图／＋上传」，Undo enabled。
- 点 `#undoBtn`：cloud hero恢复同URL、version更新、save「已保存·云端已同步」；但 inspector **仍显示「尚未设置主图／＋上传」**，找不到「移除」按钮。重新打开Studio后 inspector正确显示「手机沿用桌面主图／移除」，说明state/云已恢复但当前面板DOM陈旧。
- 根因代码：`studio/editor/studio-history-restore.js` 的 `restore(next)` 用 `replace(next)` 更新状态，只遍历 `#inspector [data-sync-path]` 回填文本 input，然后只对 `fieldPath` 字段 editor / collection row 重开 inspector。主视觉图片 inspector 由 `[data-hero-image]` 控件组成而非data-sync-path，既不重开也不更新，因此显示旧图片占位状态。其它纯派生控件也可能有类似边界，本次先修经证实的hero图片panel。

## 修复 `.87`

- `studio/editor/studio-history-restore.js`：在回填文本 inputs/`renderCustomPageRows()` 后，若 `document.querySelector('#inspector [data-hero-image]')`，调用已有 `openFieldInspector('heroImage')` 后返回。已有路由会按模板 `bannerOnly` 或heroTitleInspector重开正确面板，无新组件。
- 版本升至 Worker `7.28.87` / Studio `8.54.87`；提交 `c2079749`；Worker version `8b48380e-dc4e-4d8a-b8ef-f0576deaa8ff`，回滚 `.86` `a48e27d7-fe59-4f8f-a520-5185cfd81a22`，D1备份 `d1-2027-01-01_122612.sql`。部署wrapper/健康/schema20通过。

## `.87` 生产真实回归

- 初始 cloud hero空/mobile空。再次 filechooser 上传 `oe-blue.png`→裁切确定：cloud hero=`https://onlyevent.cn/media/uploads/usr_e83600c64afb433985eab958f6e18db1/dc1c4fb8-d82f-4165-89b4-ef57ab1d039c.webp`，mobile空，save云端已同步，inspector显示「手机沿用桌面主图／移除」。
- 点「移除」：cloud hero空，save同步，inspector变「尚未设置主图／＋上传」。
- 点 `#undoBtn`：cloud hero恢复同一URL（sameURL=true），save同步；**inspector这次正确显示「手机沿用桌面主图／移除」**，`#inspector button:visible` filter移除 count=1。
- 再点「移除」清理：cloud hero空、save同步、最终状态恢复初始；请求序列含201 POST upload与多次200 PUT config，0pageerror。
- 虽然bug表现像小UI陈旧，但用户撤销后无法看到/操作已恢复的图片，需刷新/重开，属真实UX缺陷，已修。其它非文本 inspector（如条目图片、banner）未逐一做撤销后重绘回归，未声称全部覆盖。
