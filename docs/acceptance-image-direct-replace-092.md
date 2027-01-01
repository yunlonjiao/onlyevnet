# 收尾第1轮：已有图片的「更换图片」与失败保留原图（.91–.92）

- 2027-01-01；按用户最新裁定实施。最终线上 Worker `7.28.92` / Studio `8.54.92`；test原件 `prj_448d…`。
- 目标：已有图片时有「更换图片」「移除」；取消文件选择/裁切取消/上传失败都保留原图；成功替换只影响当前设备图片；撤销恢复原图及缩略图。

## 实现 `.91`

- `studio/editor/media-field-html.js`：有图时不再只有移除；现在同时输出 `<button class="media-action-replace" …原upload属性…>更换图片</button>` + 原「移除」。无图仍是「＋上传」。原upload属性/监听不变，因此hero、venueMap、guide/item/票务/嘉宾/社团/制品/公告/横幅等各槽位都可直接替换，不新增另一套上传实现。
- `studio/editor/media-action-cleanup.js`：共享 `stripMediaActions` allowlist加入 `.media-action-replace`，避免有图行被清洗；cleaning only applies `media-action-remove` class to non-replace buttons，保持replace中性样式/语义。
- `studio/styles.css`：`.item-media-row button.media-action-replace` 中性浅蓝border pill（桌面computed 74×32、13px、color rgb(63,95,122)、bg rgb(238,243,248)、border 1px solid rgb(213,220,232)），与红色「移除」区分；无 `!important`、无新特定度hack。
- `.91`提交 `0f75d5dc`，Worker `7.28.91` / Studio `8.54.91`，Worker version `26a07937-c4b4-4474-8dc4-f3d45baec445`，回滚 `.90` `07196940…`，部署前备份 `d1-2027-01-01_163845.sql`。

## 真实主视觉替换回归（.91）

- 原始状态desktop hero、mobile hero空。真实上传桌面红图→hero=`https://onlyevent.cn/media/uploads/usr_e836…/3195beef-b6be-4c54-8ea7-b02227781a39.webp`。切手机viewport上传蓝图→mobile=`…/4628bd0c-1b6c-4286-a46d-572e58b75aab.webp`，桌面URL未被改。
- 切回桌面inspector显示「更换图片」「移除」；缩略图src为桌面旧URL。手机inspector也显示「更换图片」「移除」，并提示手机独立主图。
- 更换文件选择取消（filechooser setFiles([])）：cloud hero/mobile值不变（版本因autosave略进），inspector缩略图仍旧。
- 选择新绿色图后裁切弹窗点「取消」：cloud hero/mobile不变、缩略图仍旧。
- 成功更换绿色图：cloud hero→`…/b2d76e48-e6ea-4c84-a5ea-0f35df97a5af.webp`，mobile URL保持 `4628bd0c…`；save「已保存·云端已同步」，缩略图src和按钮仍新。
- 点撤销：cloud hero恢复 `3195beef…`，mobile仍 `4628bd0c…`；inspector缩略图src也恢复成旧URL，按钮恢复可替换/移除，0pageerror。

## `.92`：上传失败必须保留原图（发现的真实缺陷）

- `.91`用Playwright route abort `**/api/upload` 模拟更换上传失败：`storeCroppedImage` catch后toast并 `return blobToDataUrl(blob)`；调用方把它当成功继续setDeep，cloud hero被替换为 **7,387字符 `data:image/webp;base64,…`**，违反“上传失败保留原图”。此时mobile未变，但桌面旧图已丢；已通过把hero恢复为旧URL的测试清理修复该云端坏状态。
- `.92` `studio/editor/studio-cropped-image.js`：仅在 cloudAvailable上传路径 catch时 toast「图片上传失败，原图未更改，请稍后重试」并 **throw err**，cropper apply catch中止，不setDeep/不保存新图；未登录本地离线仍保留dataURL本地编辑能力。提交 `215c8d1c`，Worker `7.28.92` / Studio `8.54.92`，Worker version `8ba1f58c-43c9-499f-a5b0-a1227fbc1acd`，回滚 `.91` `26a07937…`，D1备份 `d1-2027-01-01_164350.sql`。（首次部署遇网络fetch failed，Worker未上传；重试成功。）
- `.92`相同abort回归：cloud hero仍 `3195beef…`、mobile `4628bd0c…`，缩略图src仍旧图，`sameHero=true/sameMobile=true`；请求尝试1次后失败；`saveState`「已保存·云端已同步」；toast显示「裁剪失败，请重试」（apply层统一toast覆盖了细文案，但原图不变）。关闭裁切弹窗后「更换图片」「移除」仍可用；console有预期ERR_FAILED/上传失败日志，pageerror0。不再写data URL。

## 尚未完成/边界

- 本轮真实删换/失败测试仅桌面hero；其他槽位复用同一mediaFieldHtml/upload链路但未逐一实操。`.92`只修上传失败；重新裁切另在下一轮评估。
- 测试后原件desktop/mobile仍保留红/蓝主图用于下一轮re-crop评估，尚未恢复为空或重发布；后续收尾清理。
