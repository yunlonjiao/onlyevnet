# 完整可编辑项目备份：格式与恢复边界（客户端实现初版）

> 实现更新（2026-12-26）：下方拟议的“服务端 project archive”尚未做成后端端点；目前以客户端浏览器 `admin/editable-project-archive.js` 实现同类可编辑项目 ZIP 初版（见文末实现状态），用内嵌 data URL 恢复图片以保证完全离线、可继续编辑。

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

## 已实现初版（客户端 ZIP）

- 后台“导出备份”旁新增“下载完整项目包”“导入完整项目包”。
- 导出使用现有项目备份格式 `project.json`（不含发布凭证）+ 当前配置引用的 `uploads`/`variants` 图片二进制 + `manifest.json` SHA-256/bytes。
- 导入读取 ZIP（当前仅 store 未压缩、ZIP32）、校验 manifest/所有文件哈希/CRC、拒绝私密/凭证标记、拒绝未登记文件；把图片 URL 重映射为内嵌 data URL，再走现有 `restoreProjectBackup` 创建独立新项目，不覆盖已有。
- 图片内嵌后编辑器可直接读取；后续云端保存/发布会由既有 inline 图片上传逻辑重新上传登记（待真实浏览器验证）。
- 限制：客户端把全部图片+ZIP放内存，4GB以上或压缩ZIP、ZIP64拒绝；没有后台流式/大项目异步生成；恢复后云端资源重新登记仅依赖现有 inline 上传路径，尚未做真实新账号跨环境验收；项目发布记录/统计/报名私人资料不恢复。
- 追加浏览器验证：`project-backup.spec.mjs` 8项通过（含浏览器内导出可编辑 ZIP→校验→导入为新独立项目，图片转 data URL，原项目 URL 不变）；仍未验证真实云端重新上传/发布与超大项目。
