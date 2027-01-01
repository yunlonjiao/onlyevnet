# 收尾第2轮：重新裁切可行性结论（保留「更换图片」，不新增原图存储）

- 2027-01-01；线上 `.92`；用户裁定：A3 可加直接更换、原图可用时重新裁切，但不要为了重新裁切永久保存所有原始图片，资源不支持时只提供更换。本轮无代码改动。
- **结论：当前资源/数据模型不保留可重裁的原始图片与裁剪几何，不能在不新增原图持久化的前提下提供真正“重新裁切”。按用户条件只保留已实现的「更换图片」和「移除」。**

## 代码/数据证据

- `studio/editor/studio-image-cropper.js`：选文件后以 session object URL（`prepared.url`）打开弹窗；`close()` 会 `URL.revokeObjectURL(ownedUrl)`、`cropContext=null`。`apply()` 先用 `selection.$toCanvas` 生成裁剪后 canvas→WebP blob，再 `storeCroppedImage(blob)`；随后只 `setDeep(cropContext.path,data)` 保存裁剪结果的URL（产品图另有可选 `imageThumb`），并 close。原始文件/未裁剪像素/裁切选择未写入state或云端。
- `studio/editor/studio-cropped-image.js`：上传的是裁剪后的 blob（`optimizeUploadBlob`后），返回最终云URL（或variant的缩略图URL）；没有返回原始图、原始尺寸、裁切坐标或可逆引用。
- 运行时只读原项目 cloud config（在两hero仍有测试图时）：
  - hero相关键：heroTitle1–3, heroTitleSize/Color/AccentColor, **heroImage, mobileHeroImage**, heroFocalDesktop/heroFocalMobile ("50% 50%"), heroDisplayMode。
  - 没有 `original`/`crop`/`source` 类字段；original fields=[]。focal只是当前展示焦点百分比，不等于原始图片素材，不能还原画幅外的像素。
- `.91`真实有图inspector按钮实测只有「更换图片」「移除」（加上标题重置/手机恢复桌面等动作），没有「重新裁切」。这是按可行性的有意结果，不是遗漏按钮。

## 取舍

- 从当前已裁剪的最终 WebP 再裁一次只能进一步裁掉像素、无法找回第一次裁剪丢掉的内容，也不是用户期望的“重新裁切原图”；因此不把该操作伪装成重新裁切。
- 不新增原文件二进制/长期原图存储；不把源图存 IndexedDB、不修改云媒体模型。用户可随时「更换图片」重新选原文件并裁切，既有原图继续支持「移除」、撤销恢复。
- 原图可用条件未来如具备（例如用户另行提供保留原图的授权与存储方案或客户端会话内暂存），再评估 session-only re-crop；当前不承诺。

## 本轮收尾

- 已用Studio UI分别移除临时桌面hero=`3195beef…`与手机hero=`4628bd0c…`；cloud `heroImage=""`、`mobileHeroImage=""`，save「已保存·云端已同步」。
- 点Studio「发布网站」→primary「更新网站」→200 PUT，公开站恢复最终无临时主图状态。
- 测试用红/蓝图仅在系统临时目录/R2保留候补回收；原件config无引用，账号仍只原件1个。后续第3轮开始02模板引导。
