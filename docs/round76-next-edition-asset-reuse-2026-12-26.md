# Round76 下一届活动复用：复制项目时受控复制正式图片资源

状态：`ASSET_REGISTRY=1` 时服务端项目复制会带正式 Asset/Variant/引用元数据；默认关闭，不改变现有草稿/网站URL行为。

## 现有复用能力

- 后台项目卡已有“复制”/批量复制；`duplicateProject` 会新建草稿项目、复制配置、将 `visitorSiteUrl` 清空，不复制线上站点；旧 `project_media` 键仍按配置引用复制。
- 新行为只补齐正式资源层：复制源项目的 Asset 元数据（保持原对象 key，不复制R2字节）、变体记录（480等已有尺寸，指向共享对象key）、并把变体对象键登记到新项目 `project_media`，同时用新项目的草稿配置生成 draft Asset 引用（包含 imageThumb → 对应 asset）。
- **不复制** published/version 历史引用或站点；新项目只是草稿，首版重新发布。项目间共享原图/变体对象 key，资产行按项目分开。

## 验证

`assets-variant-upload.test.mjs` 扩展：原图+480变体+草稿字段(image/imageThumb) → POST `/api/projects/:id/duplicate` → 新项目：

- 1条 assets（original_key 与原图对象一致）
- 1条 asset_variants（width=480，object_key与原变体一致）
- 2条 draft asset_references（image + imageThumb，均指向同一新asset）
- project_media 包含原图与变体对象 key
- 其他既有复制/站点测试继续由 cloud npm test 覆盖

边界：未验证真实多项目清理/共享对象释放；旧媒体清理与新 Asset引用尚未统一；项目备份 JSON 尚未内嵌图片二进制/ZIP恢复；下一届复用 UI仍有旧“复制”按钮，未新增专用名称/日期重置向导。

补充：图片裁剪存储保留旧 `uploadCloudImage` 依赖注入兼容（测试/旧调用方只传 URL 时，非变体路径仍返回字符串）；正式 app 使用新的 `uploadCloudImageAsset`。最终 unit **283 passed**、cloud suite此前已通过、boundary 976 production files/3 experiment files/0 violations。
