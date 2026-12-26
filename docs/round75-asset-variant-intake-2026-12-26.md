# Round75 正式图片资源链路推进：480px 变体受控接入端点（2026-12-26）

状态：后端正式模块/端点 + 编辑器裁剪上传受控接线 + 本地测试通过；**`ASSET_REGISTRY` 默认关闭，480质量仍需真实画稿评审**。

## 已实现

- `cloud/src/media/asset-variants.js`：`uploadAssetVariant`，仅在 `ASSET_REGISTRY=1` 可用；
  - 要求登录用户能访问项目、asset 属于该项目；
  - multipart：`width=480`、`file` 为 image/webp，最大4MB；
  - 当前唯一正式候选宽度 `OFFICIAL_CARD_VARIANT_WIDTH=480`；其它宽度409/400拒绝，避免未经审核多档生成；
  - 写 R2 key `variants/<projectId>/<assetId>/w480.webp`，metadata 标 owner/project/assetId/width；
  - 写正式 `asset_variants` 行（width=480, format=webp, variantVersion=v1, status=ready, bytes, objectKey, updatedAt）；
  - 返回 `/media/variants/...` URL。
- `cloud/src/media/upload.js#serveMedia` key 规则扩展到 `variants/...`；仍校验路径并保留 immutable 缓存/ nosniff。
- route：`POST /api/projects/:id/assets/:assetId/variants`。

## 验证

`quality/tests/assets-variant-upload.test.mjs` 2 passed：

- flag=1：先上传原图得 assetId；上传480 WebP变体→201、metadata行 ready、可通过 /media 取回一致字节/ Content-Type；
- width=400→400 拒绝；
- flag关闭→409 尚未启用，不创建数据。

边界：现有原图/变体清理、发布引用转换、导出器图片路径重写、客户端裁剪上传自动生成尚未接；variants 路径目前没有进入离线归档/媒体清理，所以不能开启生产。480质量仍以之前真实画稿结论为阻断。

## 客户端受控接线（追加）

- `studio/shared/image-thumbnail.js` 从 experiments 迁入正式共享模块（浏览器 canvas WebP 480，不修改原 Blob）；boundary 审计现为 975 production files / 3 experiment files / 0 violations。
- `studio/publisher.js`：`uploadCloudImageAsset` 返回 `{url,assetId}`（旧 `uploadCloudImage` 仍只返回 URL，兼容其他调用）；新增 `uploadCloudAssetVariant` multipart上传至新端点。
- 图片裁剪存储 `studio-cropped-image.js`：仅对制品主图路径 `booths.N.products.M.image` 请求 `{variant:true}`；云端开启资产返回 assetId 时，在浏览器生成480 WebP并经变体端点上传，成功返回 `{url,imageThumb}`；失败只 warning/toast并用原图，不阻断裁剪上传。非制品路径/未启用flag仍返回字符串，旧行为不变。
- `studio-image-cropper.js`：保存制品主图时写回原图 URL，并同步设置/清空对应 `imageThumb`（若新变体失败清空旧缩略图，渲染回退原图）；单写盘一次仍由既有保存流程处理。
- 离线归档：`archiveHtml` 现在同时识别并改写 `/media/variants/...` 到 `./assets/variants/...`，ZIP 会包含被 HTML 引用的变体字节；旧上传 key 提取/清理 `mediaKeysFromValue` 未改，避免未准备的清理链误删变体。灯箱仍用 `product.image` 原图。

验证追加：offline archive tests 10 passed incl variants；typecheck editor/shared/cloud全部通过；boundary 975/3/0；未自动运行完整浏览器回归（下一步应跑裁剪上传相关回归）。仍不默认生成变体，旧项目无imageThumb仍用原图。

后续：真实裁剪上传浏览器回归、缺变体/上传失败 UI 状态、清理回收对 variants 的管理、真实画稿质量评审后再决定启用。
