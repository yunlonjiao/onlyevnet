# 完整可编辑项目备份：格式与恢复边界（设计探索，未实现）

## 三种交付物严格区分

| 交付物 | 用途 | 是否含可编辑配置 | 是否含图片二进制 |
|---|---|---|---|
| 公开离线网站 ZIP | 脱离平台长期保存/浏览公开活动 | 否，仅公开渲染 HTML | 是，公开 HTML 引用的原图/变体 |
| 项目 JSON 备份（现有） | 快速迁移编辑器配置、成本、可选发布记录 | 是，各模板配置 | 默认否，只有图片 URL/data URL 引用 |
| 完整可编辑项目归档（**新，未实现**） | 换浏览器/账号/平台后恢复继续编辑 | 是 | 是，原图+当前所需变体 |

现有 `admin/project-backup.js` 与 `cloud/src/archive/site-archive.js` 不合并成同一种格式；分别保持各自职责。

## 建议归档格式 `onlyevent-project-archive`（草案）

ZIP（可复用 store/stream 写入，manifest 最后落盘以保留完整性校验）：

```
manifest.json
project.json
media/uploads/<owner>/<file>.ext
media/variants/<project>/<asset>/<digest>/w480.webp
```

- `manifest.json`：格式/version、createdAt、projectId/源模板提示、`entry:"project.json"`、每个文件 path/bytes/sha256/contentType；`privateDataIncluded:false`。
- `project.json`：沿用现有项目备份记录 `{project,state,sharedBody?}` 及配置；不包含账号密码、Bearer token、session。
- 图片只包含当前可编辑项目草稿配置实际引用的原图/变体；不默认打包报名/征集个人资料；不默认打包已删除历史站点。
- 相同图片二进制只存一份；URL→归档路径映射由恢复器建立，不依赖源平台域名继续在线。

## 恢复流程（后续实现）

1. 校验 ZIP/manifest/Hash/entry 存在，确认是项目归档而非公开离线网站；
2. 为每个备份项目生成新 project/local id，不能覆盖已有 ID/同名项目；
3. 对图片按项目重新上传并走正式上传/Asset登记或旧媒体路径，保留 `contentHash/width/height/mime`；
4. 以返回的新 URL 重映射草稿配置中的 `image`/`imageThumb`/其他媒体字段；变体失败则清 imageThumb 用原图，不能让状态留旧 URL；
5. 导入后只生成本地草稿；可选登录账号后自动上传云端。默认不继承原发布账号、统计、报名私人数据；
6. 失败必须报告已完成/未完成文件，不把不完整恢复当成功；后续支持重试。

## 未实现与前置

- 该格式/端点/恢复 UI 本轮只做设计，**没有正式归档生成或恢复入口**；
- 需要先确定 variant 恢复是否重新生成还是归档携带、大项目流式 ZIP64/进度 UI、恢复冲突/取消策略；
- 不应擅自改变现有 JSON 项目备份语义；只有用户批准后再实现。
