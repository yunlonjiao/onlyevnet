# S06 损坏图片上传：修复记录

- 候选版本：Worker `7.28.71` / Studio `8.54.71`（提交 `fa0fe6ad`）。
- 环境：本地预览、Chrome 159.0.8154.113、1440×1000、07-tea-party 主视觉上传。

## 修复前

用真实文件选择器上传一个 10 字节的损坏 PNG（扩展名 `.png`，内容不是 PNG）：

- `#imageCropDialog` 打开。
- 没有可见 toast。
- 控制台有 `EncodingError: The source image cannot be decoded.` 和两次 `[OnlyEvent crop preview] Error: Failed to load the image source` 警告。
- 原 `heroImage` 仍为空；但裁剪界面停留在无有效预览的状态，用户点击确定可能再次失败。

## 修复

`studio/editor/studio-image-cropper.js` 的 `open()` 在任何弹窗/DOM 状态变更前先设置真实 `#cropImage.src` 并 `await img.decode()`：

- 解码失败：`console.warn('[OnlyEvent image decode]', err)`，`toast('图片无法读取，请选择其他图片')`，清除 img src、释放拥有的 object URL，直接返回；不修改原草稿，不显示裁剪弹窗。
- 解码成功：继续原有裁剪流程，不改动后续 Cropping 逻辑。

## 修复后实测

- 损坏 PNG → `#imageCropDialog.open === false`，toast 为「图片无法读取，请选择其他图片」，`heroImage` 长度仍为 0，Console error/pageerror 0；有一条我们自己发出的 console warning。
- 同一个上传入口再选有效 PNG → 裁剪弹窗 `open === true`，错误 0。
- 线上部署后 `/health` 为 Worker 7.28.71 / schema ready；`/studio/version.js` 为 `8.54.71+02889cb12c0f`。

## 边界

- 本次只测了 07 主视觉裁切入场；其它图片槽位共用同一入口但未逐槽位重复上传坏图。
- `bannerNoCrop` 专用无裁剪路径没有模板实际使用（唯一定义只在判断中），未单独复测。
- 没有测量 toast 显示时长或屏幕阅读器播报。
