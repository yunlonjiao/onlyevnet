# Round75 正式图片资源链路推进：480px 变体受控接入端点（2026-12-26）

状态：后端正式模块/端点 + 本地 Worker 集成测试通过；**尚未接编辑器自动生成上传，默认 flag 关闭**，不是用户可见功能完成。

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

后续（下一步）：把图像裁剪上传流程在 flag 下接入生成480→上传变体→将 imageThumb 写回字段；补客户端进度/失败回退/导出归档变体处理；仍保持灯箱原图。
