# Round74 后台上传流程可读性整理（2026-12-26）

范围：仅整理 `cloud/src/media/upload.js` 内部职责，对外 `uploadImage`/`serveMedia`/`extFromType` 接口和错误码/成功响保持不变。

## 结构调整

- 常量集中：`MAX_IMAGE_BYTES`、`EXT_BY_TYPE`、`ALLOWED_EXTENSIONS`、`MEDIA_KEY_PATTERN`；
- `readImageUpload(req)`：读取 FormData、找 File、大小校验、扩展名/类型校验；
- `putOriginalImage(...)`：生成对象 key、写 R2 及元数据；
- `rememberProjectMedia(...)`：写 `project_media`；
- `registerUploadedAsset(...)`：在 `ASSET_REGISTRY=1` 时登记 Asset；
- `uploadImage`：只保留高层流程（认证→限流→项目→解析→hash/去重→写原图→记媒体→登记Asset→统一返回）；
- `serveMedia`：校验 key、读对象、构造缓存/安全 headers 分行表达。

保留行为：

- 12MB 上限、允许 JPG/PNG/WebP/GIF 及错误文案/状态码不变；
- `ASSET_REGISTRY` 默认关闭；关闭时仍只上传原图+project_media；
- 开启时同项目同内容复用 Asset URL/assetId，不重复写 R2/project_media；
- R2 key格式、Content-Type/customMetadata、公开媒体缓存头不变。

## 验证

- Cloud `npm test` 全部通过（含上传、媒体清理、资产集成）
- `quality/tests/assets-upload-integration.test.mjs` 通过
- boundary/doc checks继续执行（本轮未改生产数据）。

未做：未继续大面积整理 admin/其他长函数；下轮可按同一原则选择高收益文件，不做无目标批量重排。
